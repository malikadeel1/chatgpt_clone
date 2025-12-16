const chatBox = document.getElementById('chat-box');
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('send-btn');
const welcomeScreen = document.querySelector('.welcome-screen');

let isFirstMessage = true;

// Auto-resize textarea
userInput.addEventListener('input', function() {
    this.style.height = 'auto'; // Reset height
    this.style.height = (this.scrollHeight) + 'px';
    if (this.value.trim() === "") {
        this.style.height = '24px';
    }
});

// Handle Enter to send
userInput.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

function appendMessage(role, text) {
    if (isFirstMessage) {
        welcomeScreen.style.display = 'none';
        isFirstMessage = false;
    }

    const messageDiv = document.createElement('div');
    messageDiv.classList.add('message', role);
    
    // Avatar styling
    const avatarIcon = role === 'user' 
        ? '<svg stroke="currentColor" fill="none" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1.5em" width="1.5em" xmlns="http://www.w3.org/2000/svg"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>'
        : '<svg stroke="currentColor" fill="none" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1.5em" width="1.5em" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="8" y1="12" x2="16" y2="12"></line></svg>'; // Simplified OpenAI icon

    // Process text with Markdown (Marked.js) if it's the assistant
    let processedText = text;
    if (role === 'assistant') {
        processedText = marked.parse(text);
    } else {
        // Escape HTML for user input just to be safe, though inserting as textContent is better safest
        // But we want to preserve newlines
        processedText = text.replace(/\n/g, '<br>');
    }

    messageDiv.innerHTML = `
        <div class="message-content">
            <div class="avatar">${avatarIcon}</div>
            <div class="text">${processedText}</div>
        </div>
    `;

    chatBox.appendChild(messageDiv);
    
    // Highlight code blocks
    if (role === 'assistant') {
        messageDiv.querySelectorAll('pre code').forEach((block) => {
            hljs.highlightElement(block);
        });
    }

    // Scroll to bottom
    chatBox.scrollTop = chatBox.scrollHeight;
}

async function sendMessage() {
    const text = userInput.value.trim();
    if (!text) return;

    // Clear input
    userInput.value = '';
    userInput.style.height = '24px'; // Reset height

    // Append user message
    appendMessage('user', text);

    // Show loading state (Assistant "Typing...")
    const loadingDiv = document.createElement('div');
    loadingDiv.classList.add('message', 'assistant');
    loadingDiv.innerHTML = `
        <div class="message-content">
            <div class="avatar">
                <svg stroke="currentColor" fill="none" stroke-width="1.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" height="1.5em" width="1.5em" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect><line x1="8" y1="12" x2="16" y2="12"></line></svg>
            </div>
            <div class="text">
                <span class="cursor">|</span>
            </div>
        </div>
    `;
    chatBox.appendChild(loadingDiv);
    chatBox.scrollTop = chatBox.scrollHeight;

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ message: text })
        });

        const data = await response.json();
        
        // Remove loading
        chatBox.removeChild(loadingDiv);

        if (data.error) {
            appendMessage('assistant', `**Error:** ${data.error}`);
        } else {
            appendMessage('assistant', data.reply);
        }

    } catch (error) {
        chatBox.removeChild(loadingDiv);
        appendMessage('assistant', `**Network Error:** ${error.message}`);
    }
}
