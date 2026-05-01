/* ============================================
   ElectionGuide — Hash Router
   ============================================ */

import { store } from "./store.js";
import { translateApp } from "./translate.js";

const routes = new Map();
let currentCleanup = null;

export function registerRoute(path, handler) {
  routes.set(path, handler);
}

export function navigate(path) {
  window.location.hash = `#/${path}`;
}

// Routes that don't require authentication
const PUBLIC_ROUTES = ["welcome", "auth"];

// Routes that use full-screen layout (no sidebar)
export const FULLSCREEN_ROUTES = ["welcome", "auth"];

async function resolveRoute() {
  const hash = window.location.hash.slice(2) || "welcome";
  const { token, userType } = store.getState();

  // Auth guard
  if (!PUBLIC_ROUTES.includes(hash) && !token) {
    navigate("auth");
    return;
  }

  // Redirect to onboarding if no user type set
  if (token && !userType && !["welcome", "auth", "onboarding"].includes(hash)) {
    navigate("onboarding");
    return;
  }

  // Redirect authenticated users away from welcome/auth
  if (token && (hash === "welcome" || hash === "auth")) {
    navigate(userType ? "learn" : "onboarding");
    return;
  }

  store.setState({ currentRoute: hash });

  // Run cleanup for previous route
  if (currentCleanup) {
    currentCleanup();
    currentCleanup = null;
  }

    const handler = routes.get(hash);
    if (handler) {
      // Update layout
      const app = document.getElementById("app");
      if (FULLSCREEN_ROUTES.includes(hash)) {
        app.classList.add("layout-fullscreen");
      } else {
        app.classList.remove("layout-fullscreen");
      }

      // Handle both sync and async handlers (for code splitting)
      const result = await Promise.resolve(handler());
      if (typeof result === "function") {
        currentCleanup = result;
      }

    // Accessibility: Focus management & screen announcement
    setTimeout(() => {
      const h1 = document.querySelector(".main h1") || document.querySelector("h1");
      const announcer = document.getElementById("announcer");
      
      if (h1) {
        h1.setAttribute("tabindex", "-1");
        h1.focus();
        if (announcer) {
          announcer.textContent = `${h1.textContent} page loaded`;
        }
      } else if (announcer) {
        announcer.textContent = `${hash} page loaded`;
      }

      // Trigger dynamic translation after render if needed
      if (store.getState().language !== "en") {
         translateApp();
      }
    }, 50);
  }
}

export function initRouter() {
  window.addEventListener("hashchange", resolveRoute);
  // Initial route
  resolveRoute();
}
