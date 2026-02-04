const chatForm = document.getElementById('chat-form');
const messageInput = document.getElementById('message-input');
const chatMessages = document.getElementById('chat-messages');

let lastAssistantMessageElement = null;

chatForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const message = messageInput.value.trim();
  if (message) {
    addMessage(message, 'user');
    messageInput.value = '';
    chrome.runtime.sendMessage({ message: 'user_message', text: message });
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.message === 'assistant_message') {
    if (request.clear) {
      if (lastAssistantMessageElement) {
        lastAssistantMessageElement.remove();
      }
      lastAssistantMessageElement = null;
    }

    if (!lastAssistantMessageElement || (lastAssistantMessageElement && lastAssistantMessageElement.dataset.streamingComplete === 'true')) {
      lastAssistantMessageElement = addMessage(request.text, 'assistant');
      lastAssistantMessageElement.dataset.streamingComplete = 'false';
    } else {
      lastAssistantMessageElement.textContent = request.text;
    }
    chatMessages.scrollTop = chatMessages.scrollHeight;

    if (request.done) {
      if (lastAssistantMessageElement) {
        lastAssistantMessageElement.dataset.streamingComplete = 'true';
      }
    }
  }
});

function addMessage(message, sender) {
  const messageElement = document.createElement('div');
  messageElement.classList.add('message', `${sender}-message`);
  messageElement.textContent = message;
  chatMessages.appendChild(messageElement);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return messageElement;
}
