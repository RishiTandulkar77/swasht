// src/routes/maps.js
const express = require('express');
const router = express.Router();

// GET /api/maps?address=...
router.get('/', async (req, res) => {
  try {
    const { address } = req.query;
    if (!address) {
      return res.status(400).json({ error: 'address query parameter is required' });
    }
    const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}`;
    const response = await fetch(url, { headers: { 'User-Agent': 'mern-schemes-app' } });
    if (!response.ok) {
      return res.status(502).json({ error: 'Failed to geocode address' });
    }
    const data = await response.json();
    const location = data[0] || null; // return first match
    res.json({ location });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
