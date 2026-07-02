const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { encrypt, decrypt } = require('../utils/crypto');

/**
 * @route GET /api/agents/dashboard
 * @desc Mendapatkan metrik dashboard pribadi agen (Terisolasi - GRC Compliance)
 */
router.get('/dashboard', authenticateToken, authorizeRoles(['agent']), (req, res) => {
  const userId = req.user.id;

  // Temukan agent record terlebih dahulu
  db.get('SELECT * FROM agents WHERE user_id = ?', [userId], (err, agent) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!agent) {
      return res.status(404).json({ message: 'Data agen tidak ditemukan' });
    }

    const agentId = agent.id;

    // Kumpulan query untuk metrik dashboard
    // 1. Total Leads (Semua jamaah yang terdaftar lewat referral agen ini)
    const qTotalLeads = `SELECT COUNT(*) as count FROM jamaah WHERE referred_by_agent_id = ?`;
    
    // 2. Total Closing (Jamaah yang statusnya 'closed')
    const qClosedLeads = `SELECT COUNT(*) as count FROM jamaah WHERE referred_by_agent_id = ? AND status = 'closed'`;
    
    // 3. Estimasi Komisi & Komisi Dibayar
    const qCommissions = `
      SELECT 
        SUM(CASE WHEN payout_status = 'unpaid' THEN amount ELSE 0 END) as pending_commission,
        SUM(CASE WHEN payout_status = 'paid' THEN amount ELSE 0 END) as paid_commission
      FROM commissions 
      WHERE agent_id = ?
    `;

    // 4. Daftar Leads Terbaru
    const qLeadsList = `SELECT id, full_name, phone_number, email, status, created_at FROM jamaah WHERE referred_by_agent_id = ? ORDER BY created_at DESC LIMIT 10`;

    db.get(qTotalLeads, [agentId], (err, rowLeads) => {
      if (err) return res.status(500).json({ message: 'Error query leads count' });

      db.get(qClosedLeads, [agentId], (err, rowClosed) => {
        if (err) return res.status(500).json({ message: 'Error query closed count' });

        db.get(qCommissions, [agentId], (err, rowComm) => {
          if (err) return res.status(500).json({ message: 'Error query commission metrics' });

          db.all(qLeadsList, [agentId], (err, leads) => {
            if (err) return res.status(500).json({ message: 'Error query leads list' });

            return res.json({
              agent_info: {
                id: agent.id,
                referral_code: agent.referral_code,
                kyc_status: agent.kyc_status,
                identity_number: decrypt(agent.identity_number),
                commission_type: agent.commission_type,
                commission_flat: agent.commission_flat,
                commission_rate: agent.commission_rate
              },
              metrics: {
                total_leads: rowLeads.count || 0,
                closing_leads: rowClosed.count || 0,
                pending_commission: rowComm.pending_commission || 0,
                paid_commission: rowComm.paid_commission || 0,
                total_commission: (rowComm.pending_commission || 0) + (rowComm.paid_commission || 0)
              },
              recent_leads: leads || []
            });
          });
        });
      });
    });
  });
});

/**
 * @route POST /api/agents/kyc
 * @desc Submit verifikasi identitas / KYC agen
 */
router.post('/kyc', authenticateToken, authorizeRoles(['agent']), (req, res) => {
  const { identity_number } = req.body;
  const userId = req.user.id;
  const ip = req.ip || req.connection.remoteAddress;

  if (!identity_number) {
    return res.status(400).json({ message: 'No KTP/Passport wajib diisi untuk verifikasi KYC' });
  }

  const encryptedIdNum = encrypt(identity_number);
  db.run(
    `UPDATE agents SET identity_number = ?, kyc_status = 'pending' WHERE user_id = ?`,
    [encryptedIdNum, userId],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Gagal memperbarui data KYC', error: err.message });
      }

      logAudit(userId, 'AGENT_KYC_SUBMIT', `Agen mengupload dokumen KYC. No Identitas: ${identity_number}`, ip);

      return res.json({
        message: 'Pengajuan KYC berhasil dikirim! Status akun Anda kembali ke Peninjauan (Pending).',
        kyc_status: 'pending'
      });
    }
  );
});

module.exports = router;
