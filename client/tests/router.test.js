import { describe, it, expect, beforeEach, vi } from "vitest";
import { registerRoute, initRouter, navigate } from "../src/js/router.js";
import { store } from "../src/js/store.js";

describe("Router Module", () => {
  beforeEach(() => {
    store.reset();
    document.body.innerHTML = '<div id="app"></div>';
    delete window.location;
    window.location = { hash: "" };
  });

  it("should register a route and call its handler on navigation", () => {
    store.setState({ token: "valid", userType: "student" });
    const handler = vi.fn();
    registerRoute("testroute", handler);
    
    window.location.hash = "#/testroute";
    initRouter();

    expect(handler).toHaveBeenCalled();
  });

  it("should update window location hash on navigate()", () => {
    navigate("newroute");
    expect(window.location.hash).toBe("#/newroute");
  });

  it("should guard protected routes and redirect to auth if not logged in", () => {
    const protectedHandler = vi.fn();
    registerRoute("protected", protectedHandler);
    
    window.location.hash = "#/protected";
    initRouter();

    // Since user has no token, they should be redirected to auth
    expect(protectedHandler).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("#/auth");
  });

  it("should redirect authenticated users away from auth/welcome", () => {
    store.setState({ token: "valid-token", userType: "student" });
    const authHandler = vi.fn();
    registerRoute("auth", authHandler);

    window.location.hash = "#/auth";
    initRouter();

    // Since user is logged in and has a userType, redirect to learn
    expect(authHandler).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("#/learn");
  });

  it("should redirect authenticated users without userType to onboarding", () => {
    store.setState({ token: "valid-token", userType: null });
    const authHandler = vi.fn();
    registerRoute("auth", authHandler);

    window.location.hash = "#/auth";
    initRouter();

    // Since user is logged in but missing profile type, redirect to onboarding
    expect(authHandler).not.toHaveBeenCalled();
    expect(window.location.hash).toBe("#/onboarding");
  });
});
