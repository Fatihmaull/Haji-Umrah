require('dotenv').config();

// ── Fail-fast: pastikan secret wajib sudah di-set sebelum server berjalan ──
// Tanpa ini, fallback hardcoded lama membuat JWT & enkripsi NIK bisa dipalsukan.
(() => {
  const missing = [];
  if (!process.env.JWT_SECRET) missing.push('JWT_SECRET');
  if (!process.env.ENCRYPTION_KEY) missing.push('ENCRYPTION_KEY');
  if (missing.length > 0) {
    console.error('====================================================');
    console.error('  GAGAL START: variabel environment wajib belum di-set:');
    missing.forEach((k) => console.error(`   - ${k}`));
    console.error('  Set di file .env (dev) atau dashboard hosting (prod).');
    console.error('====================================================');
    process.exit(1);
  }
  if (process.env.ENCRYPTION_KEY && process.env.ENCRYPTION_KEY.length < 16) {
    console.error('GAGAL START: ENCRYPTION_KEY minimal 16 karakter (disarankan 32).');
    process.exit(1);
  }
})();

const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db'); // Trigger inisialisasi SQLite & schema.sql

const authRoutes = require('./routes/auth');
const agentRoutes = require('./routes/agents');
const jamaahRoutes = require('./routes/jamaah');
const commissionRoutes = require('./routes/commissions');
const collectionsRoutes = require('./routes/collections');
const aiRoutes = require('./routes/ai');
const pencairanRoutes = require('./routes/pencairan');
const notificationsRoutes = require('./routes/notifications');
const invoicesRoutes = require('./routes/invoices');
const rewardsRoutes = require('./routes/rewards');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS dengan fleksibilitas untuk localhost, domain Vercel, dan FRONTEND_URL
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'http://localhost:3000'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (same-origin, mobile apps, curl, etc.)
    if (!origin) return callback(null, true);

    // Allow any request from the same deployed domain, localhost, vercel, railway
    const isAllowed = allowedOrigins.includes('*') ||
      allowedOrigins.includes(origin) ||
      origin.startsWith('http://localhost:') ||
      origin.endsWith('.vercel.app') ||
      origin.includes('vercel.app') ||
      origin.endsWith('.railway.app') ||
      origin.includes('railway.app') ||
      origin.includes('bahanapartnership.com');

    if (isAllowed) {
      callback(null, true);
    } else {
      callback(new Error('Dicegah oleh kebijakan CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Parser body JSON
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/jamaah', jamaahRoutes);
app.use('/api/commissions', commissionRoutes);

// PocketBase-compatible collections API
app.use('/api/collections', collectionsRoutes);

// AI Chat Assistant API
app.use('/api/ai', aiRoutes);

// Pencairan API
app.use('/api/pencairan', pencairanRoutes);

// Notifications API
app.use('/api/notifications', notificationsRoutes);

// Refund Engine API
const refundRoutes = require('./routes/refund');
app.use('/api/refund', refundRoutes);

// Invoices API
app.use('/api/invoices', invoicesRoutes);

// Rewards API
app.use('/api/rewards', rewardsRoutes);

// Analytics API
app.use('/api/analytics', analyticsRoutes);
// Serve static files from React build folder in production
// Explicitly set CORS headers for static assets so crossorigin script tags work
app.use((req, res, next) => {
  // Allow all origins for static asset requests
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  next();
});
const uploadsDir = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(__dirname, '../uploads');
app.use('/uploads', express.static(uploadsDir));
app.use(express.static(path.join(__dirname, '../../frontend/dist')));

// /favicon.ico: banyak crawler (termasuk Google) & browser lama mengakses path
// ini langsung. Tanpa penanganan eksplisit, SPA fallback di bawah mengembalikan
// index.html (HTML, bukan gambar) sehingga favicon tidak terbaca. Arahkan ke
// logo PNG yang sebenarnya.
app.get('/favicon.ico', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/dist/favicon.png'));
});

// Route fallback to React app (Single Page Application routing)
// IMPORTANT: must NOT intercept /assets/ or static files will serve index.html
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/assets/') || req.path.startsWith('/uploads/')) {
    return next();
  }
  // Jangan kembalikan index.html untuk request file statis yang tidak ditemukan
  // (mis. /sesuatu.png, /robots.txt jika file belum ada) -- kembalikan 404 agar
  // crawler & tooling tidak menerima HTML dengan content-type keliru.
  if (path.extname(req.path)) {
    return res.status(404).send('Not found');
  }
  res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
});

// Middleware Global Error Handler
app.use((err, req, res, next) => {
  console.error('[SERVER ERROR]:', err.stack);
  res.status(500).json({ message: 'Terjadi kesalahan internal pada server', error: err.message });
});

app.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`   SERVER SYSTEM MANAJEMEN HAJI & UMRAH AKTIF        `);
  console.log(`   Berjalan di port: http://localhost:${PORT}        `);
  console.log(`====================================================`);
});

// Penanganan graceful shutdown database
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Gagal menutup koneksi database SQLite:', err.message);
    } else {
      console.log('Koneksi database SQLite ditutup dengan aman.');
    }
    process.exit(0);
  });
});
