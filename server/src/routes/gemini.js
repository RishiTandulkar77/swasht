// src/routes/gemini.js
const express = require('express');
const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({ explanation: 'Gemini API key not configured. Showing schemes without AI explanation.' });
    }

    const { name, age, category, schemes = [] } = req.body;
    const schemeNames = schemes.slice(0, 5).map(s => s.scheme_name || s.title || 'Unnamed').join(', ');

    const prompt = `You are a helpful Indian government scheme advisor. 
A citizen named ${name}, aged ${age}, is interested in the "${category}" category.
They are eligible for the following schemes: ${schemeNames || 'general schemes'}.
In 3-4 simple sentences, explain which of these schemes would benefit them most and why.
Be encouraging and use simple language.`;

    const geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }]
        })
      }
    );

    if (!geminiResponse.ok) {
      const errText = await geminiResponse.text();
      console.error('Gemini error:', errText);
      return res.json({ explanation: 'Could not generate AI explanation at this time.' });
    }

    const result = await geminiResponse.json();
    const explanation = result?.candidates?.[0]?.content?.parts?.[0]?.text || 'No explanation generated.';
    res.json({ explanation });
  } catch (err) {
    console.error('Gemini route error:', err);
    res.json({ explanation: 'AI explanation unavailable.' });
  }
});

module.exports = router;
