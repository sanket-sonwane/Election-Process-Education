/* ElectionGuide — Main Entry */
import "./css/variables.css";
import "./css/base.css";
import "./css/layout.css";
import "./css/components.css";
import "./css/screens.css";

import { store } from "./js/store.js";
import { registerRoute, initRouter } from "./js/router.js";
import { renderSidebar, renderBottomNav, renderTopBar } from "./js/layout.js";

import { translateApp } from "./js/translate.js";

// Register all routes
// Register all routes (Code Splitting)
registerRoute("welcome", () => import("./js/screens/welcome.js").then(m => m.renderWelcome()));
registerRoute("auth", () => import("./js/screens/auth.js").then(m => m.renderAuth()));
registerRoute("onboarding", () => import("./js/screens/onboarding.js").then(m => m.renderOnboarding()));
registerRoute("learn", () => import("./js/screens/learn.js").then(m => m.renderLearn()));
registerRoute("timeline", () => import("./js/screens/timeline.js").then(m => m.renderTimeline()));
registerRoute("checklist", () => import("./js/screens/checklist.js").then(m => m.renderChecklist()));
registerRoute("ask", () => import("./js/screens/ask.js").then(m => m.renderAsk()));
registerRoute("profile", () => import("./js/screens/profile.js").then(m => m.renderProfile()));

// Update layout on route change
store.subscribe((state, prev) => {
  if (state.currentRoute !== prev.currentRoute) {
    renderSidebar();
    renderBottomNav();
    renderTopBar();
  }

  if (state.language !== prev.language || 
      state.showOriginal !== prev.showOriginal ||
      state.isTranslating !== prev.isTranslating) {
    renderTopBar();
  }

  // A11Y-1: Keep <html lang> in sync so screen readers pronounce content correctly
  if (state.language !== prev.language) {
    document.documentElement.lang = state.language;
  }

  if (state.language !== prev.language || state.showOriginal !== prev.showOriginal) {
    translateApp();
  }
});

// Initialize
initRouter();
import("./js/layout.js").then(m => m.showGoogleTour());
