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
  const { currentRoute, language, showOriginal } = store.getState();
  if (FULLSCREEN_ROUTES.includes(currentRoute)) { el.innerHTML = ""; return; }

  el.innerHTML = `
    <div class="topbar__logo" aria-hidden="true">${Icons.shield}</div>
    <span class="topbar__title">ElectionGuide</span>
    <div class="topbar-right">
      ${language !== 'en' ? `
        <div class="toggle-container">
          <span>Original</span>
          <label class="switch">
            <input type="checkbox" id="toggle-original" ${showOriginal ? 'checked' : ''}>
            <span class="slider round"></span>
          </label>
        </div>
      ` : ''}
    </div>
  `;

  document.getElementById("toggle-original")?.addEventListener("change", (e) => {
    store.setState({ showOriginal: e.target.checked });
  });
}

// Toast notification
let toastTimer = null;
export function showToast(message, type = "success") {
  let toast = document.getElementById("app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    document.body.appendChild(toast);
  }
  toast.className = `toast toast--${type}`;
  toast.textContent = message;
  toast.style.display = "block";

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.style.display = "none"; }, 3000);
}
