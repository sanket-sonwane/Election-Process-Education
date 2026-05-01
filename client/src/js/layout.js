/* ElectionGuide — Layout (Sidebar, TopBar, BottomNav) */
import { store } from "./store.js";
import { Icons } from "./icons.js";
import { navigate, FULLSCREEN_ROUTES } from "./router.js";
import { escapeHtml } from "./utils.js";

const NAV_ITEMS = [
  { id: "learn", label: "Learn", icon: Icons.learn },
  { id: "timeline", label: "Timeline", icon: Icons.timeline },
  { id: "checklist", label: "Checklist", icon: Icons.checklist },
  { id: "ask", label: "Ask", icon: Icons.chat },
  { id: "profile", label: "Profile", icon: Icons.user },
];

export function renderSidebar() {
  const el = document.getElementById("sidebar");
  if (!el) return;
  const { user, currentRoute, learnProgress, checklistProgress } = store.getState();
  if (!user || FULLSCREEN_ROUTES.includes(currentRoute)) { el.innerHTML = ""; return; }

  const safeName = escapeHtml(user.displayName || "User");
  const safeEmail = escapeHtml(user.email || "");
  const initials = (user.displayName || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  el.innerHTML = `
    <div class="sidebar__brand">
      <div class="sidebar__logo" aria-hidden="true">${Icons.shield}</div>
      <div>
        <div class="sidebar__title">ElectionGuide</div>
        <div class="sidebar__subtitle">Your voting assistant</div>
      </div>
    </div>
    <nav class="sidebar__nav" aria-label="Main navigation">
      ${NAV_ITEMS.map(item => {
        const isActive = currentRoute === item.id;
        let badge = "";
        if (item.id === "learn" && learnProgress > 0 && learnProgress < 100) badge = `<span class="sidebar__link-badge">${learnProgress}%</span>`;
        if (item.id === "checklist" && checklistProgress > 0 && checklistProgress < 100) badge = `<span class="sidebar__link-badge">${checklistProgress}%</span>`;
        if (item.id === "learn" && learnProgress >= 100) badge = `<span class="sidebar__link-badge">✓</span>`;
        if (item.id === "checklist" && checklistProgress >= 100) badge = `<span class="sidebar__link-badge">✓</span>`;
        return `
          <button class="sidebar__link ${isActive ? 'sidebar__link--active' : ''}" data-nav="${item.id}" aria-current="${isActive ? 'page' : 'false'}">
            ${item.icon} <span>${item.label}</span> ${badge}
          </button>`;
      }).join("")}
    </nav>
    <div class="sidebar__footer">
      <div class="sidebar__user" data-nav="profile" tabindex="0" role="button" aria-label="View profile">
        <div class="sidebar__avatar">${initials}</div>
        <div>
          <div class="sidebar__user-name">${safeName}</div>
          <div class="sidebar__user-email">${safeEmail}</div>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll("[data-nav]").forEach(btn => {
    btn.addEventListener("click", () => navigate(btn.dataset.nav));
  });
}

export function renderBottomNav() {
  const el = document.getElementById("bottomnav");
  if (!el) return;
  const { user, currentRoute } = store.getState();
  if (!user || FULLSCREEN_ROUTES.includes(currentRoute)) { el.innerHTML = ""; return; }

  el.innerHTML = NAV_ITEMS.slice(0, 5).map(item => {
    const isActive = currentRoute === item.id;
    return `
      <button class="bottomnav__link ${isActive ? 'bottomnav__link--active' : ''}" data-nav="${item.id}" aria-label="${item.label}" aria-current="${isActive ? 'page' : 'false'}">
        ${item.icon} <span>${item.label}</span>
      </button>`;
  }).join("");

  el.querySelectorAll("[data-nav]").forEach(btn => {
    btn.addEventListener("click", () => navigate(btn.dataset.nav));
  });
}

export function renderTopBar() {
  const el = document.getElementById("topbar");
  if (!el) return;
  const { currentRoute, language, showOriginal, isTranslating, serviceStatus } = store.getState();
  if (FULLSCREEN_ROUTES.includes(currentRoute)) { el.innerHTML = ""; return; }

  const languages = [
    { id: "en", label: "EN", flag: "🇺🇸" },
    { id: "es", label: "ES", flag: "🇪🇸" },
    { id: "hi", label: "HI", flag: "🇮🇳" },
    { id: "fr", label: "FR", flag: "🇫🇷" },
  ];

  const isTranslateDown = serviceStatus.translate === "error";

  el.innerHTML = `
    <!-- Google Service Dependency Banner -->
    <div class="service-banner ${isTranslateDown ? 'service-banner--error' : ''}">
      ${Icons.shield} 
      <span>This application relies on <strong>Google Cloud Services</strong> for real-time translation and voice processing.</span>
      <span class="service-status">Status: <strong>${serviceStatus.translate.toUpperCase()}</strong></span>
    </div>

    <div class="topbar-main">
      <div class="topbar__logo" aria-hidden="true">${Icons.shield}</div>
      <span class="topbar__title">ElectionGuide</span>
      
      <div class="topbar-right">
        <div class="google-badge" title="Translation powered by Google Services">
          <span>Powered by</span>
          <span class="google-text">Google</span>
        </div>

        <div class="lang-selector ${isTranslateDown ? 'lang-selector--disabled' : ''}">
          ${languages.map(l => `
            <button class="lang-pill ${l.id === language ? 'lang-pill--active' : ''}" 
                    data-lang="${l.id}" ${isTranslateDown ? 'disabled' : ''}>
              ${l.label}
            </button>
          `).join("")}
        </div>

        ${language !== 'en' ? `
          <div class="toggle-container">
            <span class="text-xs">Original</span>
            <label class="switch">
              <input type="checkbox" id="toggle-original" ${showOriginal ? 'checked' : ''}>
              <span class="slider round"></span>
            </label>
          </div>
        ` : ''}

        ${isTranslating ? `
          <div class="spinner spinner--small" title="Processing via Google API..."></div>
        ` : ''}
      </div>
    </div>
  `;

  // Language change
  el.querySelectorAll(".lang-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      const newLang = btn.dataset.lang;
      if (newLang === store.getState().language) return;
      store.setState({ language: newLang, showOriginal: false });
    });
  });

  document.getElementById("toggle-original")?.addEventListener("change", (e) => {
    store.setState({ showOriginal: e.target.checked });
  });
}

// Toast notification
let toastTimer = null;
export function showToast(message, type = "info") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = `toast toast--${type} animate-slide-in-right`;
  toast.innerHTML = `
    <div class="toast__icon">${type === 'success' ? Icons.check : type === 'error' ? Icons.close : Icons.shield}</div>
    <div class="toast__content">${message}</div>
  `;
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.replace("animate-slide-in-right", "animate-slide-out-right");
    setTimeout(() => toast.remove(), 300);
  }, 4000);
}

export function showGoogleTour() {
  if (localStorage.getItem("electionguide_tour_done")) return;
  
  const overlay = document.createElement("div");
  overlay.className = "tour-overlay animate-fade-in";
  overlay.innerHTML = `
    <div class="tour-card animate-bounce-in">
      <div class="tour-card__header">
        ${Icons.shield}
        <h3>Google-Powered Experience</h3>
      </div>
      <p>This application is supercharged with <strong>Google Intelligence</strong>.</p>
      <ul class="tour-list">
        <li><strong>Full-System Translation:</strong> Switch languages in the top bar to see the entire app update instantly.</li>
        <li><strong>Voice Assistant:</strong> Use the microphone in Chat to speak naturally.</li>
        <li><strong>Real-time Caching:</strong> High-performance translation using Google Cloud APIs.</li>
      </ul>
      <button class="btn btn--primary btn--full" id="btn-close-tour">Get Started</button>
    </div>
  `;
  document.body.appendChild(overlay);

  document.getElementById("btn-close-tour").addEventListener("click", () => {
    localStorage.setItem("electionguide_tour_done", "true");
    overlay.classList.replace("animate-fade-in", "animate-fade-out");
    setTimeout(() => overlay.remove(), 300);
  });
}
