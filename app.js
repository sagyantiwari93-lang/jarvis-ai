
const promptBox = document.querySelector("#prompt");
const messages = document.querySelector("#messages");

let saved = [];
let lastReply = "";

try {
  saved = JSON.parse(localStorage.getItem("jarvisHistory") || "[]");
} catch {
  saved = [];
}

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
  lastReply = item.a;
});

async function send() {
  const message = promptBox.value.trim();
  if (!message) return;

  promptBox.value = "";
  bubble("BOSS", message, true);

  const loading = bubble("J.A.R.V.I.S.", "Thinking...");

  try {
    const response = await fetch(
      "https://jarvis-backend.sagyantiwari93.workers.dev/",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ message })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.details || data.error || `HTTP ${response.status}`
      );
    }

    if (!data.reply) {
      throw new Error("AI returned an empty reply");
    }

    lastReply = data.reply;

  } catch (error) {
    lastReply = "JARVIS ERROR: " + error.message;
  }

  loading.querySelector("div:last-child").textContent = lastReply;

  saved.push({
    q: message,
    a: lastReply,
    time: Date.now()
  });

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
  const Speech =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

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

  recognition.onerror = () => {
    bubble("J.A.R.V.I.S.", "Voice recognition failed.");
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

  bubble(
    "J.A.R.V.I.S.",
    "Chat cleared. How may I assist you?"
  );
}

window.send = send;
window.startListening = startListening;
window.speakReply = speakReply;
window.stopSpeaking = stopSpeaking;
window.replayReply = replayReply;
window.clearChat = clearChat;

if (saved.length === 0) {
  bubble(
    "J.A.R.V.I.S.",
    "Hello Boss. JARVIS systems are ready. How may I assist you?"
  );
}
