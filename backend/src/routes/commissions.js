const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

/**
 * @route GET /api/commissions
 * @desc Mendapatkan seluruh daftar komisi (Super Admin, Finance, Operasional)
 */
router.get('/', authenticateToken, authorizeRoles(['super_admin', 'finance', 'operasional']), (req, res) => {
  const { payout_status } = req.query;
  
  let query = `
    SELECT c.id, c.agen_id, c.jamaah_id, c.nominal_komisi as amount, c.status as payout_status, c.created_at,
           a.referral_code, u.full_name as agent_name, u.email as agent_email, 
           j.nama as jamaah_name, j.telepon as jamaah_phone, j.status as jamaah_status
    FROM nwh_komisi c
    JOIN nwh_agents a ON c.agen_id = a.id
    JOIN users u ON a.user_id = u.id
    JOIN nwh_jamaah j ON c.jamaah_id = j.id
  `;
  
  const params = [];
  if (payout_status && ['unpaid', 'paid'].includes(payout_status)) {
    query += ` WHERE c.status = ?`;
    params.push(payout_status);
  }
  
  query += ` ORDER BY c.created_at DESC`;

  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    return res.json(rows);
  });
});

/**
 * @route GET /api/commissions/my
 * @desc Mendapatkan daftar komisi pribadi milik agen yang login
 */
router.get('/my', authenticateToken, authorizeRoles(['agent']), (req, res) => {
  const userId = req.user.id;

  // Temukan agent record terlebih dahulu demi keamanan & konsistensi
  db.get('SELECT id FROM nwh_agents WHERE user_id = ?', [userId], (err, agent) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!agent) {
      return res.status(404).json({ message: 'Data profil agen tidak ditemukan' });
    }

    const agentId = agent.id;
    const query = `
      SELECT c.id, c.agen_id, c.jamaah_id, c.nominal_komisi as amount, c.status as payout_status, c.created_at,
             j.nama as jamaah_name, j.status as jamaah_status, j.created_at as jamaah_created_at
      FROM nwh_komisi c
      JOIN nwh_jamaah j ON c.jamaah_id = j.id
      WHERE c.agen_id = ?
      ORDER BY c.created_at DESC
    `;

    db.all(query, [agentId], (err, rows) => {
      if (err) {
        return res.status(500).json({ message: 'Database error', error: err.message });
      }
      return res.json(rows);
    });
  });
});

/**
 * @route PUT /api/commissions/:id/pay
 * @desc Melakukan rekonsiliasi dan mencatat pembayaran komisi (Finance & Super Admin saja)
 */
router.put('/:id/pay', authenticateToken, authorizeRoles(['super_admin', 'finance']), (req, res) => {
  const commissionId = req.params.id;
  const ip = req.ip || req.connection.remoteAddress;

  // Ambil detail komisi dahulu untuk logging audit
  const queryFind = `
    SELECT c.id, c.agen_id, c.jamaah_id, c.nominal_komisi as amount, c.status as payout_status,
           u.full_name as agent_name, u.email as agent_email, j.nama as jamaah_name
    FROM nwh_komisi c
    JOIN nwh_agents a ON c.agen_id = a.id
    JOIN users u ON a.user_id = u.id
    JOIN nwh_jamaah j ON c.jamaah_id = j.id
    WHERE c.id = ?
  `;

  db.get(queryFind, [commissionId], (err, commission) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!commission) {
      return res.status(404).json({ message: 'Data komisi tidak ditemukan' });
    }

    if (commission.payout_status === 'paid') {
      return res.status(400).json({ message: 'Komisi ini sudah dibayarkan sebelumnya' });
    }

    // Update status pembayaran komisi
    db.run(
      `UPDATE nwh_komisi SET status = 'paid' WHERE id = ?`,
      [commissionId],
      function(err) {
        if (err) {
          return res.status(500).json({ message: 'Gagal memperbarui status komisi', error: err.message });
        }

        // Catat Audit Trail secara formal (GRC Compliance)
        logAudit(
          req.user.id,
          'COMMISSION_PAYOUT',
          `Pembayaran komisi berhasil direkonsiliasi untuk Agen: ${commission.agent_name} (${commission.agent_email}) sebesar Rp ${commission.amount.toLocaleString('id-ID')} atas jamaah ${commission.jamaah_name}`,
          ip
        );

        return res.json({
          message: `Komisi sebesar Rp ${commission.amount.toLocaleString('id-ID')} berhasil dibayarkan ke agen ${commission.agent_name}.`,
          commission_id: commissionId,
          payout_status: 'paid'
        });
      }
    );
  });
});

module.exports = router;
