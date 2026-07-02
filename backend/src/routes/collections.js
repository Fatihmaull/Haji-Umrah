const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// ------------------------------------------------------------------
// Helpers: table & column introspection (cached)
// ------------------------------------------------------------------

// Tabel non-prefixed yang boleh diakses selain semua tabel `nwh_*`
const EXTRA_ALLOWED = new Set([
  'users', 'prospek_akad', 'kunjungan_site', 'refund_requests',
  'perjalanan', 'milestone_perjalanan', 'foto_jamaah', 'komunikasi',
  'kesehatan', 'unit_types', 'clusters', 'contacts', 'simulasi_angsuran',
  'jamaah_documents', 'fee_transactions', 'agent_monthly_report'
]);

let tableSetCache = null;
const columnCache = {};

function loadTableSet(cb) {
  if (tableSetCache) return cb(tableSetCache);
  db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
    if (err) return cb(new Set());
    tableSetCache = new Set(rows.map(r => r.name));
    cb(tableSetCache);
  });
}

function isAllowed(col, cb) {
  loadTableSet((set) => {
    const allowed = set.has(col) && (col.startsWith('nwh_') || EXTRA_ALLOWED.has(col));
    cb(allowed);
  });
}

function getColumns(col, cb) {
  if (columnCache[col]) return cb(columnCache[col]);
  db.all(`PRAGMA table_info(${col})`, (err, rows) => {
    if (err || !rows) return cb([]);
    const cols = rows.map(r => r.name);
    columnCache[col] = cols;
    cb(cols);
  });
}

// Bentuk record ala PocketBase
function toRecord(row, col) {
  if (!row) return row;
  return {
    ...row,
    collectionId: col,
    collectionName: col,
    created: row.created_at || row.created || new Date().toISOString(),
    updated: row.updated_at || row.updated || new Date().toISOString()
  };
}

// ------------------------------------------------------------------
// AUTH
// ------------------------------------------------------------------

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
      if (err) return res.status(500).json({ message: err.message });
      if (!user) return res.status(401).json({ message: 'Email atau password salah' });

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
        token
      });
    }
  );
});

// POST /api/collections/users/auth-refresh
router.post('/users/auth-refresh', authenticateToken, (req, res) => {
  const jwt = require('jsonwebtoken');
  const { userId } = req.user;

  db.get(
    'SELECT id, email, full_name, role FROM users WHERE id = ?',
    [userId],
    (err, user) => {
      if (err || !user) return res.status(401).json({ message: 'User tidak ditemukan' });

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

// ------------------------------------------------------------------
// CRUD generik (PocketBase-compatible)
// ------------------------------------------------------------------

// GET list
router.get('/:col/records', authenticateToken, (req, res) => {
  const { col } = req.params;
  const { page = 1, perPage = 50, sort } = req.query;

  isAllowed(col, (ok) => {
    if (!ok) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

    getColumns(col, (cols) => {
      // Sort: dukung "-field"/"field", map created/updated, abaikan kolom yang tak ada
      let orderClause = '';
      if (sort) {
        const raw = sort.split(',')[0].trim(); // ambil field pertama saja
        let field = raw.startsWith('-') ? raw.slice(1) : raw;
        const dir = raw.startsWith('-') ? 'DESC' : 'ASC';
        const map = { created: 'created_at', updated: 'updated_at' };
        field = map[field] || field;
        if (cols.includes(field)) {
          orderClause = ` ORDER BY ${field} ${dir}`;
        } else if (cols.includes('created_at')) {
          orderClause = ` ORDER BY created_at DESC`;
        }
      } else if (cols.includes('created_at')) {
        orderClause = ` ORDER BY created_at DESC`;
      }

      const per = Math.max(1, parseInt(perPage) || 50);
      const pageNum = Math.max(1, parseInt(page) || 1);
      const offset = (pageNum - 1) * per;

      const query = `SELECT * FROM ${col}${orderClause} LIMIT ${per} OFFSET ${offset}`;
      db.all(query, [], (err, rows) => {
        if (err) return res.status(500).json({ message: err.message });

        db.get(`SELECT COUNT(*) as total FROM ${col}`, (cErr, cRow) => {
          const total = cRow ? cRow.total : rows.length;
          res.json({
            page: pageNum,
            perPage: per,
            totalItems: total,
            totalPages: Math.ceil(total / per),
            items: rows.map(r => toRecord(r, col))
          });
        });
      });
    });
  });
});

// GET single
router.get('/:col/records/:id', authenticateToken, (req, res) => {
  const { col, id } = req.params;
  isAllowed(col, (ok) => {
    if (!ok) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });
    db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (err, row) => {
      if (err) return res.status(500).json({ message: err.message });
      if (!row) return res.status(404).json({ message: 'Record tidak ditemukan' });
      res.json(toRecord(row, col));
    });
  });
});

// POST create
router.post('/:col/records', authenticateToken, (req, res) => {
  const { col } = req.params;
  const data = req.body || {};

  isAllowed(col, (ok) => {
    if (!ok) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

    getColumns(col, (cols) => {
      const crypto = require('crypto');
      const id = data.id || crypto.randomUUID();
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

      // Hanya ambil field yang benar-benar ada kolomnya (buang field asing spt expand)
      const fields = Object.keys(data).filter(k => k !== 'id' && cols.includes(k));
      const insertCols = ['id', ...fields];
      const values = [id, ...fields.map(f => data[f])];
      if (cols.includes('created_at')) { insertCols.push('created_at'); values.push(now); }
      if (cols.includes('updated_at')) { insertCols.push('updated_at'); values.push(now); }

      const placeholders = insertCols.map(() => '?').join(', ');
      const query = `INSERT INTO ${col} (${insertCols.join(', ')}) VALUES (${placeholders})`;

      db.run(query, values, function (err) {
        if (err) return res.status(400).json({ message: err.message });
        db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (gErr, row) => {
          if (gErr || !row) return res.status(201).json(toRecord({ id, ...data }, col));
          res.status(201).json(toRecord(row, col));
        });
      });
    });
  });
});

// PATCH update
router.patch('/:col/records/:id', authenticateToken, (req, res) => {
  const { col, id } = req.params;
  const updates = req.body || {};

  isAllowed(col, (ok) => {
    if (!ok) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

    getColumns(col, (cols) => {
      const fields = Object.keys(updates).filter(k => k !== 'id' && cols.includes(k));
      if (fields.length === 0) {
        return db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (e, row) =>
          row ? res.json(toRecord(row, col)) : res.status(404).json({ message: 'Record tidak ditemukan' })
        );
      }

      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const setParts = fields.map(f => `${f} = ?`);
      const values = fields.map(f => updates[f]);
      if (cols.includes('updated_at')) { setParts.push('updated_at = ?'); values.push(now); }
      values.push(id);

      const query = `UPDATE ${col} SET ${setParts.join(', ')} WHERE id = ?`;
      db.run(query, values, function (err) {
        if (err) return res.status(400).json({ message: err.message });
        if (this.changes === 0) return res.status(404).json({ message: 'Record tidak ditemukan' });
        db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (gErr, row) => {
          res.json(toRecord(row, col));
        });
      });
    });
  });
});

// DELETE
router.delete('/:col/records/:id', authenticateToken, (req, res) => {
  const { col, id } = req.params;
  isAllowed(col, (ok) => {
    if (!ok) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });
    db.run(`DELETE FROM ${col} WHERE id = ?`, [id], function (err) {
      if (err) return res.status(500).json({ message: err.message });
      if (this.changes === 0) return res.status(404).json({ message: 'Record tidak ditemukan' });
      res.json({ id });
    });
  });
});

module.exports = router;
