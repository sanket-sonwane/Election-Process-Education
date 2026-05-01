/* ElectionGuide — Welcome Screen */
import { store } from "../store.js";
import { navigate } from "../router.js";
import { Icons } from "../icons.js";

export function renderWelcome() {
  const main = document.querySelector(".main");
  const { language } = store.getState();

  main.innerHTML = `
    <div class="screen screen-welcome" role="main">
      <div class="welcome__content animate-fade-in-up">
        <div class="welcome__logo" aria-hidden="true">${Icons.shield}</div>
        <h1 class="welcome__heading">Your Voice Matters</h1>
        <p class="welcome__subtitle">Your intelligent guide to understanding the election process, step by step.</p>
        <div class="lang-grid" role="radiogroup" aria-label="Select language">
          ${[
            { id: "en", label: "English", flag: "\u{1F1FA}\u{1F1F8}" },
            { id: "es", label: "Espa\u00f1ol", flag: "\u{1F1EA}\u{1F1F8}" },
            { id: "hi", label: "\u0939\u093F\u0928\u094D\u0926\u0940", flag: "\u{1F1EE}\u{1F1F3}" },
            { id: "fr", label: "Fran\u00e7ais", flag: "\u{1F1EB}\u{1F1F7}" },
          ].map(l => `
            <button class="lang-card ${l.id === language ? 'lang-card--active' : ''}" 
                    data-lang="${l.id}" role="radio" aria-checked="${l.id === language}"
                    aria-label="${l.label}" tabindex="0">
              <div class="lang-card__flag">${l.flag}</div>
              <div class="lang-card__name">${l.label}</div>
            </button>
          `).join("")}
        </div>
        <button class="btn btn--primary btn--large btn--full welcome-btn" id="btn-get-started">
          Get Started ${Icons.arrowRight}
        </button>
      </div>
    </div>
  `;

  // Language selection
  main.querySelectorAll(".lang-card").forEach(card => {
    card.addEventListener("click", () => {
      main.querySelectorAll(".lang-card").forEach(c => {
        c.classList.remove("lang-card--active");
        c.setAttribute("aria-checked", "false");
      });
      card.classList.add("lang-card--active");
      card.setAttribute("aria-checked", "true");
      store.setState({ language: card.dataset.lang });
    });
  });

  document.getElementById("btn-get-started").addEventListener("click", () => {
    navigate("auth");
  });
}
