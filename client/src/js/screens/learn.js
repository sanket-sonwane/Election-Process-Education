/* ElectionGuide — Learn Screen */
import { store } from "../store.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { showToast } from "../layout.js";
import { escapeHtml } from "../utils.js";

function hasSpeechAPI() {
  return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
}

const ANIM_FALLBACKS = {
  "vote-box": { icon: Icons.voteBox, label: "Voting" },
  checklist: { icon: Icons.checklist, label: "Requirements" },
  register: { icon: Icons.firstTime, label: "Registration" },
  ballot: { icon: Icons.shield, label: "Your Ballot" },
  celebrate: { icon: Icons.celebrate, label: "Celebrate!" },
};

export function renderLearn() {
  const main = document.querySelector(".main");
  let steps = [];
  let currentIdx = 0;
  let completedSet = new Set();

  async function loadSteps() {
    main.innerHTML = `<div class="screen" role="main"><div class="center-content"><div class="spinner spinner--large"></div></div></div>`;
    try {
      const data = await api.getLearnSteps();
      steps = data.steps;
      completedSet = new Set(steps.filter(s => s.completed).map(s => s.id));
      // Set currentIdx to first incomplete step
      const firstIncomplete = steps.findIndex(s => !s.completed);
      currentIdx = firstIncomplete >= 0 ? firstIncomplete : steps.length - 1;
      store.setState({ learnProgress: data.progress, learnSteps: steps, completedSteps: [...completedSet] });
      render();
    } catch (err) {
      main.innerHTML = `<div class="screen"><p class="error-text">Failed to load: ${err.message}</p></div>`;
    }
  }

  function render() {
    if (steps.length === 0) return;
    
    const { language } = store.getState();

    // Initial structure
    main.innerHTML = `
      <div class="screen" role="main">
        <div class="section-header animate-fade-in">
          <h1 class="section-header__title">${Icons.learn} Learn</h1>
          <p class="section-header__subtitle">Step-by-step election education personalized for you</p>
        </div>

        <div class="stepper" id="learn-stepper" role="progressbar" aria-valuenow="${completedSet.size}" aria-valuemin="0" aria-valuemax="${steps.length}" aria-label="Learning progress"></div>
        
        <!-- Google Intelligence Dashboard -->
        <div class="google-dashboard animate-fade-in" id="google-services-dashboard">
          <div class="google-dashboard__header">
            <span class="google-dashboard__icon">${Icons.shield}</span>
            <h2 class="google-dashboard__title">Google Intelligence Dashboard</h2>
          </div>
          <div class="google-dashboard__grid">
            <div class="google-dashboard__item">
              <span class="google-dashboard__label">Translation Service</span>
              <span class="google-dashboard__value" id="gd-translation-status">${store.getState().serviceStatus.translate === "error" ? "Unavailable" : "Active"}</span>
            </div>
            <div class="google-dashboard__item">
              <span class="google-dashboard__label">Target Language</span>
              <span class="google-dashboard__value" id="gd-language">${language.toUpperCase()}</span>
            </div>
            <div class="google-dashboard__item">
              <span class="google-dashboard__label">Speech Recognition</span>
              <span class="google-dashboard__value" id="gd-speech-status">${hasSpeechAPI() ? "Available" : "Unavailable"}</span>
            </div>
          </div>
        </div>

        <div id="learn-card-container"></div>
      </div>
    `;

    function updateStepUI() {
      const { language, isTranslating, serviceStatus } = store.getState();
      
      // Update Google Dashboard
      const gdLang = document.getElementById("gd-language");
      const gdStatus = document.getElementById("gd-translation-status");
      const gdSpeech = document.getElementById("gd-speech-status");
      if (gdLang) gdLang.textContent = language.toUpperCase();
      if (gdStatus) gdStatus.textContent = isTranslating ? "Translating..." : serviceStatus.translate === "error" ? "Unavailable" : "Active";
      if (gdSpeech) gdSpeech.textContent = hasSpeechAPI() ? "Available" : "Unavailable";

      const step = steps[currentIdx];
      const allDone = completedSet.size >= steps.length;
      
      // Update Stepper
      const stepper = document.getElementById("learn-stepper");
      if (stepper) {
        stepper.setAttribute("aria-valuenow", completedSet.size);
        stepper.innerHTML = steps.map((s, i) => {
          const isActive = i === currentIdx;
          return `
            <div class="stepper__step ${completedSet.has(s.id) ? 'stepper__step--completed' : isActive ? 'stepper__step--active' : ''}">
              <button class="stepper__circle" data-step="${i}" aria-label="Step ${i + 1}: ${s.title}" aria-current="${isActive ? 'step' : 'false'}" tabindex="0">
                ${completedSet.has(s.id) ? Icons.check : i + 1}
              </button>
              ${i < steps.length - 1 ? '<div class="stepper__line"></div>' : ''}
            </div>`;
        }).join("");
        
        stepper.querySelectorAll(".stepper__circle").forEach(btn => {
          btn.addEventListener("click", () => {
            currentIdx = parseInt(btn.dataset.step);
            updateStepUI();
          });
        });
      }

      // Update Card
      const cardContainer = document.getElementById("learn-card-container");
      if (cardContainer) {
        cardContainer.innerHTML = allDone ? `
          <div class="celebration animate-bounce-in" tabindex="-1" id="learn-focus-target">
            <span class="celebration__emoji" aria-hidden="true">🎉</span>
            <h2 class="celebration__title">You are Ready to Vote!</h2>
            <p class="celebration__text">Congratulations! You have completed all the learning steps. You are now prepared and informed for Election Day.</p>
          </div>
        ` : `
          <div class="learn-content animate-fade-in-up" id="learn-card">
            <div class="anim-container" role="img" aria-label="${step.title} illustration">
              <div class="anim-container__fallback">
                ${(ANIM_FALLBACKS[step.animation] || ANIM_FALLBACKS["vote-box"]).icon}
                <span>${(ANIM_FALLBACKS[step.animation] || ANIM_FALLBACKS["vote-box"]).label}</span>
              </div>
            </div>
            <div class="flex-center m-b-2">
              <span class="badge badge--accent">Step ${currentIdx + 1} of ${steps.length}</span>
              ${completedSet.has(step.id) ? '<span class="badge badge--accent">Completed</span>' : ''}
            </div>
            <h2 class="learn-content__title" tabindex="-1" id="learn-focus-target">${escapeHtml(step.title)}</h2>
            <p class="learn-content__summary">${escapeHtml(step.summary)}</p>
            <p class="learn-content__body">${escapeHtml(step.content)}</p>
            ${step.tip ? `
              <div class="tip-box">
                <span class="tip-box__icon" aria-hidden="true">${Icons.lightbulb}</span>
                <p class="tip-box__text">${escapeHtml(step.tip)}</p>
              </div>
            ` : ''}
            <div class="learn-actions">
              ${currentIdx > 0 ? `<button class="btn btn--secondary" id="btn-prev">${Icons.arrowLeft} Previous</button>` : ''}
              ${!completedSet.has(step.id) ? `<button class="btn btn--primary" id="btn-complete">${Icons.check} Mark Complete</button>` : ''}
              ${currentIdx < steps.length - 1 ? `<button class="btn btn--primary" id="btn-next">Next ${Icons.arrowRight}</button>` : ''}
            </div>
          </div>
        `;

        // Event listeners for actions
        document.getElementById("btn-prev")?.addEventListener("click", () => { currentIdx--; updateStepUI(); });
        document.getElementById("btn-next")?.addEventListener("click", () => { currentIdx++; updateStepUI(); });
        
        const completeBtn = document.getElementById("btn-complete");
        if (completeBtn) {
          completeBtn.addEventListener("click", async () => {
            // ── Optimistic Update ──
            const oldIdx = currentIdx;
            const wasCompleted = completedSet.has(step.id);
            if (wasCompleted) return;

            completedSet.add(step.id);
            const oldProgress = store.getState().learnProgress;
            const optimisticProgress = Math.round((completedSet.size / steps.length) * 100);
            
            // Advance UI immediately
            if (currentIdx < steps.length - 1) currentIdx++;
            updateStepUI();
            store.setState({ learnProgress: optimisticProgress, completedSteps: [...completedSet] });

            try {
              const result = await api.completeStep(step.id);
              // Sync with server
              store.setState({ learnProgress: result.progress, completedSteps: [...completedSet] });
              showToast(`Step ${oldIdx + 1} completed!`, "success");
            } catch (err) {
              // ── Rollback ──
              completedSet.delete(step.id);
              currentIdx = oldIdx;
              updateStepUI();
              store.setState({ learnProgress: oldProgress, completedSteps: [...completedSet] });
            }
          });
        }

        // Focus heading
        document.getElementById("learn-focus-target")?.focus();
      }
    }

    updateStepUI();
  }

  loadSteps();
}
