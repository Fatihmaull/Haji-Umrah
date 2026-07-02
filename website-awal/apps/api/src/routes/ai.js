import express from 'express';
import logger from '../utils/logger.js';
import { sanitizeMessage } from '../utils/sanitize.js';
import { getLocalAnswer } from '../utils/aiAnswers.js';

const router = express.Router();

const SYSTEM_PROMPT = 'Anda adalah Bahana Assistant, customer service AI untuk Bahana Partnership. Jawab pertanyaan tentang paket umroh, proses pendaftaran, dokumen, dan komisi dengan ramah dan profesional.';

// Try ChatGPT API
async function tryChatGPT(message) {
  if (!process.env.OPENAI_API_KEY) {
    logger.warn('OpenAI API key not configured');
    return null;
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'gpt-3.5-turbo',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: message },
      ],
      temperature: 0.7,
      max_tokens: 500,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    logger.warn(`ChatGPT API error: ${response.status}`, error);
    return null;
  }

  const data = await response.json();
  const reply = data.choices?.[0]?.message?.content;

  if (!reply) {
    logger.warn('ChatGPT returned empty response');
    return null;
  }

  return reply;
}

// Try Google Gemini API
async function tryGemini(message) {
  if (!process.env.GEMINI_API_KEY) {
    logger.warn('Gemini API key not configured');
    return null;
  }

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              { text: `${SYSTEM_PROMPT}\n\nUser: ${message}` },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 500,
        },
      }),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    logger.warn(`Gemini API error: ${response.status}`, error);
    return null;
  }

  const data = await response.json();
  const reply = data.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!reply) {
    logger.warn('Gemini returned empty response');
    return null;
  }

  return reply;
}

// POST /ai/chat - Chat with AI assistant
router.post('/chat', async (req, res) => {
  const userId = req.user?.id;
  const { message } = req.body;

  // Validate input
  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized: userId required' });
  }

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  // Sanitize message
  let sanitized;
  try {
    sanitized = sanitizeMessage(message);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  logger.info(`Chat request from user ${userId}: ${sanitized.substring(0, 50)}...`);

  // Try ChatGPT first
  let reply = await tryChatGPT(sanitized);
  if (reply) {
    logger.info(`ChatGPT response for user ${userId}`);
    return res.json({ reply, source: 'chatgpt' });
  }

  // Fallback to Gemini
  reply = await tryGemini(sanitized);
  if (reply) {
    logger.info(`Gemini response for user ${userId}`);
    return res.json({ reply, source: 'gemini' });
  }

  // Fallback to local knowledge base
  reply = getLocalAnswer(sanitized);
  logger.info(`Local knowledge base response for user ${userId}`);
  res.json({ reply, source: 'local' });
});

export default router;