require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./db'); // Trigger inisialisasi SQLite & schema.sql

const authRoutes = require('./routes/auth');
const agentRoutes = require('./routes/agents');
const jamaahRoutes = require('./routes/jamaah');
const commissionRoutes = require('./routes/commissions');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS untuk komunikasi lintas port (diperketat ke url frontend tertentu dalam produksi)
const allowedOrigin = process.env.FRONTEND_URL || '*';
app.use(cors({
  origin: allowedOrigin,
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

// Endpoint Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', database: 'connected', timestamp: new Date() });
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
