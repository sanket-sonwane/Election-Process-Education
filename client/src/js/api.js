/* ============================================
   ElectionGuide — API Client
   ============================================ */

import { store } from "./store.js";

const BASE_URL = "/api";
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

const cache = new Map();
const pendingRequests = new Map();

function clearCache(pattern = null) {
  if (!pattern) {
    cache.clear();
    return;
  }
  for (const key of cache.keys()) {
    if (key.includes(pattern)) cache.delete(key);
  }
}

async function request(endpoint, options = {}) {
  const cacheKey = `${endpoint}:${options.method || 'GET'}:${options.body || ''}`;
  const isGet = !options.method || options.method === 'GET';

  // Deduplication for all requests
  if (pendingRequests.has(cacheKey)) {
    return pendingRequests.get(cacheKey);
  }

  // Cache check for GET requests
  if (isGet && cache.has(cacheKey)) {
    const entry = cache.get(cacheKey);
    if (Date.now() - entry.timestamp < CACHE_TTL) {
      return entry.data;
    }
    cache.delete(cacheKey);
  }

  const promise = (async () => {
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    };

    // Send Bearer token if available (backward compat); httpOnly cookie is also sent
    // automatically via credentials: 'include' (SEC-4)
    const { token } = store.getState();
    if (token) {
      headers["Authorization"] = `Bearer ${token}`;
    }

    try {
      const res = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        headers,
        credentials: "include",
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 401) {
          store.setState({ token: null, user: null });
          window.location.hash = "#/auth";
        }
        const error = data.error || `Request failed (${res.status})`;
        if (!options.silent) {
           import("./utils.js").then(m => m.handleError({ message: error }));
        }
        throw new Error(error);
      }

      if (isGet) {
        cache.set(cacheKey, { data, timestamp: Date.now() });
      }

      return data;
    } catch (err) {
      if (err.name === "TypeError" && err.message.includes("fetch")) {
        const error = "Network error - please check your connection";
        if (!options.silent) {
           import("./utils.js").then(m => m.handleError({ message: error }));
        }
        throw new Error(error);
      }
      throw err;
    } finally {
      pendingRequests.delete(cacheKey);
    }
  })();

  pendingRequests.set(cacheKey, promise);
  return promise;
}

export const api = {
  // Auth
  register: (data) => { clearCache(); return request("/auth/register", { method: "POST", body: JSON.stringify(data) }); },
  login: (data) => { clearCache(); return request("/auth/login", { method: "POST", body: JSON.stringify(data) }); },
  logout: () => request("/auth/logout", { method: "POST", silent: true }),
  getProfile: () => request("/auth/me"),
  updateProfile: (data) => { clearCache(); return request("/auth/profile", { method: "PATCH", body: JSON.stringify(data) }); },

  // Learn
  getLearnSteps: () => request("/learn/steps"),
  completeStep: (stepId) => { 
    clearCache("/learn/steps"); 
    return request(`/learn/steps/${stepId}/complete`, { method: "PATCH" }); 
  },

  // Timeline
  getTimeline: () => request("/timeline"),

  // Checklist
  getChecklist: () => request("/checklist"),
  toggleTask: (taskId) => { 
    clearCache("/checklist"); 
    return request(`/checklist/${taskId}`, { method: "PATCH" }); 
  },

  // Chat
  sendMessage: (message) => request("/chat", { method: "POST", body: JSON.stringify({ message }) }),

  // Translate
  translateBatch: (texts, targetLang) =>
    request("/translate", { method: "POST", body: JSON.stringify({ texts, targetLang }) }),
};
