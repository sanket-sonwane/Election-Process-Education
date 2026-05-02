/* ElectionGuide — Profile Screen */
import { store } from "../store.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { navigate } from "../router.js";
import { renderSidebar, renderBottomNav } from "../layout.js";
import { escapeHtml } from "../utils.js";

export function renderProfile() {
  const main = document.querySelector(".main");

  async function load() {
    main.innerHTML = `<div class="screen"><div class="center-content"><div class="spinner spinner--large"></div></div></div>`;
    try {
      const user = await api.getProfile();
      store.setState({ user });
      render(user);
    } catch (err) {
      main.innerHTML = `<div class="screen"><p class="error-text">Failed to load profile: ${err.message}</p></div>`;
    }
  }

  function render(user) {
    const { learnProgress, checklistProgress } = store.getState();
    const typeLabels = { "first-time": "First-Time Voter", student: "Student", senior: "Senior Citizen" };
    const safeName = escapeHtml(user.displayName);
    const safeEmail = escapeHtml(user.email);
    const initials = (user.displayName || "U").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

    main.innerHTML = `
      <div class="screen" role="main">
        <div class="section-header animate-fade-in">
          <h1 class="section-header__title">${Icons.user} My Profile</h1>
          <p class="section-header__subtitle">Manage your account and preferences</p>
        </div>

        <div class="profile-header animate-fade-in">
          <div class="profile-avatar" aria-hidden="true">${initials}</div>
          <div>
            <div class="profile-info__name">${safeName}</div>
            <div class="profile-info__email">${safeEmail}</div>
            ${user.userType ? `<span class="badge badge--accent m-t-2">${typeLabels[user.userType] || user.userType}</span>` : ''}
          </div>
        </div>

        <div class="profile-stats animate-fade-in-up">
          <div class="profile-stat">
            <div class="profile-stat__value">${learnProgress || 0}%</div>
            <div class="profile-stat__label">Learning Progress</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat__value">${checklistProgress || 0}%</div>
            <div class="profile-stat__label">Checklist Progress</div>
          </div>
          <div class="profile-stat">
            <div class="profile-stat__value">${learnProgress >= 100 && checklistProgress >= 100 ? '✅' : '⏳'}</div>
            <div class="profile-stat__label">Vote Ready</div>
          </div>
        </div>

        <div class="card m-b-5">
          <h2 class="m-b-4 text-lg">Account Settings</h2>
          <div class="form-group">
            <label class="form-label" for="profile-name">Display Name</label>
            <input class="form-input" type="text" id="profile-name" value="${safeName}" />
          </div>
          <button class="btn btn--primary" id="btn-save-profile">${Icons.check} Save Changes</button>
        </div>

        <div class="card m-b-5">
          <h2 class="m-b-4 text-lg">Change User Type</h2>
          <p class="text-sm text-secondary m-b-4">This will reset your learning progress and update your personalized content.</p>
          <div class="flex-gap-2">
            ${["first-time", "student", "senior"].map(t => `
              <button class="btn ${user.userType === t ? 'btn--primary' : 'btn--secondary'}" data-type="${t}">${typeLabels[t]}</button>
            `).join("")}
          </div>
        </div>

        <button class="btn btn--ghost btn--full error-text" id="btn-logout">
          ${Icons.logout} Sign Out
        </button>
      </div>
    `;

    // Save profile
    document.getElementById("btn-save-profile")?.addEventListener("click", async () => {
      const name = document.getElementById("profile-name").value.trim();
      if (!name) return;
      try {
        const updated = await api.updateProfile({ displayName: name });
        store.setState({ user: { ...user, displayName: updated.displayName } });
        renderSidebar();
        load();
      } catch (err) {
        console.error(err);
      }
    });

    // Change type
    main.querySelectorAll("[data-type]").forEach(btn => {
      btn.addEventListener("click", async () => {
        try {
          const updated = await api.updateProfile({ userType: btn.dataset.type });
          store.setState({ userType: updated.userType, user: updated, learnProgress: 0, checklistProgress: 0, completedSteps: [], chatMessages: [] });
          renderSidebar();
          renderBottomNav();
          navigate("learn");
        } catch (err) {
          console.error(err);
        }
      });
    });

    // Logout — clear httpOnly cookie on server then reset client state
    document.getElementById("btn-logout")?.addEventListener("click", async () => {
      try { await api.logout(); } catch { /* ignore */ }
      store.reset();
      navigate("welcome");
    });
  }

  load();
}
