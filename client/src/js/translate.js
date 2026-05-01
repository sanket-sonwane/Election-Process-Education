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
  const targetLang = store.getState().language;
  const showOriginal = store.getState().showOriginal || forceOriginal;

  if (targetLang === "en" && !forceOriginal) return;

  // Show global loading state
  if (!forceOriginal) showLoading();

  const textNodes = [];
  const textsToTranslate = [];

  const root = document.getElementById("app");
  if (!root) return hideLoading();

  const walker = document.createTreeWalker(
    root,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: function(node) {
        if (!node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName.toLowerCase();
        if (tag === 'script' || tag === 'style' || tag === 'noscript') return NodeFilter.FILTER_REJECT;
        if (parent.closest('[data-no-translate]') || parent.classList.contains('material-icons')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    },
    false
  );

  let currentNode;
  while ((currentNode = walker.nextNode())) {
    const text = currentNode.nodeValue.trim();
    
    // Store original if not already stored
    if (!ORIGINALS.has(currentNode)) {
      ORIGINALS.set(currentNode, currentNode.nodeValue);
    }

    if (showOriginal) {
      currentNode.nodeValue = ORIGINALS.get(currentNode);
      continue;
    }

    textNodes.push({ node: currentNode, original: text });
    
    const cacheKey = `${text}_${targetLang}`;
    if (!CACHE.has(cacheKey) && !textsToTranslate.includes(text)) {
      textsToTranslate.push(text);
    }
  }

  if (showOriginal) {
    return hideLoading();
  }

  if (textsToTranslate.length > 0) {
    try {
      const CHUNK_SIZE = 50;
      for (let i = 0; i < textsToTranslate.length; i += CHUNK_SIZE) {
        const chunk = textsToTranslate.slice(i, i + CHUNK_SIZE);
        const data = await api.translateBatch(chunk, targetLang);
        
        if (!data.fallback) {
           chunk.forEach((original, idx) => {
             const translated = data.translatedTexts[idx];
             if (translated) {
               CACHE.set(`${original}_${targetLang}`, translated);
             }
           });
           saveCache();
        }
      }
    } catch (err) {
      console.error("Translation batch failed", err);
      import("./layout.js").then(m => m.showToast("Translation partially failed. Some content may remain in English.", "warning"));
    }
  }

  // Apply translations
  textNodes.forEach(({ node, original }) => {
    const cacheKey = `${original}_${targetLang}`;
    if (CACHE.has(cacheKey)) {
        const translated = CACHE.get(cacheKey);
        // We must replace only the specific portion while preserving original whitespace
        // But since we stored the FULL nodeValue in ORIGINALS, let's be careful
        const originalFull = ORIGINALS.get(node);
        node.nodeValue = originalFull.replace(original, translated);
    }
  });

  hideLoading();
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
