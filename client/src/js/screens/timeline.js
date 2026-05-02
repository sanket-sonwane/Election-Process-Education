/* ElectionGuide — Timeline Screen */
import { store } from "../store.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { escapeHtml } from "../utils.js";

export function renderTimeline() {
  const main = document.querySelector(".main");

  async function load() {
    main.innerHTML = `<div class="screen"><div class="center-content"><div class="spinner spinner--large"></div></div></div>`;
    try {
      const data = await api.getTimeline();
      store.setState({ timeline: data.stages });
      render(data);
    } catch (err) {
      main.innerHTML = `<div class="screen"><p class="error-text">Failed to load timeline: ${err.message}</p></div>`;
    }
  }

  function render(data) {
    const { stages, progress, userType } = data;
    const typeLabels = { "first-time": "First-Time Voter", student: "Student", senior: "Senior Citizen" };

    main.innerHTML = `
      <div class="screen" role="main">
        <div class="section-header animate-fade-in">
          <h1 class="section-header__title">${Icons.timeline} Election Timeline</h1>
          <p class="section-header__subtitle">Your personalized roadmap to Election Day</p>
          <div class="flex-gap-3 m-t-3">
            <span class="badge badge--accent">${typeLabels[userType] || userType}</span>
            <span class="badge badge--info">${progress}% Progress</span>
          </div>
        </div>

        <div class="timeline" role="list" aria-label="Election timeline">
          ${stages.map((stage, i) => `
            <div class="timeline__item timeline__item--${stage.status} animate-fade-in-up stagger-${Math.min(i + 1, 6)}" role="listitem">
              <div class="timeline__dot" aria-hidden="true"></div>
              <div class="timeline__date">${escapeHtml(stage.date)}</div>
              <h3 class="timeline__title">${escapeHtml(stage.title)}</h3>
              <div class="timeline__desc">${escapeHtml(stage.description)}</div>
              ${stage.status === 'completed' ? `<span class="badge badge--accent m-t-2">${Icons.check} Done</span>` : ''}
              ${stage.status === 'current' ? `<span class="badge badge--warning m-t-2">Current Step</span>` : ''}
            </div>
          `).join("")}
        </div>

        ${progress >= 100 ? `
          <div class="celebration animate-bounce-in m-t-8">
            <span class="celebration__emoji">🗳️</span>
            <h2 class="celebration__title">Ready to Vote!</h2>
            <p class="celebration__text">You have completed all timeline milestones. You are prepared for Election Day!</p>
          </div>
        ` : ''}
      </div>
    `;
  }

  load();
}
