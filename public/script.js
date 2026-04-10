const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');

let conversation = [];

function appendMessage(role, text) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}`;
    msgDiv.textContent = text;
    chatBox.appendChild(msgDiv);
    chatBox.scrollTop = chatBox.scrollHeight;
    return msgDiv;
}

form.addEventListener('submit', async function (e) {
    e.preventDefault();
    
    const userMessage = input.value.trim();
    if (!userMessage) return;

    // Add user message to UI
    appendMessage('user', userMessage);
    
    // Add to conversation history for the API
    conversation.push({ role: 'user', text: userMessage });
    
    input.value = '';

    // Placeholder bot reply
    const botMessageDiv = appendMessage('model', 'Thinking...');

    try {
        // Send request to the backend API
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ conversation })
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const data = await response.json();

        // Replace the "Thinking..." message with the actual AI response
        if (data && data.result) {
            botMessageDiv.textContent = data.result;
            // Save the model's response to the conversation history
            conversation.push({ role: 'model', text: data.result });
        } else {
            botMessageDiv.textContent = 'Sorry, no response received.';
        }
    } catch (error) {
        console.error('Error:', error);
        botMessageDiv.textContent = 'Failed to get response from server.';
    }
});
