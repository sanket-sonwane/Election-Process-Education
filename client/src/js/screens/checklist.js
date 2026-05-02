/* ElectionGuide — Checklist Screen */
import { store } from "../store.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { showToast } from "../layout.js";
import { escapeHtml } from "../utils.js";

export function renderChecklist() {
  const main = document.querySelector(".main");

  async function load() {
    main.innerHTML = `<div class="screen"><div class="center-content"><div class="spinner spinner--large"></div></div></div>`;
    try {
      const data = await api.getChecklist();
      store.setState({ checklist: data.tasks, checklistProgress: data.progress });
      render(data);
    } catch (err) {
      main.innerHTML = `<div class="screen"><p class="error-text">Failed to load: ${err.message}</p></div>`;
    }
  }

  function buildProgressRing(progress) {
    const r = 45, c = 2 * Math.PI * r;
    const offset = c - (progress / 100) * c;
    return `
      <div class="progress-ring">
        <svg class="progress-ring__svg" width="120" height="120" viewBox="0 0 100 100" aria-hidden="true">
          <circle class="progress-ring__bg" cx="50" cy="50" r="${r}"/>
          <circle class="progress-ring__fill" cx="50" cy="50" r="${r}"
            stroke-dasharray="${c}" stroke-dashoffset="${offset}"
            class="animate-progress"/>
        </svg>
        <div class="progress-ring__text">
          <span class="progress-ring__percent">${progress}%</span>
          <span class="progress-ring__label">Complete</span>
        </div>
      </div>`;
  }

  function render(data) {
    const { tasks, progress, checkedCount, totalCount, isComplete } = data;
    const categories = [...new Set(tasks.map(t => t.category))];

    main.innerHTML = `
      <div class="screen" role="main">
        <div id="checklist-celebration-container">
          ${isComplete ? `
            <div class="celebration animate-bounce-in m-b-8">
              <span class="celebration__emoji">🎉</span>
              <h2 class="celebration__title">Ready to Vote!</h2>
              <p class="celebration__text">You have completed all checklist items. You are fully prepared!</p>
            </div>
          ` : ''}
        </div>

        <div class="checklist-header animate-fade-in">
          <div class="checklist-header__info">
            <h1 class="section-header__title">${Icons.checklist} My Checklist</h1>
            <p class="section-header__subtitle">Track your election preparation progress</p>
            <div class="checklist-stats">
              <div class="checklist-stat">
                <div class="checklist-stat__value" id="stat-checked">${checkedCount}</div>
                <div class="checklist-stat__label">Completed</div>
              </div>
              <div class="checklist-stat">
                <div class="checklist-stat__value" id="stat-remaining">${totalCount - checkedCount}</div>
                <div class="checklist-stat__label">Remaining</div>
              </div>
            </div>
          </div>
          <div id="progress-ring-container">
            ${buildProgressRing(progress)}
          </div>
        </div>

        ${categories.map(cat => `
          <div class="m-b-6">
            <h2 class="text-sm uppercase-caps text-muted m-b-3">${cat}</h2>
            <div class="task-list" role="group" aria-label="${cat} items">
              ${tasks.filter(t => t.category === cat).map((task, i) => `
                <div class="task-item ${task.checked ? 'task-item--checked' : ''} animate-fade-in-up stagger-${Math.min(i+1, 6)}"
                     data-task="${escapeHtml(task.id)}" role="checkbox" aria-checked="${task.checked ? 'true' : 'false'}"
                     tabindex="0" id="task-${escapeHtml(task.id)}" aria-labelledby="task-label-${escapeHtml(task.id)}">
                  <div class="task-item__checkbox" aria-hidden="true">${Icons.check}</div>
                  <span class="task-item__label" id="task-label-${escapeHtml(task.id)}">${escapeHtml(task.label)}</span>
                </div>
              `).join("")}
            </div>
          </div>
        `).join("")}
      </div>
    `;

    function updateSurgical(newData) {
      const { progress, checkedCount, totalCount, isComplete } = newData;
      
      // Update stats
      document.getElementById("stat-checked").textContent = checkedCount;
      document.getElementById("stat-remaining").textContent = totalCount - checkedCount;
      
      // Update progress ring
      const ringContainer = document.getElementById("progress-ring-container");
      if (ringContainer) ringContainer.innerHTML = buildProgressRing(progress);
      
      // Update celebration
      const celebContainer = document.getElementById("checklist-celebration-container");
      if (celebContainer) {
        celebContainer.innerHTML = isComplete ? `
          <div class="celebration animate-bounce-in m-b-8">
            <span class="celebration__emoji">🎉</span>
            <h2 class="celebration__title">Ready to Vote!</h2>
            <p class="celebration__text">You have completed all checklist items. You are fully prepared!</p>
          </div>
        ` : '';
      }
    }

    // Toggle tasks
    main.querySelectorAll(".task-item").forEach(item => {
      async function toggle() {
        const taskId = item.dataset.task;
        const task = tasks.find(t => t.id === taskId);
        if (!task) return;

        // ── Optimistic Update ──
        const wasChecked = task.checked;
        const newChecked = !wasChecked;
        const oldProgress = progress;
        const oldCheckedCount = checkedCount;

        // Apply changes locally
        task.checked = newChecked;
        const optimisticCheckedCount = newChecked ? checkedCount + 1 : checkedCount - 1;
        const optimisticProgress = Math.round((optimisticCheckedCount / totalCount) * 100);

        // Update DOM immediately
        item.classList.toggle("task-item--checked", newChecked);
        item.setAttribute("aria-checked", newChecked ? "true" : "false");
        updateSurgical({
          progress: optimisticProgress,
          checkedCount: optimisticCheckedCount,
          totalCount,
          isComplete: optimisticCheckedCount === totalCount
        });

        try {
          const result = await api.toggleTask(taskId);
          // Sync with server result (just in case)
          task.checked = result.checked;
          updateSurgical({
            progress: result.progress,
            checkedCount: result.checkedCount,
            totalCount: totalCount,
            isComplete: result.isComplete
          });
          store.setState({ checklistProgress: result.progress });

          if (result.isComplete && !isComplete) {
            showToast("All tasks complete! You are ready to vote! 🎉", "success");
          }
        } catch (err) {
          // ── Rollback ──
          task.checked = wasChecked;
          item.classList.toggle("task-item--checked", wasChecked);
          item.setAttribute("aria-checked", wasChecked ? "true" : "false");
          updateSurgical({
            progress: oldProgress,
            checkedCount: oldCheckedCount,
            totalCount,
            isComplete: oldCheckedCount === totalCount
          });
          // Note: showToast is handled globally by api.js
        }
      }
      item.addEventListener("click", toggle);
      item.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(); }
      });
    });
  }

  load();
}
