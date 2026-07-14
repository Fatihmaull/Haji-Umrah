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
  db.get('SELECT * FROM nwh_agents WHERE user_id = ?', [userId], (err, agent) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!agent) {
      return res.status(404).json({ message: 'Data agen tidak ditemukan' });
    }

    const agentId = agent.id;

    // Kumpulan query untuk metrik dashboard
    // 1. Total Leads (Semua jamaah yang terdaftar lewat referral agen ini)
    const qTotalLeads = `SELECT COUNT(*) as count FROM nwh_jamaah WHERE agen_id = ?`;
    
    // 2. Total Closing (Jamaah yang statusnya 'closed')
    const qClosedLeads = `SELECT COUNT(*) as count FROM nwh_jamaah WHERE agen_id = ? AND status = 'closed'`;
    
    // 3. Estimasi Komisi & Komisi Dibayar
    const qCommissions = `
      SELECT 
        SUM(CASE WHEN status = 'unpaid' OR status = 'pending' THEN nominal_komisi ELSE 0 END) as pending_commission,
        SUM(CASE WHEN status = 'paid' THEN nominal_komisi ELSE 0 END) as paid_commission
      FROM nwh_komisi 
      WHERE agen_id = ?
    `;

    // 4. Daftar Leads Terbaru
    const qLeadsList = `SELECT id, nama as full_name, telepon as phone_number, email, status, created_at FROM nwh_jamaah WHERE agen_id = ? ORDER BY created_at DESC LIMIT 10`;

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
                identity_number: decrypt(agent.ktp),
                commission_type: 'flat',
                commission_flat: 1500000,
                commission_rate: agent.fee_percentage || 0.05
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
    `UPDATE nwh_agents SET ktp = ?, kyc_status = 'pending' WHERE user_id = ?`,
    [encryptedIdNum, userId],
    function(err) {
      if (err) {
        return res.status(500).json({ message: 'Gagal memperbarui data KYC', error: err.message });
      }

      // (L1) Jangan tulis NIK plaintext ke audit log (PII permanen tak terenkripsi).
      const maskedId = identity_number.length > 6
        ? identity_number.slice(0, 4) + '****' + identity_number.slice(-2)
        : '******';
      logAudit(userId, 'AGENT_KYC_SUBMIT', `Agen mengupload dokumen KYC. No Identitas: ${maskedId}`, ip);

      return res.json({
        message: 'Pengajuan KYC berhasil dikirim! Status akun Anda kembali ke Peninjauan (Pending).',
        kyc_status: 'pending'
      });
    }
  );
});

/**
 * @route GET /api/agents/leaderboard
 * @desc Mendapatkan data klasemen agen dengan total komisi, jamaah, akad, dan poin
 */
router.get('/leaderboard', authenticateToken, (req, res) => {
  const query = `
    SELECT 
      a.id,
      a.nama,
      COALESCE(SUM(k.nominal_komisi), 0) as komisi,
      (SELECT COUNT(*) FROM nwh_jamaah j WHERE j.agen_id = a.id) as jamaah,
      (SELECT COUNT(*) FROM nwh_jamaah j WHERE j.agen_id = a.id AND j.status = 'closed') as akad,
      COALESCE(o.total_omzet, 0) as total_omzet,
      (COALESCE(o.total_omzet, 0) / 1000000) as point_reward,
      0 as growth -- Growth bisa dihitung lebih lanjut jika diperlukan
    FROM nwh_agents a
    LEFT JOIN nwh_komisi k ON a.id = k.agen_id
    LEFT JOIN nwh_agen_omzet o ON a.id = o.agen_id
    WHERE a.status != 'inactive'
    GROUP BY a.id
    ORDER BY komisi DESC, point_reward DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      console.error('Error fetching leaderboard:', err);
      return res.status(500).json({ message: 'Gagal mengambil data papan peringkat', error: err.message });
    }
    
    // Calculate precise points by subtracting used points if needed, but for simplicity we'll just use total_omzet / 1jt
    // Or we could fetch used points from nwh_reward_requests
    const finalData = rows.map(r => ({
      ...r,
      point_reward: Math.floor(r.point_reward)
    }));

    res.json(finalData);
  });
});

module.exports = router;
