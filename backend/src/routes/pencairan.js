const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');
const crypto = require('crypto');
const { sendNotification } = require('../utils/emailService');

/**
 * @route POST /api/pencairan/bulk
 * @desc Bulk pencairan komisi bulanan untuk semua agen
 */
router.post('/bulk', authenticateToken, (req, res) => {
  const { role, id: userId } = req.user;
  
  // Hanya admin, super_admin, atau finance yang boleh melakukan pencairan
  if (!['admin', 'super_admin', 'finance'].includes(role)) {
    return res.status(403).json({ message: 'Anda tidak memiliki wewenang untuk mencairkan komisi' });
  }

  const { catatan } = req.body;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  // Ambil semua komisi yang belum dicairkan
  db.all(
    `SELECT k.*, a.nama as nama_agent, a.nama_bank, a.rekening, a.atas_nama 
     FROM nwh_komisi k 
     JOIN nwh_agents a ON k.agen_id = a.id
     WHERE k.status_pencairan = 'Belum Dicairkan' OR k.status_pencairan IS NULL`,
    [],
    (err, rows) => {
      if (err) return res.status(500).json({ message: 'Database error', error: err.message });
      if (!rows || rows.length === 0) {
        return res.status(400).json({ message: 'Tidak ada komisi yang berstatus Belum Dicairkan' });
      }

      const totalNominal = rows.reduce((sum, r) => sum + (r.nominal_komisi || 0), 0);
      const uniqueAgents = new Set(rows.map(r => r.agen_id));
      const totalAgen = uniqueAgents.size;
      const bulkId = crypto.randomUUID();

      db.serialize(() => {
        db.run('BEGIN TRANSACTION');

        // 1. Catat ke tabel nwh_bulk_pencairan
        db.run(
          `INSERT INTO nwh_bulk_pencairan (id, tanggal_pencairan, total_agen, total_nominal, catatan, dilakukan_oleh, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'completed', ?, ?)`,
          [bulkId, now, totalAgen, totalNominal, catatan || 'Bulk Pencairan Komisi Rutin', userId, now, now],
          (bErr) => {
            if (bErr) {
              db.run('ROLLBACK');
              return res.status(500).json({ message: 'Gagal mencatat bulk pencairan', error: bErr.message });
            }
          }
        );

        // 2. Loop dan update setiap komisi, lalu catat ke history pencairan individual
        let updatedCount = 0;
        let failed = false;

        rows.forEach((komisi) => {
          if (failed) return;

          // Update komisi status
          db.run(
            `UPDATE nwh_komisi 
             SET status_pencairan = 'Dicairkan', status = 'Dicairkan', tanggal_pencairan = ?, updated_at = ?
             WHERE id = ?`,
            [now, now, komisi.id],
            (uErr) => {
              if (uErr) {
                failed = true;
                db.run('ROLLBACK');
                return res.status(500).json({ message: 'Gagal mengupdate status komisi', error: uErr.message });
              }

              // Catat ke nwh_komisi_pencairan_history
              const histId = crypto.randomUUID();
              db.run(
                `INSERT INTO nwh_komisi_pencairan_history 
                  (id, agen_id, nama_agent, nama_bank, atas_nama, nominal_komisi, tanggal_pencairan, status, catatan, created_at, updated_at)
                 VALUES (?, ?, ?, ?, ?, ?, ?, 'Dicairkan', ?, ?, ?)`,
                [
                  histId, komisi.agen_id, komisi.nama_agent, komisi.nama_bank, 
                  komisi.atas_nama, komisi.nominal_komisi, now, 
                  `Pencairan bulk ID: ${bulkId.slice(0, 8)}`, now, now
                ],
                (hErr) => {
                  if (hErr) {
                    failed = true;
                    db.run('ROLLBACK');
                    return res.status(500).json({ message: 'Gagal mencatat riwayat pencairan', error: hErr.message });
                  }

                  updatedCount++;
                  if (updatedCount === rows.length && !failed) {
                    db.run('COMMIT');

                    // Format rupiah helper locally
                    const formatRupiah = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);

                    // Kirim Notifikasi Email
                    sendNotification(
                      'pencairan_komisi',
                      'Bulk Pencairan Komisi Selesai',
                      `<h3>Pencairan Massal Komisi Selesai</h3>
                       <p>Telah dilakukan pencairan komisi secara bulk:</p>
                       <ul>
                         <li><strong>Total Nominal:</strong> ${formatRupiah(totalNominal)}</li>
                         <li><strong>Jumlah Agen:</strong> ${totalAgen} agen</li>
                         <li><strong>Jumlah Transaksi:</strong> ${rows.length} transaksi</li>
                         <li><strong>Catatan:</strong> ${catatan || 'Pencairan bulk rutin'}</li>
                         <li><strong>Waktu:</strong> ${now}</li>
                       </ul>`
                    );

                    return res.json({
                      message: 'Bulk pencairan berhasil diproses',
                      totalAgen,
                      totalNominal,
                      jumlahRecord: rows.length
                    });
                  }
                }
              );
            }
          );
        });
      });
    }
  );
});

module.exports = router;
