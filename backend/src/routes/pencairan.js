const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const crypto = require('crypto');
const { sendNotification } = require('../utils/emailService');
const { logAudit } = require('../utils/audit');

/**
 * @route POST /api/pencairan/request
 * @desc Agen mengajukan pencairan komisi (Withdrawal Request)
 */
router.post('/request', authenticateToken, authorizeRoles(['agent']), (req, res) => {
  const userId = req.user.id;
  const { nominal } = req.body;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  if (!nominal || isNaN(nominal) || nominal <= 0) {
    return res.status(400).json({ message: 'Nominal pencairan tidak valid' });
  }

  // Cari ID agen
  db.get('SELECT * FROM nwh_agents WHERE user_id = ?', [userId], (err, agent) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!agent) return res.status(404).json({ message: 'Agen tidak ditemukan' });

    const agenId = agent.id;

    // Cek apakah ada request yang masih menunggu
    db.get(
      `SELECT id FROM nwh_komisi_pencairan_history WHERE agen_id = ? AND status = 'Menunggu'`,
      [agenId],
      (err, pendingRequest) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        if (pendingRequest) {
          return res.status(400).json({ message: 'Anda masih memiliki pengajuan pencairan yang sedang diproses.' });
        }

        // Ambil semua komisi agen
        db.all(
          `SELECT id, nominal_komisi, jumlah_tercairkan FROM nwh_komisi 
           WHERE agen_id = ? AND status_pencairan != 'Batal'`,
          [agenId],
          (err, rows) => {
            if (err) return res.status(500).json({ message: 'Database error', error: err.message });
            
            let totalBisaDicairkan = 0;
            rows.forEach(r => {
              const komisi = r.nominal_komisi || 0;
              const tercairkan = r.jumlah_tercairkan || 0;
              if (komisi > tercairkan) totalBisaDicairkan += (komisi - tercairkan);
            });

            if (nominal > totalBisaDicairkan) {
              return res.status(400).json({ message: `Saldo maksimal yang bisa dicairkan adalah Rp ${totalBisaDicairkan}` });
            }

            const requestId = crypto.randomUUID();

            db.run(
              `INSERT INTO nwh_komisi_pencairan_history
                (id, agen_id, nama_agent, nama_bank, atas_nama, nominal_komisi, status, catatan, created_at, updated_at)
               VALUES (?, ?, ?, ?, ?, ?, 'Menunggu', 'Pengajuan pencairan oleh agen', ?, ?)`,
              [requestId, agenId, agent.nama, agent.nama_bank, agent.atas_nama, nominal, now, now],
              (hErr) => {
                if (hErr) {
                  if (/UNIQUE constraint/i.test(hErr.message)) {
                    return res.status(400).json({ message: 'Anda masih memiliki pengajuan pencairan yang sedang diproses.' });
                  }
                  return res.status(500).json({ message: 'Gagal mencatat request', error: hErr.message });
                }

                logAudit(userId, 'WD_REQUEST', `Agen mengajukan pencairan Rp ${nominal}`, req.ip);

                return res.json({
                  message: 'Pengajuan pencairan berhasil dibuat dan menunggu persetujuan.',
                  request_id: requestId,
                  total_nominal: nominal
                });
              }
            );
          }
        );
      }
    );
  });
});

/**
 * @route GET /api/pencairan/my-requests
 * @desc Mendapatkan riwayat pengajuan pencairan komisi agen
 */
router.get('/my-requests', authenticateToken, authorizeRoles(['agent']), (req, res) => {
  const userId = req.user.id;

  db.get('SELECT id FROM nwh_agents WHERE user_id = ?', [userId], (err, agent) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!agent) return res.status(404).json({ message: 'Agen tidak ditemukan' });

    db.all(
      `SELECT * FROM nwh_komisi_pencairan_history WHERE agen_id = ? ORDER BY created_at DESC`,
      [agent.id],
      (err, rows) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        return res.json(rows);
      }
    );
  });
});

/**
 * @route GET /api/pencairan/all
 * @desc Mendapatkan semua riwayat pengajuan pencairan (Admin/Finance)
 */
router.get('/all', authenticateToken, authorizeRoles(['admin', 'super_admin', 'finance']), (req, res) => {
  db.all(
    `SELECT * FROM nwh_komisi_pencairan_history ORDER BY created_at DESC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ message: 'Database error', error: err.message });
      return res.json(rows);
    }
  );
});

/**
 * @route PATCH /api/pencairan/:id/approve
 * @desc Admin menyetujui (atau menolak) pencairan
 */
router.patch('/:id/approve', authenticateToken, authorizeRoles(['admin', 'super_admin', 'finance']), (req, res) => {
  const { id } = req.params;
  const { action, catatan } = req.body; // action = 'approve' or 'reject'
  const adminId = req.user.id;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  if (!['approve', 'reject'].includes(action)) {
    return res.status(400).json({ message: "Action must be 'approve' or 'reject'" });
  }

  const newStatus = action === 'approve' ? 'Dicairkan' : 'Ditolak';
  const komisiStatus = action === 'approve' ? 'Dicairkan' : 'Belum Dicairkan';
  const komisiPayoutStatus = action === 'approve' ? 'paid' : 'pending';

  db.get('SELECT * FROM nwh_komisi_pencairan_history WHERE id = ?', [id], (err, request) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!request) return res.status(404).json({ message: 'Request tidak ditemukan' });
    if (request.status !== 'Menunggu') return res.status(400).json({ message: 'Request ini sudah diproses sebelumnya' });

    db.serialize(() => {
      db.run('BEGIN TRANSACTION');

      // 1. Update status di nwh_komisi_pencairan_history
      db.run(
        `UPDATE nwh_komisi_pencairan_history 
         SET status = ?, catatan = ?, tanggal_pencairan = ?, updated_at = ? 
         WHERE id = ?`,
        [newStatus, catatan || request.catatan, action === 'approve' ? now : null, now, id],
        (hErr) => {
          if (hErr) {
            db.run('ROLLBACK');
            return res.status(500).json({ message: 'Gagal update request', error: hErr.message });
          }

          if (action === 'approve') {
            // 2. Alokasi FIFO ke komisi-komisi
            db.all(
              `SELECT id, nominal_komisi, jumlah_tercairkan FROM nwh_komisi 
               WHERE agen_id = ? AND status_pencairan != 'Batal' AND (nominal_komisi - COALESCE(jumlah_tercairkan, 0)) > 0
               ORDER BY created_at ASC`,
              [request.agen_id],
              (err, rows) => {
                if (err) {
                  db.run('ROLLBACK');
                  return res.status(500).json({ message: 'Database error', error: err.message });
                }

                let remainingNominal = request.nominal_komisi;
                const queries = [];

                for (const row of rows) {
                  if (remainingNominal <= 0) break;
                  
                  const komisi = row.nominal_komisi || 0;
                  const tercairkan = row.jumlah_tercairkan || 0;
                  const available = komisi - tercairkan;

                  if (available > 0) {
                    const allocate = Math.min(available, remainingNominal);
                    remainingNominal -= allocate;
                    const newTercairkan = tercairkan + allocate;
                    const cStatus = newTercairkan >= komisi ? 'Dicairkan' : 'Belum Dicairkan';
                    const cPayoutStatus = newTercairkan >= komisi ? 'paid' : 'pending';

                    queries.push({
                      sql: `UPDATE nwh_komisi SET jumlah_tercairkan = ?, status_pencairan = ?, status = ?, tanggal_pencairan = ?, pencairan_id = ?, updated_at = ? WHERE id = ?`,
                      params: [newTercairkan, cStatus, cPayoutStatus, now, id, now, row.id]
                    });
                  }
                }

                const runNext = (index) => {
                  if (index >= queries.length) {
                    db.run('COMMIT');
                    logAudit(adminId, 'WD_APPROVAL', `Admin ${newStatus} pencairan ID ${id}`, req.ip);
                    // Jika approve, kirim email ke agen (opsional)
                    db.get('SELECT email FROM nwh_agents WHERE id = ?', [request.agen_id], (err, agen) => {
                      if (agen && agen.email) {
                        sendNotification(
                          'pencairan_komisi',
                          'Pencairan Komisi Berhasil',
                          `<p>Pengajuan pencairan komisi Anda sebesar Rp ${request.nominal_komisi.toLocaleString('id-ID')} telah disetujui dan sedang ditransfer.</p>`
                        );
                      }
                    });
                    return res.json({ message: `Pencairan berhasil di-${newStatus}` });
                  }
                  
                  db.run(queries[index].sql, queries[index].params, (uErr) => {
                    if (uErr) {
                      db.run('ROLLBACK');
                      return res.status(500).json({ message: 'Gagal update status komisi', error: uErr.message });
                    }
                    runNext(index + 1);
                  });
                };
                runNext(0);
              }
            );
          } else {
            // Reject
            db.run('COMMIT');
            logAudit(adminId, 'WD_APPROVAL', `Admin menolak pencairan ID ${id}`, req.ip);
            return res.json({ message: `Pencairan berhasil di-${newStatus}` });
          }
        }
      );
    });
  });
});

module.exports = router;
