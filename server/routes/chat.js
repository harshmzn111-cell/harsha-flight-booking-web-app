const express = require('express');
const axios = require('axios');
const router = express.Router();
require('dotenv').config();

function fallbackReply(message) {
  const lower = message.toLowerCase();
  if (lower.match(/\b(hi|hello|hey|good morning|good evening)\b/)) {
    return 'Hello! I can help you search flights, book tickets, check your dashboard, and explain how the app works.';
  }
  if (lower.match(/\b(book|ticket|reserve|reservation|purchase)\b/)) {
    return 'To book a flight, first search with your departure and destination cities. Then choose a flight and enter your name, passport number, and email on the booking page.';
  }
  if (lower.match(/\b(search|find|from|to|departure|destination|city|route)\b/)) {
    return 'Use the search form on the home page by entering a departure city, destination city, and date. Then click Search Flights to see available options.';
  }
  if (lower.match(/\b(price|cost|fare|ticket price|amount)\b/)) {
    return 'Flight prices depend on the airline and travel date. Search for flights first, then look at the results to see available fares.';
  }
  if (lower.match(/\b(dashboard|history|bookings|booking history)\b/)) {
    return 'Your dashboard shows your saved bookings. If nothing appears, make a booking first and then refresh the dashboard page.';
  }
  if (lower.match(/\b(login|register|signup|account|user)\b/)) {
    return 'Use the Login or Register pages to sign in. After logging in, you can access your dashboard and view saved bookings.';
  }
  if (lower.match(/\b(help|support|problem|issue|error|not working)\b/)) {
    return 'I can help with flight search, booking guidance, and dashboard questions. Ask something like "How do I search flights?" or "How do I book a ticket?"';
  }
  return 'I am here to help with flight search and booking. Ask me about searching flights, booking a ticket, or viewing the dashboard.';
}

router.post('/', async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const apiKey = process.env.OPENAI_API_KEY;

  if (!apiKey) {
    return res.json({ reply: fallbackReply(message), note: 'OPENAI_API_KEY not configured; answer is from fallback mode.' });
  }

  try {
    const response = await axios.post(
      'https://api.openai.com/v1/chat/completions',
      {
        model: 'gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are an AI assistant for a flight booking web app called harsha flights. Answer in a helpful and concise way.' },
          { role: 'user', content: message }
        ],
        max_tokens: 250,
        temperature: 0.7
      },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        }
      }
    );

    const reply = response.data.choices?.[0]?.message?.content?.trim() || fallbackReply(message);
    return res.json({ reply });
  } catch (error) {
    console.error('OpenAI chat error:', error.response?.data || error.message);
    return res.json({ reply: fallbackReply(message) });
  }
});

module.exports = router;
