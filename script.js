document.addEventListener('DOMContentLoaded', () => {
  const chatModal = document.getElementById('chat-modal');
  const chatToggleBtn = document.getElementById('chatbot-toggle');
  const openChatBtn = document.getElementById('open-chat-btn');
  const closeChatBtn = document.getElementById('close-chat-btn');
  const chatForm = document.getElementById('chat-form');
  const chatInput = document.getElementById('chat-input');
  const chatMessages = document.getElementById('chat-messages');
  const chatSubmitBtn = document.getElementById('chat-submit-btn');

  // Toggle Visibility
  const toggleChat = () => chatModal.classList.toggle('hidden');
  chatToggleBtn.addEventListener('click', toggleChat);
  openChatBtn.addEventListener('click', toggleChat);
  closeChatBtn.addEventListener('click', toggleChat);

  // Helper to append message bubbles
  function appendMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', sender);
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    return messageDiv;
  }

  // Submit Listener
  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userInput = chatInput.value.trim();
    if (!userInput) return;

    // Render User Message
    appendMessage(userInput, 'user');
    chatInput.value = '';

    // Render Loading State
    const loadingMessage = appendMessage('Thinking...', 'bot');
    loadingMessage.classList.add('loading');

    // Disable input while processing
    chatInput.disabled = true;
    chatSubmitBtn.disabled = true;

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ message: userInput })
      });

      const data = await response.json();

      // Remove loading indicator
      chatMessages.removeChild(loadingMessage);

      if (!response.ok) {
        throw new Error(data.error || 'Failed to communicate with AI endpoint.');
      }

      // Render Bot Response
      appendMessage(data.reply, 'bot');
    } catch (err) {
      console.error('Chat error:', err);
      chatMessages.removeChild(loadingMessage);
      appendMessage('Sorry, I encountered an error answering your request. Please try again later.', 'bot');
    } finally {
      chatInput.disabled = false;
      chatSubmitBtn.disabled = false;
      chatInput.focus();
    }
  });
});