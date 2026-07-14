const express = require('express');
const router = express.Router();
const db = require('../db');
const crypto = require('crypto');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');

// POST /api/analytics/visit
// Tracking kunjungan halaman publik. Tetap terbuka (visitor belum login),
// tetapi IP diambil dari koneksi nyata — TIDAK percaya `ip` dari body (anti-poisoning).
router.post('/visit', (req, res) => {
  const { halaman, kota, negara } = req.body;

  const ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'Unknown IP';

  const id = crypto.randomUUID();
  
  const query = `
    INSERT INTO nwh_site_visits (id, ip_address, kota, negara, halaman)
    VALUES (?, ?, ?, ?, ?)
  `;
  
  db.run(query, [id, ipAddress, kota || 'Unknown', negara || 'Unknown', halaman || '/'], function(err) {
    if (err) {
      console.error('Error logging visit:', err);
      return res.status(500).json({ message: 'Gagal mencatat kunjungan', error: err.message });
    }
    res.status(200).json({ message: 'Visit logged successfully', id });
  });
});

// GET /api/analytics/visit
// Diambil oleh Admin di dashboard Kunjungan Site (data pengunjung = sensitif → admin-tier saja)
router.get('/visit', authenticateToken, authorizeRoles(['super_admin', 'admin', 'operasional', 'finance']), (req, res) => {
  const query = `
    SELECT * FROM nwh_site_visits
    ORDER BY waktu DESC
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching visits:', err);
      return res.status(500).json({ message: 'Gagal mengambil kunjungan', error: err.message });
    }
    res.status(200).json(rows);
  });
});

module.exports = router;
