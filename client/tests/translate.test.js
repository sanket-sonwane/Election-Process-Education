import { describe, it, expect, vi, beforeEach } from "vitest";
import { translateApp, clearTranslationCache } from "../src/js/translate.js";
import { api } from "../src/js/api.js";
import { store } from "../src/js/store.js";

// Mock API and Store
vi.mock("../src/js/api.js", () => ({
  api: {
    translateBatch: vi.fn(),
  },
}));

vi.mock("../src/js/store.js", () => ({
  store: {
    getState: vi.fn(),
    setState: vi.fn(),
    subscribe: vi.fn(),
  },
}));

describe("translateApp", () => {
  beforeEach(() => {
    document.body.innerHTML = '<div id="app"><h1>Hello World</h1><p>Welcome to the guide.</p></div>';
    vi.clearAllMocks();
    clearTranslationCache();
  });

  it("should skip translation if language is English", async () => {
    store.getState.mockReturnValue({ language: "en", showOriginal: false });
    await translateApp();
    expect(api.translateBatch).not.toHaveBeenCalled();
    expect(document.querySelector("h1").textContent).toBe("Hello World");
  });

  it("should translate text nodes when language is changed", async () => {
    store.getState.mockReturnValue({ language: "es", showOriginal: false });
    api.translateBatch.mockResolvedValue({
      translatedTexts: ["Hola Mundo", "Bienvenido a la guía."],
    });

    await translateApp();

    expect(api.translateBatch).toHaveBeenCalled();
    expect(document.querySelector("h1").textContent).toBe("Hola Mundo");
    expect(document.querySelector("p").textContent).toBe("Bienvenido a la guía.");
  });

  it("should use cache for subsequent translations", async () => {
    store.getState.mockReturnValue({ language: "es", showOriginal: false });
    api.translateBatch.mockResolvedValue({
      translatedTexts: ["Hola Mundo", "Bienvenido a la guía."],
    });

    // First run (fetches)
    await translateApp();
    expect(api.translateBatch).toHaveBeenCalledTimes(1);

    // Clear main content and re-render (simulated)
    document.body.innerHTML = '<div id="app"><h1>Hello World</h1></div>';
    
    // Second run (should use cache)
    await translateApp();
    expect(api.translateBatch).toHaveBeenCalledTimes(1); // No new call
    expect(document.querySelector("h1").textContent).toBe("Hola Mundo");
  });

  it("should respect data-no-translate attribute", async () => {
    document.body.innerHTML = `
      <div id="app">
        <h1>Translate Me</h1>
        <div data-no-translate>Don't Translate This</div>
      </div>
    `;
    store.getState.mockReturnValue({ language: "es", showOriginal: false });
    api.translateBatch.mockResolvedValue({
      translatedTexts: ["Tradúceme"],
    });

    await translateApp();

    expect(document.querySelector("h1").textContent).toBe("Tradúceme");
    expect(document.querySelector("[data-no-translate]").textContent).toBe("Don't Translate This");
  });

  it("should show original text when showOriginal is true", async () => {
    store.getState.mockReturnValue({ language: "es", showOriginal: false });
    api.translateBatch.mockResolvedValue({
      translatedTexts: ["Hola Mundo"],
    });

    // First translate
    await translateApp();
    expect(document.querySelector("h1").textContent).toBe("Hola Mundo");

    // Toggle original
    store.getState.mockReturnValue({ language: "es", showOriginal: true });
    await translateApp();
    expect(document.querySelector("h1").textContent).toBe("Hello World");
  });

  it("should handle nested nodes correctly", async () => {
     document.body.innerHTML = '<div id="app"><div>Outer <span>Inner</span></div></div>';
     store.getState.mockReturnValue({ language: "es", showOriginal: false });
     api.translateBatch.mockResolvedValue({
       translatedTexts: ["Exterior", "Interior"],
     });

     await translateApp();

     expect(document.querySelector("div div").firstChild.nodeValue).toContain("Exterior");
     expect(document.querySelector("span").textContent).toBe("Interior");
  });
});
