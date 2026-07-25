const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const crypto = require('crypto');
const { logAudit } = require('../utils/audit');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Harus konsisten dengan server.js (static serving) & collections.js (upload
// generik) -- keduanya menghormati UPLOADS_DIR agar file tersimpan di
// persistent volume Railway. Sebelumnya file ini hardcode path lokal, jadi
// gambar reward tersimpan di direktori sementara yang tidak pernah dibaca
// oleh /uploads (dan hilang tiap redeploy karena bukan di volume).
const uploadsDir = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

const uid = () => crypto.randomUUID();

/**
 * Helper: Ambil omzet agen dan hitung poin (1 Poin = Rp 1.000.000 Omzet)
 */
function getAgentPoints(agenId) {
  return new Promise((resolve, reject) => {
    db.get('SELECT total_omzet FROM nwh_agen_omzet WHERE agen_id = ?', [agenId], (err, row) => {
      if (err) return reject(err);
      if (!row) return resolve(0);
      resolve(Math.floor(row.total_omzet / 1000000));
    });
  });
}

function getAgentUsedPoints(agenId) {
  return new Promise((resolve, reject) => {
    db.get(`
      SELECT SUM(r.poin_dibutuhkan) as used 
      FROM nwh_reward_requests req
      JOIN nwh_rewards r ON req.reward_id = r.id
      WHERE req.agen_id = ? AND req.status != 'Ditolak'
    `, [agenId], (err, row) => {
      if (err) return reject(err);
      resolve(row ? (row.used || 0) : 0);
    });
  });
}

/**
 * @route GET /api/rewards/points
 * @desc Mendapatkan saldo poin agen yang login
 */
router.get('/points', authenticateToken, authorizeRoles(['agent']), async (req, res) => {
  try {
    const userId = req.user.id;
    db.get('SELECT id FROM nwh_agents WHERE user_id = ?', [userId], async (err, agent) => {
      if (err) return res.status(500).json({ message: err.message });
      if (!agent) return res.status(404).json({ message: 'Agen tidak ditemukan' });

      const totalPoin = await getAgentPoints(agent.id);
      const usedPoin = await getAgentUsedPoints(agent.id);
      const sisaPoin = Math.max(0, totalPoin - usedPoin);

      res.json({ totalPoin, usedPoin, sisaPoin });
    });
  } catch (e) {
    res.status(500).json({ message: e.message });
  }
});

/**
 * @route GET /api/rewards
 * @desc Mendapatkan daftar rewards (katalog)
 */
router.get('/', authenticateToken, (req, res) => {
  db.all('SELECT * FROM nwh_rewards WHERE is_active = 1 ORDER BY poin_dibutuhkan ASC', [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    res.json(rows || []);
  });
});

/**
 * @route POST /api/rewards
 * @desc Menambah reward baru (Admin)
 */
router.post('/', authenticateToken, authorizeRoles(['admin', 'super_admin']), upload.single('gambar'), (req, res) => {
  const { nama, deskripsi, poin_dibutuhkan, stok } = req.body;
  
  if (!nama || !poin_dibutuhkan) return res.status(400).json({ message: 'Nama dan poin dibutuhkan wajib diisi' });

  let fileUrl = '';
  if (req.file) {
    fileUrl = `/uploads/${req.file.filename}`;
  }

  const id = uid();
  db.run(
    `INSERT INTO nwh_rewards (id, nama, deskripsi, poin_dibutuhkan, stok, gambar) VALUES (?, ?, ?, ?, ?, ?)`,
    [id, nama, deskripsi || '', poin_dibutuhkan, stok || 0, fileUrl],
    function (err) {
      if (err) return res.status(500).json({ message: 'Gagal menambah reward', error: err.message });
      logAudit(req.user.id, 'CREATE_REWARD', `Admin membuat reward ${nama}`, req.ip);
      res.json({ message: 'Reward berhasil ditambahkan', id });
    }
  );
});

/**
 * @route DELETE /api/rewards/:id
 * @desc Menghapus reward (soft delete atau hard delete, kita pakai soft delete dengan is_active = 0)
 */
router.delete('/:id', authenticateToken, authorizeRoles(['admin', 'super_admin']), (req, res) => {
  const { id } = req.params;
  db.run(`UPDATE nwh_rewards SET is_active = 0 WHERE id = ?`, [id], function (err) {
    if (err) return res.status(500).json({ message: 'Gagal menghapus reward', error: err.message });
    logAudit(req.user.id, 'DELETE_REWARD', `Admin menghapus reward ${id}`, req.ip);
    res.json({ message: 'Reward berhasil dihapus' });
  });
});

/**
 * @route POST /api/rewards/request
 * @desc Agen klaim reward
 */
router.post('/request', authenticateToken, authorizeRoles(['agent']), (req, res) => {
  const { reward_id } = req.body;
  const userId = req.user.id;

  if (!reward_id) return res.status(400).json({ message: 'Reward ID wajib diisi' });

  db.get('SELECT id FROM nwh_agents WHERE user_id = ?', [userId], async (err, agent) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!agent) return res.status(404).json({ message: 'Agen tidak ditemukan' });

    try {
      // Cek reward
      db.get('SELECT * FROM nwh_rewards WHERE id = ? AND is_active = 1', [reward_id], async (rErr, reward) => {
        if (rErr) return res.status(500).json({ message: 'Database error', error: rErr.message });
        if (!reward) return res.status(404).json({ message: 'Reward tidak ditemukan atau tidak aktif' });
        if (reward.stok <= 0) return res.status(400).json({ message: 'Stok reward habis' });

        // Cek Poin
        const totalPoin = await getAgentPoints(agent.id);
        const usedPoin = await getAgentUsedPoints(agent.id);
        const sisaPoin = Math.max(0, totalPoin - usedPoin);

        if (sisaPoin < reward.poin_dibutuhkan) {
          return res.status(400).json({ message: `Poin tidak cukup. Anda butuh ${reward.poin_dibutuhkan} poin, sisa poin Anda ${sisaPoin}.` });
        }

        db.serialize(() => {
          db.run('BEGIN TRANSACTION');
          const reqId = uid();

          // Buat Request
          db.run(
            `INSERT INTO nwh_reward_requests (id, agen_id, reward_id, status) VALUES (?, ?, ?, 'Menunggu')`,
            [reqId, agent.id, reward_id],
            (reqErr) => {
              if (reqErr) {
                db.run('ROLLBACK');
                return res.status(500).json({ message: 'Gagal mengajukan klaim', error: reqErr.message });
              }

              // Kurangi stok secara atomik (WHERE stok > 0) agar tidak pernah minus
              // walau ada klaim bersamaan (race). Cek this.changes untuk memastikan berhasil.
              db.run(`UPDATE nwh_rewards SET stok = stok - 1 WHERE id = ? AND stok > 0`, [reward_id], function (uErr) {
                if (uErr) {
                  db.run('ROLLBACK');
                  return res.status(500).json({ message: 'Gagal update stok', error: uErr.message });
                }
                if (this.changes === 0) {
                  db.run('ROLLBACK');
                  return res.status(400).json({ message: 'Stok reward habis.' });
                }

                db.run('COMMIT');
                logAudit(userId, 'CLAIM_REWARD', `Agen klaim reward ${reward.nama}`, req.ip);
                res.json({ message: 'Berhasil mengajukan klaim reward. Silakan tunggu persetujuan admin.', id: reqId });
              });
            }
          );
        });
      });
    } catch (e) {
      res.status(500).json({ message: e.message });
    }
  });
});

/**
 * @route GET /api/rewards/requests
 * @desc Mendapatkan riwayat klaim reward (Admin lihat semua, Agen lihat milik sendiri)
 */
router.get('/requests', authenticateToken, (req, res) => {
  const isAdmin = ['admin', 'super_admin'].includes(req.user.role);

  if (isAdmin) {
    db.all(`
      SELECT req.*, r.nama as reward_nama, r.poin_dibutuhkan, a.nama as agen_nama 
      FROM nwh_reward_requests req
      JOIN nwh_rewards r ON req.reward_id = r.id
      JOIN nwh_agents a ON req.agen_id = a.id
      ORDER BY req.created_at DESC
    `, [], (err, rows) => {
      if (err) return res.status(500).json({ message: 'Database error', error: err.message });
      res.json(rows || []);
    });
  } else {
    const userId = req.user.id;
    db.get('SELECT id FROM nwh_agents WHERE user_id = ?', [userId], (err, agent) => {
      if (err) return res.status(500).json({ message: 'Database error', error: err.message });
      if (!agent) return res.status(404).json({ message: 'Agen tidak ditemukan' });

      db.all(`
        SELECT req.*, r.nama as reward_nama, r.poin_dibutuhkan 
        FROM nwh_reward_requests req
        JOIN nwh_rewards r ON req.reward_id = r.id
        WHERE req.agen_id = ?
        ORDER BY req.created_at DESC
      `, [agent.id], (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        res.json(rows || []);
      });
    });
  }
});

/**
 * @route PATCH /api/rewards/requests/:id
 * @desc Admin approve/reject/selesai klaim
 */
router.patch('/requests/:id', authenticateToken, authorizeRoles(['admin', 'super_admin']), (req, res) => {
  const { id } = req.params;
  const { status, catatan } = req.body; // 'Disetujui', 'Ditolak', 'Selesai'
  const adminId = req.user.id;
  const now = new Date().toISOString();

  if (!['Disetujui', 'Ditolak', 'Selesai'].includes(status)) {
    return res.status(400).json({ message: "Status tidak valid" });
  }

  db.get('SELECT * FROM nwh_reward_requests WHERE id = ?', [id], (err, request) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!request) return res.status(404).json({ message: 'Request tidak ditemukan' });

    db.serialize(() => {
      db.run('BEGIN TRANSACTION');

      db.run(
        `UPDATE nwh_reward_requests SET status = ?, catatan = ?, tanggal_diproses = ?, updated_at = ? WHERE id = ?`,
        [status, catatan || '', now, now, id],
        (uErr) => {
          if (uErr) {
            db.run('ROLLBACK');
            return res.status(500).json({ message: 'Gagal update status', error: uErr.message });
          }

          // Jika Ditolak, kembalikan stok
          if (status === 'Ditolak') {
            db.run(`UPDATE nwh_rewards SET stok = stok + 1 WHERE id = ?`, [request.reward_id], (sErr) => {
              if (sErr) {
                db.run('ROLLBACK');
                return res.status(500).json({ message: 'Gagal mengembalikan stok', error: sErr.message });
              }
              db.run('COMMIT');
              logAudit(adminId, 'REWARD_REJECT', `Admin menolak reward claim ${id}`, req.ip);
              res.json({ message: `Klaim berhasil di-${status}` });
            });
          } else {
            db.run('COMMIT');
            logAudit(adminId, 'REWARD_APPROVE', `Admin mengupdate status reward claim ${id} menjadi ${status}`, req.ip);
            res.json({ message: `Klaim berhasil di-${status}` });
          }
        }
      );
    });
  });
});

module.exports = router;
