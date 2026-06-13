const chatBox = document.getElementById("chat-box");
const chatForm = document.getElementById("chat-form");
const messageInput = document.getElementById("message");
const apiKeyInput = document.getElementById("api-key");
const modelInput = document.getElementById("model");
const saveConfigButton = document.getElementById("save-config");
const resetConfigButton = document.getElementById("reset-config");
const clearChatButton = document.getElementById("clear-chat");

function appendMessage(text, role) {
    const bubble = document.createElement("div");
    bubble.className = `message ${role}`;
    bubble.textContent = text;
    chatBox.appendChild(bubble);
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function loadConfig() {
    // load from localStorage
    const savedModel = localStorage.getItem("groq_model");
    if (savedModel) {
        modelInput.value = savedModel;
    }
    const savedKey = localStorage.getItem("groq_api_key");
    if (savedKey) {
        apiKeyInput.value = savedKey;
    }
}

saveConfigButton.addEventListener("click", () => {
    const apiKey = apiKeyInput.value.trim();
    const model = modelInput.value;

    if (!apiKey) {
        alert("Masukkan API key Groq sebelum menyimpan di browser.");
        return;
    }
    localStorage.setItem("groq_api_key", apiKey);
    localStorage.setItem("groq_model", model);
    alert("API key dan model telah disimpan di browser.");
});

resetConfigButton.addEventListener("click", () => {
    localStorage.removeItem("groq_api_key");
    apiKeyInput.value = "";
    alert("API key telah di-reset di browser.");
});

// Clear chat history
if (clearChatButton) {
    clearChatButton.addEventListener("click", () => {
        const ok = confirm("Yakin ingin membersihkan seluruh chat? Tindakan ini tidak dapat dibatalkan.");
        if (ok) {
            chatBox.innerHTML = "";
        }
    });
}

chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const message = messageInput.value.trim();
    const localApiKey = apiKeyInput.value.trim() || localStorage.getItem("groq_api_key");
    const model = modelInput.value || localStorage.getItem("groq_model") || "llama-3.3-70b-versatile";

    if (!message) {
        return;
    }
    if (!localApiKey) {
        alert("API key Groq tidak ditemukan. Masukkan API key di atas.");
        return;
    }

    appendMessage(message, "user");
    messageInput.value = "";
    appendMessage("tunggu sebenar....", "assistant");

    try {
        const body = { message, model, api_key: localApiKey };

        const response = await fetch("/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
        });

        const data = await response.json();
        const assistantBubble = chatBox.querySelector(".assistant:last-child");

        if (data.error) {
            assistantBubble.textContent = `Terjadi kesalahan: ${data.error}`;
        } else {
            assistantBubble.textContent = data.response;
        }
    } catch (error) {
        const assistantBubble = chatBox.querySelector(".assistant:last-child");
        assistantBubble.textContent = `Tidak dapat terhubung ke server: ${error.message}`;
    }
});

loadConfig();
