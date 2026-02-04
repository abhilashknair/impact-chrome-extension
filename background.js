let sessionToken = null;

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.message === 'session_token') {
    sessionToken = request.token;
    console.log('Session token received:', sessionToken);
  } else if (request.message === 'user_message') {
    if (!sessionToken) {
      chrome.runtime.sendMessage({ message: 'assistant_message', text: 'Error: Session token not available. Please refresh the page.' });
      return;
    }

    chrome.runtime.sendMessage({ message: 'assistant_message', text: '', clear: true });

    fetch('http://localhost:3000/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `impact-session=${sessionToken}`
      },
      body: JSON.stringify({ message: request.text })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.body;
    })
    .then(async (body) => {
      const reader = body.getReader();
      const decoder = new TextDecoder();
      let assistantResponse = '';

      while (true) {
        const { value, done } = await reader.read();
        const chunk = decoder.decode(value, { stream: true });
        assistantResponse += chunk;
        chrome.runtime.sendMessage({ message: 'assistant_message', text: assistantResponse, done: done }); // Send done flag

        if (done) break;
      }
    })
    .catch(error => {
      console.error('Error fetching from backend:', error);
      chrome.runtime.sendMessage({ message: 'assistant_message', text: `Error: Could not connect to the assistant. (${error.message})`, done: true });
    });
  }
});
