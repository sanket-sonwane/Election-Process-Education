/* ElectionGuide — Onboarding Screen */
import { store } from "../store.js";
import { api } from "../api.js";
import { navigate } from "../router.js";
import { Icons } from "../icons.js";
import { renderSidebar, renderBottomNav } from "../layout.js";

const USER_TYPES = [
  {
    id: "first-time",
    title: "First-Time Voter",
    desc: "New to voting? Get detailed, beginner-friendly guidance through every step of the election process.",
    icon: Icons.firstTime,
  },
  {
    id: "student",
    title: "Student",
    desc: "Short on time? Get concise, awareness-focused steps to make your vote count.",
    icon: Icons.student,
  },
  {
    id: "senior",
    title: "Senior Citizen",
    desc: "Get simplified instructions with assisted guidance and accessibility-focused support.",
    icon: Icons.senior,
  },
];

export function renderOnboarding() {
  const main = document.querySelector(".main");

  main.innerHTML = `
    <div class="screen screen-onboarding" role="main">
      <div class="section-header animate-fade-in-up">
        <h1 class="section-header__title">How can we help you?</h1>
        <p class="section-header__subtitle">Select your profile so we can personalize your election guide experience.</p>
      </div>
      <div class="type-grid">
        ${USER_TYPES.map((t, i) => `
          <div class="type-card card--hover animate-fade-in-up stagger-${i + 1}" data-type="${t.id}" tabindex="0" role="button" aria-label="${t.title}: ${t.desc}">
            <div class="type-card__icon">${t.icon}</div>
            <h3 class="type-card__title">${t.title}</h3>
            <p class="type-card__desc">${t.desc}</p>
          </div>
        `).join("")}
      </div>
    </div>
  `;

  main.querySelectorAll(".type-card").forEach(card => {
    async function selectType() {
      const userType = card.dataset.type;
      card.style.pointerEvents = "none";
      card.classList.add("card--accent");
      
      try {
        const user = await api.updateProfile({ userType });
        store.setState({ userType: user.userType, user });
        renderSidebar();
        renderBottomNav();
        navigate("learn");
      } catch (err) {
        card.style.pointerEvents = "";
        card.classList.remove("card--accent");
        console.error("Failed to set user type:", err);
      }
    }

    card.addEventListener("click", selectType);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectType();
      }
    });
  });
}
