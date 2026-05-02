/* ElectionGuide — Ask (Chat) Screen */
import { store } from "../store.js";
import { api } from "../api.js";
import { Icons } from "../icons.js";
import { navigate } from "../router.js";
import { escapeHtml } from "../utils.js";

const SUGGESTIONS = [
  "How do I register to vote?",
  "What ID do I need?",
  "Where is my polling place?",
  "Can I vote by mail?",
  "What is on my ballot?",
  "What are my voter rights?",
];

export function renderAsk() {
  const main = document.querySelector(".main");
  let messages = store.getState().chatMessages || [];
  let isListening = false;
  let recognition = null;

  function renderChatStructure() {
    main.innerHTML = `
      <div class="screen screen-ask" role="main">
        <h1 class="sr-only">Ask Assistant</h1>
        <div class="chat">
          <div class="chat__messages" id="chat-messages" role="log" aria-label="Chat messages" aria-live="polite"></div>
          <div id="voice-indicator" class="chat__voice-indicator hidden">
            <span class="pulse-ring"></span>
            <span>Voice Input Listening...</span>
          </div>
          <div class="chat__input-bar">
            ${hasSpeechAPI() ? `
              <button class="chat__mic" id="btn-mic" aria-label="Voice input" title="Voice input">
                ${Icons.mic}
              </button>
            ` : `
              <button class="chat__mic chat__mic--disabled" id="btn-mic-disabled" aria-label="Voice input not supported" disabled>
                ${Icons.mic}
              </button>
            `}
            <input class="chat__input" type="text" id="chat-input" placeholder="Ask me anything..." aria-label="Type your question" autocomplete="off"/>
            <button class="chat__send" id="btn-send" aria-label="Send message">${Icons.send}</button>
          </div>
          <div class="chat__footer">
            Powered by <strong>Google Services</strong> (Translate &amp; Speech Recognition)
          </div>
        </div>
      </div>
    `;

    // Re-render existing messages
    messages.forEach(m => appendMessage(m, false));

    if (messages.length === 0) {
      showWelcome();
    }

    // Event listeners
    document.getElementById("btn-send")?.addEventListener("click", handleSend);
    document.getElementById("chat-input")?.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); handleSend(); }
    });
    document.getElementById("btn-mic")?.addEventListener("click", toggleSpeech);
    document.getElementById("chat-input")?.focus();
  }

  function showWelcome() {
    const welcome = {
      type: "bot",
      title: "Hello! I am your Election Guide Assistant 👋",
      text: "I can help you understand the election process. Ask me anything about voter registration, polling places, ballot information, or your rights as a voter.",
      isWelcome: true
    };
    appendMessage(welcome);
    
    const container = document.getElementById("chat-messages");
    const suggestions = document.createElement("div");
    suggestions.className = "chat__suggestions";
    suggestions.setAttribute("aria-label", "Suggested questions");
    suggestions.innerHTML = SUGGESTIONS.map(s => `
      <button class="chat__pill" data-question="${s}" tabindex="0">${s}</button>
    `).join("");
    
    suggestions.querySelectorAll(".chat__pill").forEach(pill => {
      pill.addEventListener("click", () => sendMessage(pill.dataset.question));
    });
    container.appendChild(suggestions);
  }

  function appendMessage(m, shouldScroll = true) {
    const container = document.getElementById("chat-messages");
    if (!container) return;

    const bubble = document.createElement("div");
    if (m.type === "user") {
      bubble.className = "chat__bubble chat__bubble--user";
      bubble.textContent = m.text;
    } else {
      const { language } = store.getState();
      bubble.className = "chat__bubble chat__bubble--bot";
      bubble.innerHTML = `
        ${m.title ? `<div class="chat__bubble-title">${escapeHtml(m.title)}</div>` : ""}
        <div>${formatAnswer(m.text || "")}</div>
        ${language !== 'en' ? `<div class="chat__google-tag">${Icons.shield} Translated via Google</div>` : ""}
        ${m.followUp ? `<div class="chat__bubble-followup">${escapeHtml(m.followUp)}</div>` : ""}
        ${m.nextAction ? `<button class="btn btn--secondary m-t-3 text-xs" data-goto="${escapeHtml(m.nextAction)}">Go to ${escapeHtml(m.nextAction)} →</button>` : ""}
      `;
      bubble.querySelectorAll("[data-goto]").forEach(btn => {
        btn.addEventListener("click", () => navigate(btn.dataset.goto));
      });
    }

    container.appendChild(bubble);
    if (shouldScroll) container.scrollTop = container.scrollHeight;
  }

  function handleSend() {
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (text) {
      input.value = "";
      sendMessage(text);
    }
  }

  async function sendMessage(text) {
    const { language } = store.getState();
    const msg = { type: "user", text };
    messages.push(msg);
    store.setState({ chatMessages: messages });
    appendMessage(msg);

    // Show processing indicator
    const container = document.getElementById("chat-messages");
    const loader = document.createElement("div");
    loader.className = "chat__bubble chat__bubble--bot chat__bubble--loading";
    loader.innerHTML = `<div class="google-processing"><span></span><span></span><span></span></div><div class="text-xs m-t-1">Processing via Google API...</div>`;
    container.appendChild(loader);
    container.scrollTop = container.scrollHeight;

    try {
      const data = await api.sendMessage(text);
      loader.remove();
      
      let reply = {
        title: data.reply.title,
        answer: data.reply.answer,
        followUp: data.reply.followUp,
        nextAction: data.reply.nextAction,
      };

      // TRANSLATION INTEGRATION: If not in English, translate the bot response
      if (language !== "en") {
        const toTranslate = [reply.title, reply.answer, reply.followUp].filter(Boolean);
        const result = await api.translateBatch(toTranslate, language);
        let tIdx = 0;
        if (reply.title) reply.title = result.translatedTexts[tIdx++];
        if (reply.answer) reply.answer = result.translatedTexts[tIdx++];
        if (reply.followUp) reply.followUp = result.translatedTexts[tIdx++];
      }

      const botMsg = {
        type: "bot",
        title: reply.title,
        text: reply.answer,
        followUp: reply.followUp,
        nextAction: reply.nextAction,
      };
      messages.push(botMsg);
      store.setState({ chatMessages: messages });
      appendMessage(botMsg);
    } catch (err) {
      loader.remove();
      appendMessage({ type: "bot", text: "Sorry, I could not process your question. Please try again.", title: "Error" });
    }
  }

  function toggleSpeech() {
    const btn = document.getElementById("btn-mic");
    if (isListening && recognition) {
      recognition.stop();
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    recognition = new SpeechRecognition();
    recognition.lang = store.getState().language === "es" ? "es-ES"
      : store.getState().language === "hi" ? "hi-IN"
      : store.getState().language === "fr" ? "fr-FR"
      : "en-US";
    
    function finishSpeech() {
      isListening = false;
      btn?.classList.remove("chat__mic--active");
      document.getElementById("voice-indicator")?.classList.add("hidden");
      btn?.setAttribute("aria-label", "Voice input");
    }

    recognition.onstart = () => {
      isListening = true;
      btn?.classList.add("chat__mic--active");
      document.getElementById("voice-indicator")?.classList.remove("hidden");
      btn?.setAttribute("aria-label", "Stop listening");
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) sendMessage(transcript);
    };

    recognition.onerror = () => { finishSpeech(); };
    recognition.onend = () => { finishSpeech(); };

    recognition.start();
  }

  function hasSpeechAPI() {
    return !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  function formatAnswer(text) {
    // Sanitize plain text first, then apply limited safe formatting (SEC-6)
    const escaped = escapeHtml(text);
    return escaped
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\n\n/g, "</p><p>")
      .replace(/\n/g, "<br>");
  }

  renderChatStructure();
}
