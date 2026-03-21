// chatbot.js
document.addEventListener("DOMContentLoaded", () => {
    // Inject HTML for chatbot into the body
    const chatbotHTML = `
      <div class="chatbot-wrapper">
        <div class="chatbot-window" id="chatbot-window">
          <div class="chatbot-header">
            <img src="./assets/images/sushi-kawaii.png" alt="EdoBot Avatar">
            <div class="chatbot-header-info">
              <h3>EdoBot (Anfitrión)</h3>
              <p>Experto en Sushi</p>
            </div>
          </div>
          <div class="chatbot-messages" id="chatbot-messages">
            <div class="chat-bubble bot">
              ¡Bienvenido a Edo Sushi Bar! Soy EdoBot, su anfitrión. ¿En qué le puedo ayudar hoy? Puede preguntarme sobre nuestra carta, recomendaciones o reservas.
            </div>
          </div>
          <div class="chatbot-input-area">
            <input type="text" id="chatbot-input" class="chatbot-input" placeholder="Escribe tu mensaje..." autocomplete="off">
            <button id="chatbot-send-btn" class="chatbot-send-btn">
              <ion-icon name="send"></ion-icon>
            </button>
          </div>
        </div>
        <button class="chatbot-toggler" id="chatbot-toggler">
          <ion-icon name="chatbubbles-outline" class="open-icon"></ion-icon>
          <ion-icon name="close-outline" class="close-icon"></ion-icon>
        </button>
      </div>
    `;
    document.body.insertAdjacentHTML('beforeend', chatbotHTML);
  
    // DOM Elements
    const toggler = document.getElementById("chatbot-toggler");
    const chatWindow = document.getElementById("chatbot-window");
    const sendBtn = document.getElementById("chatbot-send-btn");
    const chatInput = document.getElementById("chatbot-input");
    const messagesBox = document.getElementById("chatbot-messages");
  
    // Conversation history to send to API
    // We don't send the very first greeting as part of the initial array unless needed, 
    // but building context is good.
    let conversationHistory = [];
  
    // Toggle chat window
    toggler.addEventListener("click", () => {
      toggler.classList.toggle("open");
      chatWindow.classList.toggle("show");
    });
  
    const processUserMessage = async () => {
      const text = chatInput.value.trim();
      if (!text) return;
  
      // Add user message to UI
      appendMessage("user", text);
      chatInput.value = "";
  
      // Update history
      conversationHistory.push({ role: "user", content: text });
  
      // Show typing indicator
      const typingIndicator = document.createElement("div");
      typingIndicator.className = "typing-indicator";
      typingIndicator.innerHTML = '<div class="typing-dot"></div><div class="typing-dot"></div><div class="typing-dot"></div>';
      typingIndicator.id = "typing-indicator";
      messagesBox.appendChild(typingIndicator);
      messagesBox.scrollTop = messagesBox.scrollHeight;
  
      try {
        // Send request to our local Express backend
        // Since both run locally, we use localhost:3000
        const response = await fetch("http://localhost:3000/api/chat", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ messages: conversationHistory })
        });
  
        const data = await response.json();
        
        // Remove typing indicator
        document.getElementById("typing-indicator").remove();
  
        if (response.ok) {
          const botReply = data.message.content;
          appendMessage("bot", botReply);
          conversationHistory.push({ role: "assistant", content: botReply });
        } else {
          appendMessage("bot", "Lo siento, ha ocurrido un error al comunicarme con la cocina. ¿Puede intentar de nuevo?");
          console.error(data.error);
        }
      } catch (error) {
        document.getElementById("typing-indicator").remove();
        appendMessage("bot", "Lo siento, no puedo conectarme al servidor en este momento.");
        console.error("Fetch error:", error);
      }
    };
  
    const appendMessage = (sender, message) => {
      const msgDiv = document.createElement("div");
      msgDiv.className = `chat-bubble ${sender}`;
      msgDiv.textContent = message;
      messagesBox.appendChild(msgDiv);
      messagesBox.scrollTop = messagesBox.scrollHeight;
    };
  
    // Event listeners for sending messages
    sendBtn.addEventListener("click", processUserMessage);
    chatInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        processUserMessage();
      }
    });
  });
