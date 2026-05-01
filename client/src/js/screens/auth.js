/* ElectionGuide — Auth Screen */
import { store } from "../store.js";
import { api } from "../api.js";
import { navigate } from "../router.js";
import { Icons } from "../icons.js";

export function renderAuth() {
  const main = document.querySelector(".main");
  let mode = "login"; // 'login' | 'register'

  function render() {
    main.innerHTML = `
      <div class="screen screen-auth" role="main">
        <div class="auth-container animate-fade-in-up">
          <div class="auth-header">
            <div class="auth-header__logo" aria-hidden="true">${Icons.shield}</div>
            <h1 class="auth-header__title">${mode === "login" ? "Welcome Back" : "Create Account"}</h1>
            <p class="auth-header__subtitle">${mode === "login" ? "Sign in to continue your journey" : "Start your election guide journey"}</p>
          </div>
          <div class="auth-form">
            <div class="auth-tabs" role="tablist">
              <button class="auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}" data-mode="login" role="tab" aria-selected="${mode === 'login'}">Sign In</button>
              <button class="auth-tab ${mode === 'register' ? 'auth-tab--active' : ''}" data-mode="register" role="tab" aria-selected="${mode === 'register'}">Register</button>
            </div>
            <div id="auth-error" class="auth-error hidden" role="alert"></div>
            <form id="auth-form" novalidate>
              ${mode === "register" ? `
                <div class="form-group">
                  <label class="form-label" for="auth-name">Full Name</label>
                  <input class="form-input" type="text" id="auth-name" placeholder="Enter your name" required autocomplete="name" />
                </div>
              ` : ""}
              <div class="form-group">
                <label class="form-label" for="auth-email">Email</label>
                <input class="form-input" type="email" id="auth-email" placeholder="you@example.com" required autocomplete="email" />
              </div>
              <div class="form-group">
                <label class="form-label" for="auth-password">Password</label>
                <input class="form-input" type="password" id="auth-password" placeholder="${mode === 'register' ? 'Min 6 characters' : 'Enter password'}" required minlength="6" autocomplete="${mode === 'register' ? 'new-password' : 'current-password'}" />
              </div>
              <button class="btn btn--primary btn--full btn--large" type="submit" id="auth-submit">
                ${mode === "login" ? "Sign In" : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      </div>
    `;

    // Tab switching
    main.querySelectorAll(".auth-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        mode = tab.dataset.mode;
        render();
      });
    });

    // Form submission
    document.getElementById("auth-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("auth-error");
      const submitBtn = document.getElementById("auth-submit");
      errEl.classList.add("hidden");

      const email = document.getElementById("auth-email").value.trim();
      const password = document.getElementById("auth-password").value;

      if (!email || !password) {
        errEl.textContent = "Please fill in all fields";
        errEl.classList.remove("hidden");
        return;
      }

      if (password.length < 6) {
        errEl.textContent = "Password must be at least 6 characters";
        errEl.classList.remove("hidden");
        return;
      }

      submitBtn.disabled = true;
      submitBtn.innerHTML = '<div class="spinner spinner-button"></div>';

      try {
        let data;
        if (mode === "register") {
          const displayName = document.getElementById("auth-name").value.trim();
          if (!displayName) {
            errEl.textContent = "Please enter your name";
            errEl.style.display = "block";
            submitBtn.disabled = false;
            submitBtn.textContent = "Create Account";
            return;
          }
          data = await api.register({ email, password, displayName });
        } else {
          data = await api.login({ email, password });
        }

        store.setState({
          token: data.token,
          user: data.user,
          userType: data.user.userType,
          language: data.user.language || store.getState().language,
        });

        navigate(data.user.userType ? "learn" : "onboarding");
      } catch (err) {
        errEl.textContent = err.message;
        errEl.classList.remove("hidden");
        submitBtn.disabled = false;
        submitBtn.innerHTML = mode === "login" ? "Sign In" : "Create Account";
      }
    });
  }

  render();
}
