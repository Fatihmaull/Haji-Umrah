const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// POST /api/collections/users/auth-with-password
router.post('/users/auth-with-password', (req, res) => {
  const { identity, password } = req.body;

  if (!identity || !password) {
    return res.status(400).json({ message: 'Email dan password harus diisi' });
  }

  db.get(
    'SELECT id, email, password_hash, full_name, role FROM users WHERE email = ?',
    [identity],
    (err, user) => {
      if (err) {
        return res.status(500).json({ message: err.message });
      }

      if (!user) {
        return res.status(401).json({ message: 'Email atau password salah' });
      }

      const bcrypt = require('bcryptjs');
      if (!bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ message: 'Email atau password salah' });
      }

      const jwt = require('jsonwebtoken');
      const token = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '7d' }
      );

      res.json({
        record: {
          id: user.id,
          email: user.email,
          created: new Date().toISOString(),
          updated: new Date().toISOString(),
          collectionId: 'users',
          collectionName: 'users',
          nama: user.full_name,
          role: user.role
        },
        token: token
      });
    }
  );
});

// POST /api/collections/users/auth-refresh
router.post('/users/auth-refresh', authenticateToken, (req, res) => {
  const jwt = require('jsonwebtoken');
  const { userId } = req.user;

  db.get(
    'SELECT id, email, password_hash, full_name, role FROM users WHERE id = ?',
    [userId],
    (err, user) => {
      if (err || !user) {
        return res.status(401).json({ message: 'User tidak ditemukan' });
      }

      const newToken = jwt.sign(
        { userId: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: '7d' }
      );

      res.json({
        record: {
          id: user.id,
          email: user.email,
          created: new Date().toISOString(),
          updated: new Date().toISOString(),
          collectionId: 'users',
          collectionName: 'users',
          nama: user.full_name,
          role: user.role
        },
        token: newToken
      });
    }
  );
});

// Generic GET /api/collections/:col/records - list dengan filter/sort/page
router.get('/:col/records', authenticateToken, (req, res) => {
  const { col } = req.params;
  const { page = 1, perPage = 50, sort = '-created', filter } = req.query;

  // Whitelist koleksi yang allowed
  const allowedCollections = [
    'users', 'nwh_agents', 'nwh_jamaah', 'nwh_paket',
    'nwh_pembayaran', 'nwh_invoice', 'nwh_komisi',
    'nwh_pengeluaran', 'nwh_penjualan', 'prospek_akad',
    'kunjungan_site', 'refund_requests', 'nwh_referrals',
    'nwh_dokumen', 'nwh_messages', 'nwh_audit_log',
    'nwh_jamaah_kesehatan', 'nwh_jamaah_dokumen',
    'perjalanan', 'milestone_perjalanan', 'nwh_paket'
  ];

  if (!allowedCollections.includes(col)) {
    return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });
  }

  let query = `SELECT * FROM ${col}`;
  let params = [];

  // TODO: parse filter parameter (PocketBase format)
  // For now, simple implementation

  // Parse sort (e.g., "-created" = DESC, "created" = ASC)
  let orderClause = '';
  if (sort) {
    let sortField = sort.startsWith('-') ? sort.slice(1) : sort;
    const sortDir = sort.startsWith('-') ? 'DESC' : 'ASC';
    // Map PocketBase field names to SQLite column names
    const fieldMap = {
      'created': 'created_at',
      'updated': 'updated_at'
    };
    sortField = fieldMap[sortField] || sortField;
    orderClause = ` ORDER BY ${sortField} ${sortDir}`;
  }

  const offset = (parseInt(page) - 1) * parseInt(perPage);
  const limit = parseInt(perPage);

  query += orderClause + ` LIMIT ${limit} OFFSET ${offset}`;

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    // Get total count
    let countQuery = `SELECT COUNT(*) as total FROM ${col}`;
    db.get(countQuery, (countErr, countRow) => {
      if (countErr) {
        return res.status(500).json({ message: countErr.message });
      }

      const items = rows.map(row => ({
        ...row,
        collectionId: col,
        collectionName: col,
        created: row.created_at || new Date().toISOString(),
        updated: row.updated_at || new Date().toISOString()
      }));

      res.json({
        page: parseInt(page),
        perPage: parseInt(perPage),
        totalItems: countRow.total,
        totalPages: Math.ceil(countRow.total / parseInt(perPage)),
        items: items
      });
    });
  });
});

// Generic GET /api/collections/:col/records/:id
router.get('/:col/records/:id', authenticateToken, (req, res) => {
  const { col, id } = req.params;

  const allowedCollections = [
    'users', 'nwh_agents', 'nwh_jamaah', 'nwh_paket',
    'nwh_pembayaran', 'nwh_invoice', 'nwh_komisi',
    'nwh_pengeluaran', 'nwh_penjualan', 'prospek_akad',
    'kunjungan_site', 'refund_requests', 'nwh_referrals',
    'nwh_dokumen', 'nwh_messages', 'nwh_audit_log',
    'nwh_jamaah_kesehatan', 'nwh_jamaah_dokumen',
    'perjalanan', 'milestone_perjalanan'
  ];

  if (!allowedCollections.includes(col)) {
    return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });
  }

  db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (!row) {
      return res.status(404).json({ message: 'Record tidak ditemukan' });
    }

    res.json({
      ...row,
      collectionId: col,
      collectionName: col,
      created: row.created_at || new Date().toISOString(),
      updated: row.updated_at || new Date().toISOString()
    });
  });
});

// Generic POST /api/collections/:col/records
router.post('/:col/records', authenticateToken, (req, res) => {
  const { col } = req.params;
  const data = req.body;

  const allowedCollections = [
    'nwh_agents', 'nwh_jamaah', 'nwh_pembayaran', 'nwh_invoice',
    'nwh_komisi', 'nwh_pengeluaran', 'nwh_penjualan', 'prospek_akad',
    'kunjungan_site', 'refund_requests', 'nwh_referrals',
    'nwh_dokumen', 'nwh_messages', 'nwh_jamaah_kesehatan',
    'nwh_jamaah_dokumen', 'perjalanan', 'milestone_perjalanan'
  ];

  if (!allowedCollections.includes(col)) {
    return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });
  }

  const crypto = require('crypto');
  const id = crypto.randomUUID();
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const fields = Object.keys(data).filter(k => k !== 'id');
  const placeholders = fields.map(() => '?').join(', ');
  const values = fields.map(f => data[f]);

  const query = `INSERT INTO ${col} (id, ${fields.join(', ')}, created_at, updated_at)
                 VALUES (?, ${placeholders}, ?, ?)`;

  db.run(query, [id, ...values, now, now], function(err) {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    res.status(201).json({
      id: id,
      ...data,
      collectionId: col,
      collectionName: col,
      created: now,
      updated: now
    });
  });
});

// Generic PATCH /api/collections/:col/records/:id
router.patch('/:col/records/:id', authenticateToken, (req, res) => {
  const { col, id } = req.params;
  const updates = req.body;

  const allowedCollections = [
    'nwh_agents', 'nwh_jamaah', 'nwh_pembayaran', 'nwh_invoice',
    'nwh_komisi', 'nwh_pengeluaran', 'nwh_penjualan', 'prospek_akad',
    'kunjungan_site', 'refund_requests', 'nwh_referrals',
    'nwh_dokumen', 'nwh_messages', 'nwh_jamaah_kesehatan',
    'nwh_jamaah_dokumen', 'perjalanan', 'milestone_perjalanan'
  ];

  if (!allowedCollections.includes(col)) {
    return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });
  }

  const fields = Object.keys(updates);
  const setClause = fields.map(f => `${f} = ?`).join(', ');
  const values = fields.map(f => updates[f]);
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  const query = `UPDATE ${col} SET ${setClause}, updated_at = ? WHERE id = ?`;

  db.run(query, [...values, now, id], function(err) {
    if (err) {
      return res.status(400).json({ message: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: 'Record tidak ditemukan' });
    }

    db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (getErr, row) => {
      if (getErr) {
        return res.status(500).json({ message: getErr.message });
      }

      res.json({
        ...row,
        collectionId: col,
        collectionName: col,
        created: row.created_at || new Date().toISOString(),
        updated: row.updated_at || new Date().toISOString()
      });
    });
  });
});

// Generic DELETE /api/collections/:col/records/:id
router.delete('/:col/records/:id', authenticateToken, (req, res) => {
  const { col, id } = req.params;

  const allowedCollections = [
    'nwh_agents', 'nwh_jamaah', 'nwh_pembayaran', 'nwh_invoice',
    'nwh_komisi', 'nwh_pengeluaran', 'nwh_penjualan', 'prospek_akad',
    'kunjungan_site', 'refund_requests', 'nwh_referrals',
    'nwh_dokumen', 'nwh_messages', 'nwh_jamaah_kesehatan',
    'nwh_jamaah_dokumen', 'perjalanan', 'milestone_perjalanan'
  ];

  if (!allowedCollections.includes(col)) {
    return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });
  }

  db.run(`DELETE FROM ${col} WHERE id = ?`, [id], function(err) {
    if (err) {
      return res.status(500).json({ message: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ message: 'Record tidak ditemukan' });
    }

    res.json({ id: id });
  });
});

module.exports = router;
