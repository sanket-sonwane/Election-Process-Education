import { describe, it, expect, beforeEach, vi } from "vitest";
import { store } from "../src/js/store.js";

describe("Store Module", () => {
  beforeEach(() => {
    store.reset();
  });

  it("should initialize with default state", () => {
    const state = store.getState();
    expect(state.token).toBeNull();
    expect(state.language).toBe("en");
    expect(state.currentRoute).toBe("welcome");
  });

  it("should update state using setState", () => {
    store.setState({ language: "es" });
    expect(store.getState().language).toBe("es");
  });

  it("should persist state to localStorage (excluding loading)", () => {
    store.setState({ user: { id: 1, name: "Test" }, loading: true });
    
    const saved = JSON.parse(localStorage.getItem("electionguide_state"));
    expect(saved.user).toEqual({ id: 1, name: "Test" });
    expect(saved.loading).toBeUndefined(); // Should be filtered out
  });

  it("should notify subscribers when state changes", () => {
    const subscriber = vi.fn();
    const unsubscribe = store.subscribe(subscriber);

    store.setState({ currentRoute: "learn" });

    expect(subscriber).toHaveBeenCalledTimes(1);
    expect(subscriber).toHaveBeenCalledWith(
      expect.objectContaining({ currentRoute: "learn" }), // next
      expect.objectContaining({ currentRoute: "welcome" }) // prev
    );

    unsubscribe();
    store.setState({ currentRoute: "checklist" });
    expect(subscriber).toHaveBeenCalledTimes(1); // Should not be called again
  });

  it("should reset to initial state", () => {
    store.setState({ token: "test-token" });
    expect(store.getState().token).toBe("test-token");
    
    store.reset();
    expect(store.getState().token).toBeNull();
    expect(localStorage.getItem("electionguide_state")).toBeNull();
  });
});
