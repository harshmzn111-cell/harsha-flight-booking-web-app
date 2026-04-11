// server.js
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const axios = require('axios');
const { MongoMemoryServer } = require('mongodb-memory-server');
require('dotenv').config();  // ✅ Load environment variables

const app = express();       // ✅ Initialize app FIRST

// Middlewares
app.use(cors());
app.use(express.json());

// Routers
const authRoutes = require('./routes/auth');
const flightsRouter = require('./routes/flights');
const bookingsRouter = require('./routes/bookings');
const chatRouter = require('./routes/chat');

// Route Handlers (AFTER app is initialized)
app.use('/api/auth', authRoutes);
app.use('/api/flights', flightsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/chat', chatRouter);

app.post('/api/chat', async (req, res) => {
  const { message } = req.body;
  if (!message || typeof message !== 'string') {
    return res.status(400).json({ error: 'Message is required' });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const fallbackReply = (text) => {
    const lower = text.toLowerCase();
    if (lower.includes('book') || lower.includes('ticket') || lower.includes('flight')) {
      return 'To book a flight, search using departure and destination cities, then choose a flight and fill in your personal details on the booking page.';
    }
    if (lower.includes('price') || lower.includes('cost') || lower.includes('fare')) {
      return 'Price details depend on the airline and travel date. Use the search feature to view available flights and click Book Now for booking details.';
    }
    if (lower.includes('dashboard') || lower.includes('booking history')) {
      return 'Your dashboard shows all your saved bookings. If you have not booked yet, search and book a flight first to see it appear there.';
    }
    if (lower.includes('help') || lower.includes('support') || lower.includes('problem')) {
      return 'I can help with flight search, booking guidance, and dashboard questions. Ask me something like: "How do I search flights?"';
    }
    return 'I am here to help with flight search and booking. Ask me about searching for flights, booking a ticket, or viewing your dashboard.';
  };

  if (!apiKey) {
    return res.json({ reply: fallbackReply(message) });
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

async function getMongoUri() {
  const placeholder = 'mongodb://localhost:27017/yourdbname';
  if (process.env.MONGO_URI && process.env.MONGO_URI !== placeholder) {
    return process.env.MONGO_URI;
  }

  console.log('No valid MONGO_URI detected; starting in-memory MongoDB fallback.');
  const mongoServer = await MongoMemoryServer.create();
  return mongoServer.getUri();
}

(async () => {
  try {
    const mongoUri = await getMongoUri();
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    console.log('MongoDB Connected');
    app.listen(5000, () => console.log('Server running on port 5000'));
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
})();
