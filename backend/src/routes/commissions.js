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

/**
 * @route GET /api/commissions/my/summary
 * @desc Mendapatkan ringkasan total omzet dan tier komisi agen yang login
 */
router.get('/my/summary', authenticateToken, authorizeRoles(['agent']), (req, res) => {
  const userId = req.user.id;

  db.get('SELECT id FROM nwh_agents WHERE user_id = ?', [userId], (err, agent) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!agent) {
      return res.status(404).json({ message: 'Data profil agen tidak ditemukan' });
    }

    const agenId = agent.id;
    db.get('SELECT * FROM nwh_agen_omzet WHERE agen_id = ?', [agenId], (oErr, row) => {
      if (oErr) {
        return res.status(500).json({ message: 'Database error', error: oErr.message });
      }

      const totalOmzet = row ? row.total_omzet : 0;
      const currentTier = row ? row.current_tier : 'Tier 1';
      const currentRate = row ? row.current_rate : 0.02;

      let nextTier = null;
      let targetMin = 0;
      let targetMax = 0;
      let progress = 0;

      if (totalOmzet <= 300000000) {
        nextTier = 'Tier 2';
        targetMin = 0;
        targetMax = 300000000;
        progress = Math.min(100, Math.max(0, (totalOmzet / targetMax) * 100));
      } else if (totalOmzet <= 550000000) {
        nextTier = 'Tier 3';
        targetMin = 300000000;
        targetMax = 550000000;
        progress = Math.min(100, Math.max(0, ((totalOmzet - targetMin) / (targetMax - targetMin)) * 100));
      } else if (totalOmzet <= 1500000000) {
        nextTier = 'Tier 4';
        targetMin = 550000000;
        targetMax = 1500000000;
        progress = Math.min(100, Math.max(0, ((totalOmzet - targetMin) / (targetMax - targetMin)) * 100));
      } else {
        nextTier = 'Maksimum';
        targetMin = 1500000000;
        targetMax = 1500000000;
        progress = 100;
      }

      return res.json({
        total_omzet: totalOmzet,
        current_tier: currentTier,
        current_rate: currentRate,
        next_tier: nextTier,
        next_tier_target: targetMax,
        progress: Math.round(progress * 100) / 100
      });
    });
  });
});

/**
 * @route POST /api/commissions/reset-omzet/:agenId
 * @desc Reset total omzet agen secara manual (Admin/Finance/Super Admin)
 */
router.post('/reset-omzet/:agenId', authenticateToken, authorizeRoles(['super_admin', 'admin', 'finance']), (req, res) => {
  const { agenId } = req.params;
  const adminId = req.user.id;
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
  const crypto = require('crypto');

  db.get('SELECT id FROM nwh_agents WHERE id = ?', [agenId], (err, agent) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!agent) {
      return res.status(404).json({ message: 'Agen tidak ditemukan' });
    }

    db.run(
      `INSERT INTO nwh_agen_omzet (id, agen_id, total_omzet, current_tier, current_rate, last_reset_date, reset_by, updated_at)
       VALUES (?, ?, 0, 'Tier 1', 0.02, ?, ?, ?)
       ON CONFLICT(agen_id) DO UPDATE SET
         total_omzet = 0,
         current_tier = 'Tier 1',
         current_rate = 0.02,
         last_reset_date = excluded.last_reset_date,
         reset_by = excluded.reset_by,
         updated_at = excluded.updated_at`,
      [crypto.randomUUID(), agenId, now, adminId, now],
      function(uErr) {
        if (uErr) {
          return res.status(500).json({ message: 'Gagal mereset omzet agen', error: uErr.message });
        }

        // Catat Audit Trail
        logAudit(adminId, 'COMMISSION_OMZET_RESET', `Reset total omzet agen ID ${agenId} secara manual oleh admin`, req.ip || '127.0.0.1');

        return res.json({
          message: 'Total omzet agen berhasil di-reset ke Tier 1 (Rp 0)',
          agen_id: agenId,
          last_reset_date: now
        });
      }
    );
  });
});

module.exports = router;
