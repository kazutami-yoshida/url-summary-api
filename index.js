require('dotenv').config();
const express = require('express');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));
const { Readability } = require('@mozilla/readability');
const { JSDOM } = require('jsdom');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static('public'));
// URL summary endpoint
app.get('/summary', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: 'URL parameter is required' });
    }

    // Fetch the webpage content
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch URL: ${response.statusText}`);
    }
    const html = await response.text();

    // Extract main content using Readability
    const dom = new JSDOM(html);
    const article = new Readability(dom.window.document).parse();
    const content = article.textContent; // Use textContent for plain text

    // Prepare prompt for Gemini
    const prompt = `以下のWebページの内容を日本語で1行で要約してください:\n${content}`;

    // Call Gemini API
    const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${process.env.GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }]
      })
    });

    if (!geminiResponse.ok) {
      const errorData = await geminiResponse.json();
      throw new Error(`Gemini API error: ${geminiResponse.statusText} - ${JSON.stringify(errorData)}`);
    }

    const geminiData = await geminiResponse.json();
    const summary = geminiData.candidates[0].content.parts[0].text;

    res.json({
      summary: summary
    });

  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:3000`);
});