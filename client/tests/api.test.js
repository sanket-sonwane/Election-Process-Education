import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { api } from "../src/js/api.js";
import { store } from "../src/js/store.js";

describe("API Client Module", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    store.reset();
    global.fetch = vi.fn();
    // Prevent real hash changes from erroring in test env
    delete window.location;
    window.location = { hash: "" };
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("should make a successful unauthenticated request", async () => {
    const mockData = { id: 1, name: "Test User" };
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockData),
    });

    const result = await api.login({ email: "test@test.com", password: "password" });
    
    expect(global.fetch).toHaveBeenCalledWith("/api/auth/login", expect.objectContaining({
      method: "POST",
      headers: { "Content-Type": "application/json" },
    }));
    expect(result).toEqual(mockData);
  });

  it("should append authorization header if token exists", async () => {
    store.setState({ token: "mock-jwt-token" });
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true }),
    });

    await api.getProfile();

    expect(global.fetch).toHaveBeenCalledWith("/api/auth/me", expect.objectContaining({
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer mock-jwt-token",
      },
    }));
  });

  it("should handle API errors securely", async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: () => Promise.resolve({ error: "Invalid input data" }),
    });

    await expect(api.register({ email: "bad" })).rejects.toThrow("Invalid input data");
  });

  it("should handle 401 Unauthorized by clearing store and redirecting to auth", async () => {
    store.setState({ token: "expired-token", user: { id: 1 } });
    
    global.fetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: () => Promise.resolve({ error: "Token expired" }),
    });

    await expect(api.getProfile()).rejects.toThrow("Token expired");
    
    expect(store.getState().token).toBeNull();
    expect(store.getState().user).toBeNull();
    expect(window.location.hash).toBe("#/auth");
  });

  it("should handle network failures securely", async () => {
    global.fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));

    await expect(api.getProfile()).rejects.toThrow("Network error - please check your connection");
  });
});
