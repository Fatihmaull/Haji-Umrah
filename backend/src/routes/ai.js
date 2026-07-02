const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

const SYSTEM_PROMPT = 'Anda adalah Bahana Assistant, customer service AI untuk Bahana Partnership. Jawab pertanyaan tentang paket umroh, proses pendaftaran, dokumen, dan komisi dengan ramah dan profesional.';

// Local fallback answers database
const aiAnswers = {
  umroh: {
    keywords: ['umroh', 'paket', 'haji', 'ibadah'],
    answer: 'Bahana Partnership menawarkan berbagai paket umroh dengan harga terjangkau dan layanan terbaik. Paket kami mencakup penerbangan, akomodasi, dan pemandu wisata berpengalaman. Silakan hubungi kami untuk informasi paket terbaru dan promo spesial.',
  },
  pendaftaran: {
    keywords: ['daftar', 'pendaftaran', 'cara', 'proses'],
    answer: 'Proses pendaftaran umroh Bahana Partnership sangat mudah: 1) Hubungi kami melalui telepon atau WhatsApp, 2) Isi formulir pendaftaran, 3) Serahkan dokumen yang diperlukan, 4) Lakukan pembayaran sesuai jadwal, 5) Tunggu keberangkatan. Tim kami siap membantu Anda di setiap langkah.',
  },
  dokumen: {
    keywords: ['dokumen', 'paspor', 'visa', 'syarat'],
    answer: 'Dokumen yang diperlukan untuk umroh: 1) Paspor asli (berlaku minimal 6 bulan), 2) Fotokopi paspor, 3) Kartu identitas, 4) Foto 4x6 (4 lembar), 5) Surat keterangan dari kantor/sekolah, 6) Surat izin dari keluarga (jika diperlukan). Kami akan membantu proses visa Anda.',
  },
  komisi: {
    keywords: ['komisi', 'keuntungan', 'mitra', 'partner'],
    answer: 'Bergabunglah sebagai mitra Bahana Partnership dan dapatkan komisi menarik untuk setiap pendaftaran yang Anda bawa. Komisi berkisar dari 5-15% tergantung paket dan jumlah pendaftar. Hubungi tim marketing kami untuk informasi lebih detail tentang program kemitraan.',
  },
  default: {
    answer: 'Terima kasih atas pertanyaan Anda. Untuk informasi lebih detail tentang paket umroh, pendaftaran, dokumen, atau program kemitraan, silakan hubungi tim customer service kami melalui telepon atau WhatsApp. Kami siap membantu Anda 24/7.',
  },
};

function getLocalAnswer(message) {
  const lowerMessage = message.toLowerCase();
  for (const [key, data] of Object.entries(aiAnswers)) {
    if (key !== 'default' && data.keywords) {
      if (data.keywords.some(keyword => lowerMessage.includes(keyword))) {
        return data.answer;
      }
    }
  }
  return aiAnswers.default.answer;
}

function sanitizeMessage(message) {
  if (typeof message !== 'string') {
    throw new Error('Message must be a string');
  }
  const trimmed = message.trim();
  if (trimmed.length === 0) {
    throw new Error('Message cannot be empty');
  }
  if (trimmed.length > 2000) {
    throw new Error('Message is too long (max 2000 characters)');
  }
  return trimmed.replace(/[<>]/g, '').replace(/\0/g, '');
}

// Try ChatGPT
async function tryChatGPT(message) {
  if (!process.env.OPENAI_API_KEY) return null;
  try {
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
    if (!response.ok) return null;
    const data = await response.json();
    return data.choices?.[0]?.message?.content || null;
  } catch (err) {
    return null;
  }
}

// Try Gemini
async function tryGemini(message) {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nUser: ${message}` }] }],
          generationConfig: { temperature: 0.7, maxOutputTokens: 500 },
        }),
      }
    );
    if (!response.ok) return null;
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || null;
  } catch (err) {
    return null;
  }
}

// POST /api/ai/chat
router.post('/chat', authenticateToken, async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  let sanitized;
  try {
    sanitized = sanitizeMessage(message);
  } catch (err) {
    return res.status(400).json({ error: err.message });
  }

  // 1. Try ChatGPT
  let reply = await tryChatGPT(sanitized);
  if (reply) {
    return res.json({ reply, source: 'chatgpt' });
  }

  // 2. Try Gemini
  reply = await tryGemini(sanitized);
  if (reply) {
    return res.json({ reply, source: 'gemini' });
  }

  // 3. Fallback to Local Knowledge Base
  reply = getLocalAnswer(sanitized);
  res.json({ reply, source: 'local' });
});

module.exports = router;
