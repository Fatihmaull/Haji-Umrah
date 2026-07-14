const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { generateInvoicePDF } = require('../utils/invoiceGenerator');
const db = require('../db');

const ADMIN_TIER = ['super_admin', 'admin', 'operasional', 'finance'];
const invoiceDir = path.join(__dirname, '../../uploads/invoices');

/**
 * @route POST /api/invoices/generate/:pembayaranId
 * @desc Generate invoice PDF untuk sebuah pembayaran
 */
router.post('/generate/:pembayaranId', authenticateToken, (req, res) => {
  const { pembayaranId } = req.params;

  const query = `
    SELECT p.*, j.nama as jamaah_nama, j.agen_id as jamaah_agen_id, j.user_id as jamaah_user_id, pkt.nama as paket_nama
    FROM nwh_pembayaran p
    LEFT JOIN nwh_jamaah j ON p.jamaah_id = j.id
    LEFT JOIN nwh_paket pkt ON j.paket = pkt.id
    WHERE p.id = ?
  `;

  db.get(query, [pembayaranId], async (err, pembayaran) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!pembayaran) return res.status(404).json({ message: 'Pembayaran tidak ditemukan' });

    // (C6) Cegah IDOR: hanya admin-tier, agen pemilik jamaah, atau jamaah ybs yang boleh generate.
    const role = req.user.role;
    const isOwnerAgent = role === 'agent' && pembayaran.jamaah_agen_id && pembayaran.jamaah_agen_id === req.user.agent_id;
    const isOwnerJamaah = role === 'jamaah' && pembayaran.jamaah_user_id && pembayaran.jamaah_user_id === req.user.id;
    if (!ADMIN_TIER.includes(role) && !isOwnerAgent && !isOwnerJamaah) {
      return res.status(403).json({ message: 'Akses ditolak: invoice ini bukan milik Anda.' });
    }

    try {
      const invoiceData = {
        no_invoice: pembayaran.id.substring(0, 8).toUpperCase(),
        tanggal_pembayaran: pembayaran.tanggal_pembayaran || pembayaran.created_at,
        jamaah_nama: pembayaran.jamaah_nama || 'Unknown',
        paket_nama: pembayaran.paket_nama,
        jumlah: pembayaran.jumlah,
        metode: pembayaran.metode
      };

      const fileName = await generateInvoicePDF(invoiceData);

      // Simpan referensi ke invoice (opsional jika ada tabel invoice)
      // Disini kita biarkan generate on-the-fly atau bisa dihubungkan ke tabel nwh_invoice jika diperlukan
      
      res.json({ message: 'Invoice berhasil di-generate', fileName });
    } catch (e) {
      console.error('Error generating invoice:', e);
      res.status(500).json({ message: 'Gagal men-generate invoice', error: e.message });
    }
  });
});

/**
 * @route GET /api/invoices/download/:fileName
 * @desc Download file invoice (wajib login; aman dari path traversal)
 */
router.get('/download/:fileName', authenticateToken, (req, res) => {
  // (C2) Sanitasi nama file: buang komponen path, lalu pastikan hasil resolve
  // benar-benar di dalam folder invoice (cegah ../../.env dan sejenisnya).
  const safeName = path.basename(req.params.fileName || '');
  const resolved = path.resolve(invoiceDir, safeName);
  if (!resolved.startsWith(path.resolve(invoiceDir) + path.sep)) {
    return res.status(400).json({ message: 'Nama file tidak valid' });
  }

  if (fs.existsSync(resolved)) {
    res.download(resolved, safeName);
  } else {
    res.status(404).json({ message: 'File invoice tidak ditemukan' });
  }
});

module.exports = router;
