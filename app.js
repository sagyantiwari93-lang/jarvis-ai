
const promptBox = document.querySelector("#prompt");
const messages = document.querySelector("#messages");

let lastReply = "";
let saved = JSON.parse(localStorage.getItem("jarvisHistory") || "[]");
let recognition = null;
let speaking = false;

function bubble(who, text, isUser = false) {
  const d = document.createElement("div");
  d.className = isUser ? "user-message" : "bot-message";

  const name = document.createElement("strong");
  name.textContent = who;

  const content = document.createElement("div");
  content.textContent = text;

  d.appendChild(name);
  d.appendChild(content);
  messages.appendChild(d);

  messages.scrollTop = messages.scrollHeight;

  return d;
}

// Restore previous chat
saved.forEach(item => {
  bubble("BOSS", item.q, true);
  bubble("J.A.R.V.I.S.", item.a);
});

// Send message to AI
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
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.details || data.error || "Server error " + response.status
      );
    }

    lastReply =
      data.reply ||
      data.response ||
      "AI returned an empty reply.";

  } catch (error) {
    lastReply = "JARVIS ERROR: " + error.message;
  }

  loading.querySelector("div:last-child").textContent = lastReply;

  saved.push({
    q: text,
    a: lastReply,
    time: Date.now()
  });

  localStorage.setItem(
    "jarvisHistory",
    JSON.stringify(saved)
  );

  messages.scrollTop = messages.scrollHeight;
}

// Enter to send
if (promptBox) {
  promptBox.addEventListener("keydown", event => {
    if (event.key === "Enter") {
      event.preventDefault();
      send();
    }
  });
}

// Voice input
const SpeechRecognition =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;

if (SpeechRecognition) {
  recognition = new SpeechRecognition();
  recognition.continuous = false;
  recognition.interimResults = false;
  recognition.lang = "en-US";

  recognition.onresult = event => {
    promptBox.value = event.results[0][0].transcript;
    send();
  };
}

function startListening() {
  if (!recognition) {
    bubble("J.A.R.V.I.S.", "Voice input is not supported in this browser.");
    return;
  }

  recognition.start();
}

// Speak reply
function speakReply() {
  if (!lastReply) return;

  speechSynthesis.cancel();

  const utterance = new SpeechSynthesisUtterance(lastReply);
  utterance.lang = "en-GB";
  utterance.rate = 1;
  utterance.pitch = 1;

  utterance.onstart = () => speaking = true;
  utterance.onend = () => speaking = false;

  speechSynthesis.speak(utterance);
}

// Stop voice
function stopSpeaking() {
  speechSynthesis.cancel();
  speaking = false;
}

// Replay voice
function replayReply() {
  speakReply();
}

// Clear chat
function clearChat() {
  messages.innerHTML = "";
  saved = [];
  lastReply = "";
  localStorage.removeItem("jarvisHistory");
  speechSynthesis.cancel();
}

// Welcome
if (saved.length === 0) {
  bubble(
    "J.A.R.V.I.S.",
    "Hello Boss. JARVIS systems are ready. How may I assist you?"
  );
}
