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

/**
 * Triggers full app translation.
 * Extracts text nodes, translates them in a batch, and updates the DOM.
 */
export async function translateApp(forceOriginal = false) {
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

function showLoading() {
  let loader = document.getElementById("translate-loader");
  if (!loader) {
    loader = document.createElement("div");
    loader.id = "translate-loader";
    loader.innerHTML = `
      <div class="translate-overlay">
        <div class="spinner spinner--large"></div>
        <p class="m-t-4">Translating...</p>
      </div>
    `;
    document.body.appendChild(loader);
  }
  loader.style.display = "flex";
}

function hideLoading() {
  const loader = document.getElementById("translate-loader");
  if (loader) loader.style.display = "none";
}
