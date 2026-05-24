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

async function getMongoUri() {
  const placeholder = 'mongodb://localhost:27017/yourdbname';
  if (!process.env.MONGO_URI || process.env.MONGO_URI === placeholder) {
    console.log('No valid MONGO_URI detected; starting in-memory MongoDB fallback.');
    const mongoServer = await MongoMemoryServer.create();
    return mongoServer.getUri();
  }

  return process.env.MONGO_URI;
}

(async () => {
  let mongoUri = await getMongoUri();

  try {
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected');
    app.listen(5000, () => console.log('Server running on port 5000'));
  } catch (err) {
    console.error('MongoDB connection error:', err);

    if (mongoUri !== process.env.MONGO_URI) {
      return;
    }

    console.log('Falling back to in-memory MongoDB because the configured MONGO_URI failed.');

    try {
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('MongoDB Connected to in-memory fallback');
      app.listen(5000, () => console.log('Server running on port 5000'));
    } catch (fallbackErr) {
      console.error('In-memory MongoDB fallback error:', fallbackErr);
    }
  }
})();
