const chatWindow = document.getElementById('chatWindow');
const input = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');
const themeToggle = document.getElementById('themeToggle');
const clearBtn = document.getElementById('clearBtn');
const typingIndicator = document.getElementById('typingIndicator');
const scrollBottomBtn = document.getElementById('scrollBottom');

const emojiPicker = document.getElementById("emojiPicker");
const emojiToggle = document.querySelector(".emoji-toggle");

const STORAGE_KEY = "chat_history_v1";
const THEME_KEY = "chat_theme_v1";

let messages = [];

/* ---------- Theme ---------- */
function applyTheme(theme) {
    document.documentElement.classList.toggle("light", theme === "light");
    localStorage.setItem(THEME_KEY, theme);
}

function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "dark";
    applyTheme(saved);
}

themeToggle.addEventListener("click", () => {
    const current = document.documentElement.classList.contains("light") ? "light" : "dark";
    applyTheme(current === "light" ? "dark" : "light");
});

/* ---------- Emoji Picker ---------- */
const EMOJIS = ["😀","😁","🤣","😅","😊","😎","😍","🤩","😘","🙂","🤔","😴","👍","👎","🙏","👏","🎉","🔥","✨","❤️","💡"];

function buildEmojiPicker() {
    emojiPicker.innerHTML = "";
    EMOJIS.forEach(e => {
        const btn = document.createElement("button");
        btn.textContent = e;
        btn.addEventListener("click", () => {
            input.value += e;
            input.focus();
        });
        emojiPicker.appendChild(btn);
    });
}

// ⭐ NEW: Emoji show/hide toggle
emojiToggle.addEventListener("click", () => {
    emojiPicker.classList.toggle("hidden");
});

/* ---------- Messages ---------- */
function now() {
    return new Date().toLocaleTimeString([], {hour:"2-digit", minute:"2-digit"});
}

function escapeHtml(t) {
    return t.replace(/[&<>]/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[m]));
}

function createMessage({text, from, time}) {
    const div = document.createElement("div");
    div.className = "msg" + (from === "me" ? " me" : "");
    div.innerHTML = `
        <div class="text">${escapeHtml(text)}</div>
        <div class="meta">${from === "me" ? "You" : "Bot"} • ${time}</div>
    `;
    return div;
}

function renderMessages() {
    chatWindow.innerHTML = "";
    messages.forEach(m => chatWindow.appendChild(createMessage(m)));
    scrollToBottom();
}

function sendMessage() {
    const text = input.value.trim();
    if (!text) return;

    const msg = {text, from:"me", time:now()};
    messages.push(msg);
    saveMessages();

    chatWindow.appendChild(createMessage(msg));
    input.value = "";
    scrollToBottom();

    
const customReply = getBotReply(text);

setTimeout(() => {
    const reply = {
        text: customReply,
        from: "bot",
        time: now()
    };

    messages.push(reply);
    saveMessages();
    chatWindow.appendChild(createMessage(reply));
    scrollToBottom();
}, 400);

}

/* ---------- Bot ---------- */
function simulateBot(userText) {
    typingIndicator.classList.add("show");

    setTimeout(() => {
        typingIndicator.classList.remove("show");

        // NEW conversational reply
        const botResponse = getBotReply(userText);

        const reply = {
            text: botResponse,
            from: "bot",
            time: now()
        };

        messages.push(reply);
        saveMessages();
        chatWindow.appendChild(createMessage(reply));
        scrollToBottom();

    }, 600 + userText.length * 20);
}


/* ---------- Scroll ---------- */
function scrollToBottom() {
    chatWindow.scrollTop = chatWindow.scrollHeight;
}

/* ---------- Storage ---------- */
function saveMessages() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

function loadMessages() {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
}

/* ---------- Init ---------- */
function init() {
    initTheme();
    buildEmojiPicker();
    messages = loadMessages();
    renderMessages();
}

init();

/* Enter to send */
input.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener("click", sendMessage);

/* Clear */
clearBtn.addEventListener("click", () => {
    if (confirm("Clear chat?")) {
        messages = [];
        saveMessages();
        renderMessages();
    }
});

// =============================
// SIMPLE CONVERSATIONAL BOT
// =============================

function getBotReply(message) {
    const msg = message.toLowerCase().trim();

    // Greeting replies
    if (msg.includes("hi") || msg.includes("hello") || msg.includes("hey")) {
        return "Hello! How can I assist you today?";
    }

    // How are you
    if (msg.includes("how are you")) {
        return "I'm doing great! Thanks for asking. How about you?";
    }

    // Good morning / afternoon / evening
    if (msg.includes("good morning")) return "Good morning! Hope you’re having a great start!";
    if (msg.includes("good afternoon")) return "Good afternoon! How's your day going?";
    if (msg.includes("good evening")) return "Good evening! What are you up to?";

    // Thank you
    if (msg.includes("thank you") || msg.includes("thanks")) {
        return "You're welcome!";
    }

    // Goodbye
    if (msg.includes("bye")) {
        return "Goodbye! Take care!";
    }

    // Ask name
    if (msg.includes("what's your name") || msg.includes("your name")) {
        return "I'm ChatBot, nice to meet you!";
    }

    // Fallback reply
    return "I'm still learning! Can you ask something simple? 😊";
}


// =============================
// AUTOMATIC BOT RESPONSE HANDLER
// (Attach this to your sendMessage function)
// =============================

// After sending user's message, call this:
function botAutoReply(userMessage) {
    const reply = getBotReply(userMessage);

    // Delay so it looks natural
    setTimeout(() => {
        addMessage("Bot", reply, "bot"); 
    }, 600);
}

