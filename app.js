
const promptBox = document.querySelector("#prompt");
const messages = document.querySelector("#messages");

let saved = JSON.parse(localStorage.getItem("jarvisHistory") || "[]");
let lastReply = "";

function bubble(who, text, isUser = false) {
  const d = document.createElement("div");
  d.className = isUser ? "user-message" : "bot-message";

  const name = document.createElement("strong");
  name.textContent = who;

  const content = document.createElement("div");
  content.textContent = text;

  d.append(name, content);
  messages.appendChild(d);
  messages.scrollTop = messages.scrollHeight;

  return d;
}

saved.forEach(item => {
  bubble("BOSS", item.q, true);
  bubble("J.A.R.V.I.S.", item.a);
});

async function send() {
  const text = promptBox.value.trim();
  if (!text) return;

  promptBox.value = "";
  bubble("BOSS", text, true);

  const loading = bubble("J.A.R.V.I.S.", "Thinking...");

  try {
    const response = await fetch(
      "https://jarvis-backend.sagyantiwari93.workers.dev",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.details || data.error || `HTTP ${response.status}`);
    }

    if (!data.reply) {
      throw new Error(data.details || "AI returned an empty reply");
    }

    lastReply = data.reply;

  } catch (error) {
    lastReply = "JARVIS ERROR: " + error.message;
  }

  loading.querySelector("div:last-child").textContent = lastReply;

  saved.push({ q: text, a: lastReply, time: Date.now() });
  localStorage.setItem("jarvisHistory", JSON.stringify(saved));

  messages.scrollTop = messages.scrollHeight;
}

if (promptBox) {
  promptBox.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      send();
    }
  });
}

function startListening() {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!Speech) {
    bubble("J.A.R.V.I.S.", "Voice input is not supported.");
    return;
  }

  const recognition = new Speech();
  recognition.lang = "en-US";
  recognition.onresult = event => {
    promptBox.value = event.results[0][0].transcript;
    send();
  };
  recognition.start();
}

function speakReply() {
  if (!lastReply) return;
  speechSynthesis.cancel();

  const speech = new SpeechSynthesisUtterance(lastReply);
  speech.lang = "en-GB";
  speechSynthesis.speak(speech);
}

function stopSpeaking() {
  speechSynthesis.cancel();
}

function replayReply() {
  speakReply();
}

function clearChat() {
  messages.innerHTML = "";
  saved = [];
  lastReply = "";
  localStorage.removeItem("jarvisHistory");
  speechSynthesis.cancel();
}

if (saved.length === 0) {
  bubble("J.A.R.V.I.S.", "Hello Boss. JARVIS systems are ready. How may I assist you?");
}
