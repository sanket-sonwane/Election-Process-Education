/* ============================================
   ElectionGuide — Reactive State Store
   ============================================ */

const STORAGE_KEY = "electionguide_state";

function createStore(initialState) {
  let state = { ...initialState };
  const listeners = new Set();

  // Load persisted state
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
    }
  } catch { /* ignore */ }

  function getState() {
    return { ...state };
  }

  function setState(updates) {
    const prev = { ...state };
    state = { ...state, ...updates };
    persist();
    // Notify listeners with prev and next
    listeners.forEach((fn) => fn(state, prev));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function persist() {
    try {
      // Do not persist the token — authentication is handled via httpOnly cookie (SEC-4)
      const { loading, token, ...rest } = state;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(rest));
    } catch { /* ignore */ }
  }

  function reset() {
    localStorage.removeItem(STORAGE_KEY);
    state = { ...initialState };
    listeners.forEach((fn) => fn(state, {}));
  }

  return { getState, setState, subscribe, reset };
}

export const store = createStore({
  token: null,
  user: null,
  userType: null,
  language: "en",
  currentRoute: "welcome",
  learnSteps: [],
  currentLearnStep: 0,
  completedSteps: [],
  timeline: [],
  checklist: [],
  chatMessages: [],
  loading: false,
  learnProgress: 0,
  checklistProgress: 0,
  isComplete: false,
  isTranslating: false,
  showOriginal: false,
  serviceStatus: {
    translate: "active", // "active", "error", "checking"
    speech: "active",
  },
});
