console.log("🔥 Script loaded");
import bot from "./assets/bot.svg";
import user from "./assets/user.svg";

const form = document.querySelector(".chat-form");
const chatContainer = document.querySelector("#chat_container");
const promptInput = document.getElementById("prompt");
const sendButton = document.getElementById("sendButton");
// sendIcon is now an SVG element, accessed via sendButton
const themeToggle = document.getElementById("themeToggle");
const clearChatBtn = document.getElementById("clearChat");

let lastRequestTime = 0;

// ========================================
// Theme Management
// ========================================

function initTheme() {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
  updateThemeIcon(savedTheme);
}

function toggleTheme() {
  const currentTheme = document.documentElement.getAttribute("data-theme");
  const newTheme = currentTheme === "dark" ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", newTheme);
  localStorage.setItem("theme", newTheme);
  updateThemeIcon(newTheme);
}

function updateThemeIcon(theme) {
  if (themeToggle) {
    themeToggle.innerHTML = theme === "dark" ? "<span>☀️</span>" : "<span>🌙</span>";
  }
}

if (themeToggle) {
  themeToggle.addEventListener("click", toggleTheme);
}

// ========================================
// Auto-resize Textarea
// ========================================

function autoResizeTextarea() {
  if (promptInput) {
    promptInput.style.height = "auto";
    promptInput.style.height = Math.min(promptInput.scrollHeight, 120) + "px";
  }
}

if (promptInput) {
  promptInput.addEventListener("input", autoResizeTextarea);
  promptInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (form) {
        const event = new Event("submit", { bubbles: true, cancelable: true });
        form.dispatchEvent(event);
      }
    }
  });
}

// ========================================
// Loading Animation
// ========================================

function loader(element) {
  element.innerHTML = '<div class="loading-dots"><span></span><span></span><span></span></div>';
}

// ========================================
// Typing Animation
// ========================================

function typeText(element, text) {
  element.innerHTML = "";
  const tempElement = document.createElement("div");
  tempElement.innerHTML = text;

  for (let i = 0; i < tempElement.childNodes.length; i++) {
    const node = tempElement.childNodes[i];
    if (node.nodeType === Node.ELEMENT_NODE) {
      const clonedNode = node.cloneNode(true);
      clonedNode.style.display = "none";
      element.appendChild(clonedNode);

      setTimeout(() => {
        clonedNode.style.display = "";
      }, i * 20);
    } else if (node.nodeType === Node.TEXT_NODE) {
      for (let j = 0; j < node.nodeValue.length; j++) {
        const span = document.createElement("span");
        span.textContent = node.nodeValue[j];
        span.style.display = "none";
        element.appendChild(span);

        setTimeout(() => {
          span.style.display = "inline";
        }, (i * node.nodeValue.length + j) * 20);
      }
    }
  }
}

// ========================================
// Generate Unique ID
// ========================================

function generateUniqueId() {
  const timestamp = Date.now();
  const randomNumber = Math.random();
  const hexadecimalString = randomNumber.toString(16);
  return `id-${timestamp}-${hexadecimalString}`;
}

// ========================================
// Chat Stripe Creation
// ========================================

function chatStripe(isAi, value, uniqueId) {
  return `
    <div class="wrapper ${isAi ? "ai" : "user"}">
      <div class="chat">
        <div class="profile">
          <img src="${isAi ? bot : user}" alt="${isAi ? "bot" : "user"}" />
        </div>
        <div class="message" id="${uniqueId}">${value}</div>
      </div>
    </div>
  `;
}

// ========================================
// Scroll to Bottom
// ========================================

function scrollToBottom() {
  chatContainer.scrollTo({
    top: chatContainer.scrollHeight,
    behavior: "smooth"
  });
}

// ========================================
// Handle Form Submission
// ========================================

const handleSubmit = async (e) => {
  e.preventDefault();

  const prompt = promptInput.value.trim();

  if (!prompt) {
    return;
  }

  const currentTime = Date.now();

  if (currentTime - lastRequestTime < 2000) {
    alert("Please wait a moment before sending another request.");
    return;
  }

  lastRequestTime = currentTime;

  // Add user message
  chatContainer.innerHTML += chatStripe(false, prompt, generateUniqueId());

  // Clear input and reset height
  promptInput.value = "";
  promptInput.style.height = "auto";

  // Animate send button
  if (sendButton) {
    sendButton.classList.add("animate-send");
    sendButton.addEventListener(
      "animationend",
      () => {
        sendButton.classList.remove("animate-send");
      },
      { once: true }
    );
  }

  // Scroll to bottom
  scrollToBottom();

  // Add bot message placeholder
  const uniqueId = generateUniqueId();
  chatContainer.innerHTML += chatStripe(true, " ", uniqueId);
  scrollToBottom();

  const messageDiv = document.getElementById(uniqueId);
  loader(messageDiv);

  // Backend server URLs
  const live = "https://updatedai-x4al.onrender.com";
  const dev = "http://localhost:5000";

  try {
    const response = await fetch(live, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: prompt,
      }),
    });

    messageDiv.innerHTML = "";

    if (response.ok) {
      const responseData = await response.json();
      const parsedData = responseData.bot.trim();
      typeText(messageDiv, parsedData);
      scrollToBottom();
    } else {
      const errorText = await response.text();

      if (errorText.includes("quota")) {
        messageDiv.innerHTML =
          "Sorry for the inconvenience! The AI is temporarily unavailable. We are working to get things back up and running. Please try again shortly!";
      } else {
        messageDiv.innerHTML =
          "Apologies, the website has been disabled by Karan Ram.";
      }
    }
  } catch (error) {
    messageDiv.innerHTML = "Disconnected to Database";
    console.error(error);
  }
};

// ========================================
// Clear Chat
// ========================================

function clearChat() {
  if (confirm("Are you sure you want to clear the chat history?")) {
    chatContainer.innerHTML = "";
    const initialMessage = "Hey! 👋 I'm your study companion, designed to help you with your academics! 📚 I keep things short, clear, and engaging. What subject or topic would you like to study today?";
    chatContainer.innerHTML = chatStripe(true, initialMessage, generateUniqueId());
    scrollToBottom();
  }
}

if (clearChatBtn) {
  clearChatBtn.addEventListener("click", clearChat);
}

// ========================================
// Quick Action Buttons
// ========================================

function initQuickActions() {
  const quickActionBtns = document.querySelectorAll(".quick-action-btn");
  
  quickActionBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const prompt = btn.getAttribute("data-prompt");
      if (prompt && promptInput) {
        promptInput.value = prompt;
        promptInput.focus();
        autoResizeTextarea();
      }
    });
  });
}

// ========================================
// Initialize App
// ========================================

document.addEventListener("DOMContentLoaded", function () {
  // Initialize theme
  initTheme();

  // Initialize quick actions
  initQuickActions();

  // Add initial greeting
  const initialMessage = "Hey! 👋 I'm your study companion, designed to help you with your academics! 📚 I keep things short, clear, and engaging. What subject or topic would you like to study today?";
  chatContainer.innerHTML = chatStripe(true, initialMessage, generateUniqueId());

  // Focus on input
  if (promptInput) {
    promptInput.focus();
  }

  // Add form event listener
  if (form) {
    form.addEventListener("submit", handleSubmit);
  }

  // Service Worker Registration
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker
      .register("/service-worker.js")
      .then(() => console.log("Service Worker Registered"))
      .catch((error) => console.log("Service Worker registration failed:", error));
  }
});
