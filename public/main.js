const form = document.querySelector("#chatForm");
const input = document.querySelector("#messageInput");
const messages = document.querySelector("#messages");
const modelBadge = document.querySelector("#modelBadge");
const sendButton = document.querySelector("#sendButton");
const statusText = document.querySelector("#statusText");
const introPanel = document.querySelector("#introPanel");
const history = [];

fetch("/health")
  .then((response) => response.json())
  .then((data) => {
    modelBadge.textContent = `${data.provider} · ${data.model}`;
  })
  .catch(() => {
    modelBadge.textContent = "Server offline";
  });

document.querySelectorAll("[data-prompt]").forEach((button) => {
  button.addEventListener("click", () => {
    input.value = button.dataset.prompt;
    input.focus();
  });
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = `${Math.min(input.scrollHeight, 140)}px`;
});

input.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    form.requestSubmit();
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const message = input.value.trim();
  if (!message) return;

  introPanel.hidden = true;
  input.value = "";
  input.style.height = "auto";
  appendMessage("user", message);
  history.push({ role: "user", content: message });
  setLoading(true);

  const typingNode = appendMessage("assistant", "AI đang suy nghĩ...");

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message, history: history.slice(-8) }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Không gọi được chatbot AI.");
    }

    typingNode.remove();
    appendMessage("assistant", data.answer, buildMeta(data));
    history.push({ role: "assistant", content: data.answer });
    modelBadge.textContent = `${data.provider} · ${data.model}`;
    statusText.textContent = "Đã nhận phản hồi từ AI";
  } catch (error) {
    typingNode.remove();
    appendMessage("assistant error", error instanceof Error ? error.message : "Có lỗi khi gọi chatbot AI.");
    statusText.textContent = "Có lỗi xảy ra";
  } finally {
    setLoading(false);
    input.focus();
  }
});

function appendMessage(role, content, meta = "") {
  const node = document.createElement("article");
  node.className = `message ${role}`;
  node.textContent = content;

  if (meta) {
    const metaNode = document.createElement("div");
    metaNode.className = "message-meta";
    metaNode.textContent = meta;
    node.appendChild(metaNode);
  }

  messages.appendChild(node);
  messages.scrollTop = messages.scrollHeight;
  return node;
}

function buildMeta(data) {
  if (!data.usage?.totalTokens) {
    return `${data.provider} · ${data.model}`;
  }

  return `${data.provider} · ${data.model} · ${data.usage.totalTokens} tokens`;
}

function setLoading(isLoading) {
  sendButton.disabled = isLoading;
  input.disabled = isLoading;
  statusText.textContent = isLoading ? "Đang gửi câu hỏi tới AI..." : "Sẵn sàng";
}
