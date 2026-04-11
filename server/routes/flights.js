const express = require('express');
const axios = require('axios');
const router = express.Router();

require('dotenv').config();


router.get('/', async (req, res) => {
  const { from, to } = req.query;

  if (!from || !to) {
    return res.status(400).json({ error: 'Missing from or to parameters' });
  }

  const apiKey = process.env.RAPIDAPI_KEY;
  if (!apiKey) {
    console.warn('⚠️ No RAPIDAPI_KEY set. Returning sample flight data.');
    return res.json({ data: getSampleFlights(from, to) });
  }

  const options = {
    method: 'GET',
    url: `https://aerodatabox.p.rapidapi.com/flights/airports/iata/${from}`,
    params: {
      direction: 'Departure',          
      withLeg: 'true',
      withCancelled: 'false',
      withCodeshared: 'false',
      withCargo: 'false',
      withPrivate: 'false',
      withLocation: 'false',
      offsetMinutes: '0',
      durationMinutes: '720'         
    },
    headers: {
      'x-rapidapi-host': 'aerodatabox.p.rapidapi.com',
      'x-rapidapi-key': apiKey
    }
  };

  console.log('🔎 Requesting from AeroDataBox API:');
  console.log('URL:', options.url);
  console.log('Params:', options.params);

  try {
    const response = await axios.request(options);
    const departures = response.data.departures || [];

    const filteredFlights = departures.filter(flight =>
      flight.arrival?.airport?.iata === to
    );

    console.log(`✅ Found ${filteredFlights.length} flights from ${from} to ${to}`);

    res.json({ data: filteredFlights });
  } catch (err) {
    console.error('❌ API fetch error:', err.response?.data || err.message);
    return res.json({ data: getSampleFlights(from, to) });
  }
});

function getSampleFlights(from, to) {
  return [
    {
      airline: { name: 'Sample Air' },
      number: 'SA123',
      departure: {
        scheduledTimeLocal: '2026-05-01T09:00',
        airport: { iata: from }
      },
      arrival: {
        scheduledTimeLocal: '2026-05-01T12:00',
        airport: { iata: to }
      },
      status: 'Scheduled'
    },
    {
      airline: { name: 'Demo Flux' },
      number: 'DF456',
      departure: {
        scheduledTimeLocal: '2026-05-01T14:30',
        airport: { iata: from }
      },
      arrival: {
        scheduledTimeLocal: '2026-05-01T17:45',
        airport: { iata: to }
      },
      status: 'On Time'
    }
  ];
}

module.exports = router;
