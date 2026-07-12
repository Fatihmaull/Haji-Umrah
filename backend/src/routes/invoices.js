const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');
const { generateInvoicePDF } = require('../utils/invoiceGenerator');
const db = require('../db');

/**
 * @route POST /api/invoices/generate/:pembayaranId
 * @desc Generate invoice PDF untuk sebuah pembayaran
 */
router.post('/generate/:pembayaranId', authenticateToken, (req, res) => {
  const { pembayaranId } = req.params;

  const query = `
    SELECT p.*, j.nama as jamaah_nama, pkt.nama as paket_nama 
    FROM nwh_pembayaran p
    LEFT JOIN nwh_jamaah j ON p.jamaah_id = j.id
    LEFT JOIN nwh_paket pkt ON j.paket = pkt.id
    WHERE p.id = ?
  `;

  db.get(query, [pembayaranId], async (err, pembayaran) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!pembayaran) return res.status(404).json({ message: 'Pembayaran tidak ditemukan' });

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
 * @desc Download file invoice
 */
router.get('/download/:fileName', (req, res) => {
  const { fileName } = req.params;
  const filePath = path.join(__dirname, '../../uploads/invoices', fileName);
  
  if (fs.existsSync(filePath)) {
    res.download(filePath, fileName);
  } else {
    res.status(404).json({ message: 'File invoice tidak ditemukan' });
  }
});

module.exports = router;
