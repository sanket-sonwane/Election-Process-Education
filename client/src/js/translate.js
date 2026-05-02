/* ElectionGuide — Dynamic Translation Service */
import { api } from "./api.js";
import { store } from "./store.js";

// Persistent translation cache
const STORAGE_KEY = "eg_translation_cache";
const CACHE = new Map();

// Initialize cache from localStorage
try {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const entries = JSON.parse(stored);
    entries.forEach(([key, val]) => CACHE.set(key, val));
  }
} catch (e) {
  console.error("Failed to load translation cache", e);
}

function saveCache() {
  try {
    const entries = Array.from(CACHE.entries());
    // Basic eviction: if more than 500 entries, clear oldest 100
    if (entries.length > 500) {
      const trimmed = entries.slice(entries.length - 400);
      CACHE.clear();
      trimmed.forEach(([key, val]) => CACHE.set(key, val));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } else {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    }
  } catch (e) {
    if (e.name === 'QuotaExceededError') {
      localStorage.removeItem(STORAGE_KEY);
      CACHE.clear();
    }
  }
}

export function clearTranslationCache() {
  CACHE.clear();
  localStorage.removeItem(STORAGE_KEY);
}

const ORIGINALS = new WeakMap();

// PERF-5: Debounce helper — prevents multiple rapid translateApp() calls
function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

/**
 * Triggers full app translation.
 * Extracts text nodes, translates them in a batch, and updates the DOM.
 */
async function _translateApp(forceOriginal = false) {
  const { language, showOriginal } = store.getState();
  const targetLang = language;
  const isOriginal = showOriginal || forceOriginal;

  if (targetLang === "en" && !forceOriginal) return;

  // Track translation state
  store.setState({ isTranslating: true });

  const root = document.getElementById("app");
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) => {
      // Skip script, style, and data-no-translate
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (["SCRIPT", "STYLE", "NOSCRIPT"].includes(parent.tagName)) return NodeFilter.FILTER_REJECT;
      if (parent.closest("[data-no-translate]")) return NodeFilter.FILTER_REJECT;
      if (node.nodeValue.trim().length < 2) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  const nodesToTranslate = [];
  let currentNode;
  while ((currentNode = walker.nextNode())) {
    const text = currentNode.nodeValue.trim();
    
    // Store original if not present
    if (!ORIGINALS.has(currentNode)) {
      ORIGINALS.set(currentNode, currentNode.nodeValue);
    }

    if (isOriginal) {
      currentNode.nodeValue = ORIGINALS.get(currentNode);
    } else {
      nodesToTranslate.push({ node: currentNode, text });
    }
  }

  if (isOriginal || nodesToTranslate.length === 0) {
    store.setState({ isTranslating: false });
    return;
  }

  // Batch and fetch
  const uniqueTexts = [...new Set(nodesToTranslate.map(n => n.text))];
  const untranslated = uniqueTexts.filter(t => !CACHE.has(`${t}_${targetLang}`));

  if (untranslated.length > 0) {
    try {
      store.setState({ serviceStatus: { ...store.getState().serviceStatus, translate: "active" } });
      const result = await api.translateBatch(untranslated, targetLang);
      untranslated.forEach((text, i) => {
        CACHE.set(`${text}_${targetLang}`, result.translatedTexts[i]);
      });
      saveCache();
      import("./layout.js").then(m => m.showToast(`Content translated using Google Translate (${targetLang.toUpperCase()})`, "success"));
    } catch (err) {
      console.error("Translation failed", err);
      store.setState({ serviceStatus: { ...store.getState().serviceStatus, translate: "error" } });
      import("./layout.js").then(m => m.showToast("Google Service Critical Error: Limited Functionality Mode Enabled", "error"));
    }
  }

  // Apply
  nodesToTranslate.forEach(({ node, text }) => {
    const translated = CACHE.get(`${text}_${targetLang}`);
    if (translated) {
      const originalFull = ORIGINALS.get(node);
      node.nodeValue = originalFull.replace(text, translated);
    }
  });

  store.setState({ isTranslating: false });
}

// PERF-5: Debounced public export — 100ms grace period prevents redundant DOM walks
export const translateApp = debounce(_translateApp, 100);
