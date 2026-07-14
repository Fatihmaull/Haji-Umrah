/**
 * Route: Refund Management
 * POST /api/refund/request        — agen ajukan refund (kalkulasi otomatis)
 * GET  /api/refund/list           — list refund (admin: semua, agen: milik sendiri)
 * PATCH /api/refund/:id/process   — admin approve/tolak
 * GET  /api/refund/sla-overdue    — admin: refund yang melewati SLA 30 hari kerja
 */

const express = require('express');
const router = express.Router();
const db = require('../db');
const { requireAuth, requireAdmin } = require('../middleware/auth');
const { calculateRefund, hitungSLADeadline, checkAntiFraud } = require('../utils/refundEngine');
const crypto = require('crypto');

const uid = () => crypto.randomUUID();

// Helper: hitung total pembayaran jamaah
function getTotalTerbayar(jamaahId) {
  return new Promise((resolve, reject) => {
    db.get(
      'SELECT COALESCE(SUM(jumlah), 0) as total FROM nwh_pembayaran WHERE jamaah_id = ? AND status != ?',
      [jamaahId, 'Gagal'],
      (err, row) => err ? reject(err) : resolve(row ? row.total : 0)
    );
  });
}

// Helper: get jamaah
function getJamaah(jamaahId) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM nwh_jamaah WHERE id = ?', [jamaahId], (err, row) => err ? reject(err) : resolve(row));
  });
}

// Helper: get agent by id
function getAgen(agenId) {
  return new Promise((resolve, reject) => {
    db.get('SELECT * FROM nwh_agents WHERE id = ?', [agenId], (err, row) => err ? reject(err) : resolve(row));
  });
}

/**
 * POST /api/refund/request
 * Body: { jamaah_id, alasan, tanggal_keberangkatan, visa_sudah_diterbitkan,
 *         nama_rekening_tujuan, no_rekening_tujuan, nama_bank_tujuan }
 */
router.post('/request', requireAuth, async (req, res) => {
  try {
    const {
      jamaah_id,
      alasan,
      tanggal_keberangkatan,
      visa_sudah_diterbitkan = false,
      nama_rekening_tujuan,
      no_rekening_tujuan,
      nama_bank_tujuan
    } = req.body;

    if (!jamaah_id || !alasan) {
      return res.status(400).json({ message: 'jamaah_id dan alasan wajib diisi.' });
    }
    if (!nama_rekening_tujuan || !no_rekening_tujuan || !nama_bank_tujuan) {
      return res.status(400).json({ message: 'Data rekening tujuan refund wajib diisi.' });
    }

    // Cek jamaah milik agen yang request
    const jamaah = await getJamaah(jamaah_id);
    if (!jamaah) return res.status(404).json({ message: 'Jamaah tidak ditemukan.' });

    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      if (jamaah.agen_id !== req.user.agent_id) {
        return res.status(403).json({ message: 'Anda tidak berwenang mengajukan refund untuk jamaah ini.' });
      }
    }

    // Hitung total terbayar
    const totalTerbayar = await getTotalTerbayar(jamaah_id);

    // (H7) Status visa diambil dari field tepercaya di DB, BUKAN dari body request.
    // Hanya admin-tier yang boleh meng-override (mereka tahu status visa sebenarnya).
    const isAdmin = req.user.role === 'admin' || req.user.role === 'super_admin' || req.user.role === 'operasional' || req.user.role === 'finance';
    const visaFromDb = jamaah.status_visa === 'Diterbitkan';
    const visaFinal = isAdmin && typeof visa_sudah_diterbitkan === 'boolean'
      ? visa_sudah_diterbitkan
      : visaFromDb;

    // Kalkulasi refund engine
    const refundResult = calculateRefund({
      totalTerbayar,
      tanggalKeberangkatan: tanggal_keberangkatan || jamaah.tanggal_keberangkatan,
      tanggalRequest: new Date().toISOString(),
      visaSudahDiterbitkan: visaFinal,
      logistikSudahDiambil: jamaah.status_logistik === 'Sudah Diambil'
    });

    // (M7) Anti-fraud: nama rekening tujuan boleh cocok dengan atas_nama AGEN
    // (untuk jamaah referral) ATAU nama JAMAAH sendiri (untuk jamaah mandiri tanpa agen).
    const agen = await getAgen(req.user.agent_id || jamaah.agen_id);
    const acceptableNames = [agen && agen.atas_nama, jamaah.nama].filter(Boolean);
    let fraudCheck = { passed: false, notes: 'Data nama rekening tidak dapat diverifikasi.' };
    for (const nm of acceptableNames) {
      const c = checkAntiFraud(nama_rekening_tujuan, nm);
      fraudCheck = c;
      if (c.passed) break;
    }

    // SLA deadline
    const slaDeadline = hitungSLADeadline(new Date());

    const id = uid();
    const now = new Date().toISOString();

    // Jika fraud check gagal → langsung tolak otomatis
    const status = fraudCheck.passed ? 'Menunggu Review' : 'Ditolak Otomatis';

    db.run(
      `INSERT INTO refund_requests (
        id, jamaah_id, agen_id, jumlah, alasan, status,
        tanggal_request,
        total_terbayar, jumlah_dihitung, persentase_refund, alasan_potongan,
        nama_rekening_tujuan, no_rekening_tujuan, nama_bank_tujuan,
        fraud_check_passed, fraud_check_notes,
        sla_deadline, tanggal_keberangkatan,
        created_at, updated_at
      ) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [
        id,
        jamaah_id,
        req.user.agent_id || jamaah.agen_id,
        refundResult.jumlahRefund,
        alasan,
        status,
        now,
        totalTerbayar,
        refundResult.jumlahRefund,
        refundResult.persentase,
        refundResult.alasan,
        nama_rekening_tujuan,
        no_rekening_tujuan,
        nama_bank_tujuan,
        fraudCheck.passed ? 1 : 0,
        fraudCheck.notes,
        slaDeadline.toISOString().split('T')[0],
        tanggal_keberangkatan || jamaah.tanggal_keberangkatan || null,
        now,
        now
      ],
      function (err) {
        if (err) return res.status(500).json({ message: err.message });
        res.status(201).json({
          id,
          status,
          kalkulasi: refundResult,
          fraud_check: fraudCheck,
          sla_deadline: slaDeadline.toISOString().split('T')[0],
          message: fraudCheck.passed
            ? `Refund berhasil diajukan. Estimasi dikembalikan: Rp ${refundResult.jumlahRefund.toLocaleString('id-ID')}`
            : `Pengajuan refund ditolak otomatis: ${fraudCheck.notes}`
        });
      }
    );
  } catch (err) {
    console.error('Refund request error:', err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * GET /api/refund/list
 * Admin: semua refund. Agen: hanya miliknya.
 */
router.get('/list', requireAuth, (req, res) => {
  const isAdmin = req.user.role === 'admin' || req.user.role === 'super_admin';
  const sql = isAdmin
    ? `SELECT r.*, j.nama as nama_jamaah, j.paket as paket_jamaah,
              a.nama as nama_agen
       FROM refund_requests r
       LEFT JOIN nwh_jamaah j ON j.id = r.jamaah_id
       LEFT JOIN nwh_agents a ON a.id = r.agen_id
       ORDER BY r.created_at DESC`
    : `SELECT r.*, j.nama as nama_jamaah, j.paket as paket_jamaah
       FROM refund_requests r
       LEFT JOIN nwh_jamaah j ON j.id = r.jamaah_id
       WHERE r.agen_id = ?
       ORDER BY r.created_at DESC`;

  const params = isAdmin ? [] : [req.user.agent_id];

  db.all(sql, params, (err, rows) => {
    if (err) return res.status(500).json({ message: err.message });
    res.json({ items: rows || [], totalItems: (rows || []).length });
  });
});

/**
 * PATCH /api/refund/:id/process
 * Admin approve/tolak refund
 * Body: { status: 'Disetujui'|'Ditolak', catatan }
 */
router.patch('/:id/process', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status, catatan } = req.body;

  if (!['Disetujui', 'Ditolak'].includes(status)) {
    return res.status(400).json({ message: "Status harus 'Disetujui' atau 'Ditolak'" });
  }

  db.run(
    `UPDATE refund_requests SET status = ?, catatan = ?, tanggal_diproses = ?, updated_at = ? WHERE id = ?`,
    [status, catatan || null, new Date().toISOString().split('T')[0], new Date().toISOString(), id],
    function (err) {
      if (err) return res.status(500).json({ message: err.message });
      if (this.changes === 0) return res.status(404).json({ message: 'Refund request tidak ditemukan.' });
      res.json({ message: `Refund ${status.toLowerCase()} berhasil.`, id });
    }
  );
});

/**
 * GET /api/refund/sla-overdue
 * Admin: refund yang melampaui SLA 30 hari kerja
 */
router.get('/sla-overdue', requireAdmin, (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  db.all(
    `SELECT r.*, j.nama as nama_jamaah, a.nama as nama_agen
     FROM refund_requests r
     LEFT JOIN nwh_jamaah j ON j.id = r.jamaah_id
     LEFT JOIN nwh_agents a ON a.id = r.agen_id
     WHERE r.sla_deadline < ? AND r.status NOT IN ('Disetujui', 'Ditolak', 'Ditolak Otomatis', 'Selesai')
     ORDER BY r.sla_deadline ASC`,
    [today],
    (err, rows) => {
      if (err) return res.status(500).json({ message: err.message });
      res.json({ items: rows || [], totalItems: (rows || []).length });
    }
  );
});

module.exports = router;
