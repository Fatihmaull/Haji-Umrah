require('dotenv').config();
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
      origin.includes('railway.app');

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

// Diagnostic route
app.get('/api/diag-db', (req, res) => {
  const db = require('../db');
  db.all("PRAGMA table_info(nwh_jamaah)", (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ columns: rows });
  });
});

// Seed Database Route
app.get('/api/seed', (req, res) => {
  const { exec } = require('child_process');
  exec('node seed-demo.js', { cwd: path.join(__dirname, '../../backend') }, (error, stdout, stderr) => {
    if (error) {
      return res.status(500).json({ error: error.message, stderr });
    }
    // Refresh column cache immediately after seeding!
    const db = require('../db');
    db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
      if (!err && rows) {
        rows.forEach(r => {
          // Clear cached columns by calling PRAGMA again
          db.all(`PRAGMA table_info(${r.name})`, (e, c) => {
            if (!e && c) {
              const collectionsRouter = require('./collections');
              // The cache is local to collections.js, so we might not be able to clear it directly.
              // We'll rely on the server restart or just warn.
            }
          });
        });
      }
    });
    res.json({ message: 'Seed successful', stdout });
  });
});

// Temporary Diagnostic API
app.get('/api/diag-files', (req, res) => {
  const fs = require('fs');
  try {
    const rootFiles = fs.readdirSync(path.join(__dirname, '../../'));
    let frontendFiles = [];
    try {
      frontendFiles = fs.readdirSync(path.join(__dirname, '../../frontend'));
    } catch (e) {
      frontendFiles = [e.message];
    }
    let distFiles = [];
    try {
      distFiles = fs.readdirSync(path.join(__dirname, '../../frontend/dist'));
    } catch (e) {
      distFiles = [e.message];
    }
    res.json({
      __dirname,
      cwd: process.cwd(),
      rootFiles,
      frontendFiles,
      distFiles
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve static files from React build folder in production
app.use(express.static(path.join(__dirname, '../../frontend/dist')));

// Route fallback to React app (Single Page Application routing)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) {
    return next();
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
