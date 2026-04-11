import { useState } from 'react';
import axios from 'axios';
import './ChatBot.css';

const backendURL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';

const ChatBot = () => {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hello! I am your harsha flights AI assistant. Ask me about searching flights, booking steps, or dashboard help.'
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMessage = { role: 'user', text: trimmed };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post(`${backendURL}/api/chat`, { message: trimmed });
      const botReply = response.data.reply || 'Sorry, I could not answer that right now.';
      setMessages((prev) => [...prev, { role: 'bot', text: botReply }]);
      if (response.data.note) {
        setMessages((prev) => [...prev, { role: 'bot', text: response.data.note }]);
      }
    } catch (error) {
      console.error('Chat error:', error.message);
      setMessages((prev) => [...prev, { role: 'bot', text: 'Sorry, the chat service is unavailable. Please try again later.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="chat-page">
      <div className="chat-container">
        <h2>harsha flights AI Chat</h2>
        <div className="chat-window">
          {messages.map((message, index) => (
            <div key={index} className={`chat-message ${message.role}`}>
              <div className="message-role">{message.role === 'bot' ? 'Assistant' : 'You'}</div>
              <div className="message-text">{message.text}</div>
            </div>
          ))}
        </div>
        <form className="chat-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Ask me about flights, booking, or support..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={loading || !input.trim()}>
            {loading ? 'Thinking...' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatBot;
