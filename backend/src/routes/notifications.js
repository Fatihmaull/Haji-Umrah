const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const crypto = require('crypto');

// Middleware to restrict access to admin/finance
const requireAdmin = (req, res, next) => {
  if (!['admin', 'super_admin', 'finance'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Akses ditolak. Memerlukan wewenang Admin/Finance.' });
  }
  next();
};

// ── Notifikasi In-App (nwh_notifications) ──────────────────────────────
// Data ditulis oleh sistem (mis. jamaah baru mendaftar → notif role 'operasional').
// Sebelumnya tidak ada endpoint baca sehingga notif tak pernah sampai ke user.

// Bangun klausa "notifikasi milik user ini": langsung ke user_id, atau broadcast ke role.
function notifScope(user) {
  const adminTier = ['super_admin', 'admin'].includes(user.role);
  // Admin & super_admin melihat broadcast seluruh staf; role lain hanya role-nya sendiri.
  const roles = adminTier ? ['operasional', 'finance', 'admin', 'super_admin'] : [user.role];
  const placeholders = roles.map(() => '?').join(',');
  return {
    sql: `(user_id = ? OR (user_id IS NULL AND role IN (${placeholders})))`,
    params: [user.id, ...roles],
  };
}

// GET /api/notifications — daftar notifikasi in-app untuk user yang login
router.get('/', authenticateToken, (req, res) => {
  const scope = notifScope(req.user);
  db.all(
    `SELECT * FROM nwh_notifications WHERE ${scope.sql} ORDER BY created_at DESC LIMIT 50`,
    scope.params,
    (err, rows) => {
      if (err) return res.status(500).json({ message: err.message });
      const items = rows || [];
      const unread = items.filter((n) => !n.is_read).length;
      res.json({ items, unread });
    }
  );
});

// PATCH /api/notifications/:id/read — tandai satu notifikasi terbaca
router.patch('/:id/read', authenticateToken, (req, res) => {
  const scope = notifScope(req.user);
  db.run(
    `UPDATE nwh_notifications SET is_read = 1 WHERE id = ? AND ${scope.sql}`,
    [req.params.id, ...scope.params],
    function (err) {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// PATCH /api/notifications/read-all — tandai semua notifikasi user terbaca
router.patch('/read-all', authenticateToken, (req, res) => {
  const scope = notifScope(req.user);
  db.run(
    `UPDATE nwh_notifications SET is_read = 1 WHERE ${scope.sql}`,
    scope.params,
    function (err) {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ updated: this.changes });
    }
  );
});

// GET /api/notifications/config
router.get('/config', authenticateToken, requireAdmin, (req, res) => {
  db.all('SELECT * FROM nwh_email_config ORDER BY created_at DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    
    // Parse notifications JSON array
    const formatted = rows.map(r => {
      try {
        r.notifications = JSON.parse(r.notifications || '[]');
      } catch (e) {
        r.notifications = [];
      }
      return r;
    });
    
    res.json(formatted);
  });
});

// POST /api/notifications/config
router.post('/config', authenticateToken, requireAdmin, (req, res) => {
  const { email_address, label, notifications, active } = req.body;
  if (!email_address) {
    return res.status(400).json({ message: 'Alamat email wajib diisi' });
  }

  const id = crypto.randomUUID();
  const notifString = JSON.stringify(notifications || []);
  const activeInt = active === false ? 0 : 1;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  db.run(
    `INSERT INTO nwh_email_config (id, email_address, label, notifications, active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, email_address, label || '', notifString, activeInt, now, now],
    function (err) {
      if (err) return res.status(500).json({ message: err.message });
      
      db.get('SELECT * FROM nwh_email_config WHERE id = ?', [id], (gErr, row) => {
        if (row) {
          row.notifications = JSON.parse(row.notifications || '[]');
        }
        res.status(201).json(row);
      });
    }
  );
});

// PUT /api/notifications/config/:id
router.put('/config/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  const { email_address, label, notifications, active } = req.body;

  db.get('SELECT * FROM nwh_email_config WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ message: err.message });
    if (!row) return res.status(404).json({ message: 'Config tidak ditemukan' });

    const email = email_address !== undefined ? email_address : row.email_address;
    const lbl = label !== undefined ? label : row.label;
    const notifString = notifications !== undefined ? JSON.stringify(notifications) : row.notifications;
    const act = active !== undefined ? (active ? 1 : 0) : row.active;
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

    db.run(
      `UPDATE nwh_email_config 
       SET email_address = ?, label = ?, notifications = ?, active = ?, updated_at = ?
       WHERE id = ?`,
      [email, lbl, notifString, act, now, id],
      function (uErr) {
        if (uErr) return res.status(500).json({ message: uErr.message });
        
        db.get('SELECT * FROM nwh_email_config WHERE id = ?', [id], (gErr, updatedRow) => {
          if (updatedRow) {
            updatedRow.notifications = JSON.parse(updatedRow.notifications || '[]');
          }
          res.json(updatedRow);
        });
      }
    );
  });
});

// DELETE /api/notifications/config/:id
router.delete('/config/:id', authenticateToken, requireAdmin, (req, res) => {
  const { id } = req.params;
  db.run('DELETE FROM nwh_email_config WHERE id = ?', [id], function (err) {
    if (err) return res.status(500).json({ message: err.message });
    if (this.changes === 0) return res.status(404).json({ message: 'Config tidak ditemukan' });
    res.json({ message: 'Config berhasil dihapus' });
  });
});

module.exports = router;
