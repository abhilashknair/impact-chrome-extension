console.log('Content script loaded.');

function getCookie(name) {
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) return parts.pop().split(';').shift();
}

const sessionToken = getCookie('impact-session');
if (sessionToken) {
  chrome.runtime.sendMessage({ message: 'session_token', token: sessionToken });
}
