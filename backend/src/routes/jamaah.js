const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const db = require('../db');
const { encrypt, decrypt } = require('../utils/crypto');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');

/**
 * @route POST /api/jamaah/register
 * @desc Pendaftaran Jamaah baru secara mandiri (bisa via referral link agen)
 */
router.post('/register', (req, res) => {
  const { full_name, phone_number, email, identity_number, referral_code } = req.body;
  const ip = req.ip || req.connection.remoteAddress;

  if (!full_name || !phone_number) {
    return res.status(400).json({ message: 'Nama lengkap dan nomor telepon wajib diisi' });
  }

  // Enkripsi data PII (Identity Number / KTP) sebelum disimpan ke DB (at rest encryption)
  const encryptedIdNum = identity_number ? encrypt(identity_number) : null;
  const jamaahId = crypto.randomUUID();

  // Helper untuk melakukan pendaftaran
  const createJamaahRecord = (agentId) => {
    db.run(
      `INSERT INTO jamaah (id, full_name, phone_number, email, identity_number, referred_by_agent_id, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [jamaahId, full_name, phone_number, email || null, encryptedIdNum, agentId || null, 'new'],
      function(err) {
        if (err) {
          return res.status(500).json({ message: 'Gagal melakukan pendaftaran jamaah', error: err.message });
        }

        // Catat Audit Trail
        const referralDetails = agentId 
          ? `via Referral Agen ID: ${agentId} (Referral Code: ${referral_code})` 
          : 'secara langsung (Tanpa Referral)';
        logAudit(
          null, 
          'JAMAAH_REGISTER', 
          `Pendaftaran jamaah baru: ${full_name} (${phone_number}) ${referralDetails}`, 
          ip
        );

        return res.status(201).json({
          message: 'Pendaftaran Anda berhasil disimpan! Tim operasional kami akan segera menghubungi Anda.',
          jamaah_id: jamaahId
        });
      }
    );
  };

  // Jika ada referral_code, cari agennya dahulu untuk mengunci referral (Referral Locking)
  if (referral_code) {
    db.get('SELECT id, kyc_status FROM agents WHERE referral_code = ?', [referral_code], (err, agent) => {
      if (err) {
        return res.status(500).json({ message: 'Database error', error: err.message });
      }
      if (!agent) {
        // Jika referral_code tidak ditemukan, daftarkan tanpa referral (tetap biarkan pendaftaran sukses)
        return createJamaahRecord(null);
      }
      // Ditemukan agen pengujung
      createJamaahRecord(agent.id);
    });
  } else {
    createJamaahRecord(null);
  }
});

/**
 * @route GET /api/jamaah/list
 * @desc Mendapatkan seluruh daftar jamaah (Hanya untuk Super Admin, Operasional, Finance)
 */
router.get('/list', authenticateToken, authorizeRoles(['super_admin', 'operasional', 'finance']), (req, res) => {
  const query = `
    SELECT j.*, a.referral_code, u.full_name as agent_name 
    FROM jamaah j
    LEFT JOIN agents a ON j.referred_by_agent_id = a.id
    LEFT JOIN users u ON a.user_id = u.id
    ORDER BY j.created_at DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }

    // Dekripsi PII (identity_number) dan lakukan partial masking demi keamanan data (Data Protection)
    const processedRows = rows.map(row => {
      let decryptedId = null;
      let maskedId = null;
      
      if (row.identity_number) {
        decryptedId = decrypt(row.identity_number);
        // Masking: 32731******0002
        if (decryptedId && decryptedId.length > 6) {
          maskedId = decryptedId.slice(0, 6) + '*'.repeat(decryptedId.length - 10) + decryptedId.slice(-4);
        } else {
          maskedId = '******';
        }
      }

      // Hanya Super Admin & Operasional yang bisa melihat NIK secara utuh, Finance melihat yang di-masking
      return {
        ...row,
        identity_number: (req.user.role === 'super_admin' || req.user.role === 'operasional') ? decryptedId : maskedId,
        identity_number_masked: maskedId
      };
    });

    return res.json(processedRows);
  });
});

/**
 * @route PUT /api/jamaah/:id/status
 * @desc Mengubah status progress jamaah (Pipeline Leads CRM) & Trigger kalkulasi komisi otomatis
 */
router.put('/:id/status', authenticateToken, authorizeRoles(['super_admin', 'operasional']), (req, res) => {
  const jamaahId = req.params.id;
  const { status } = req.body; // new, contacted, doc_review, payment, closed, canceled
  const ip = req.ip || req.connection.remoteAddress;

  if (!status) {
    return res.status(400).json({ message: 'Status baru wajib disertakan' });
  }

  // Cari data jamaah saat ini untuk mengetahui agen perujuk
  db.get('SELECT * FROM jamaah WHERE id = ?', [jamaahId], (err, jamaah) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!jamaah) return res.status(404).json({ message: 'Jamaah tidak ditemukan' });

    const oldStatus = jamaah.status;
    if (oldStatus === status) {
      return res.json({ message: 'Status tidak berubah', jamaah });
    }

    db.serialize(() => {
      // 1. Update status jamaah
      db.run(
        `UPDATE jamaah SET status = ? WHERE id = ?`,
        [status, jamaahId],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Gagal memperbarui status', error: err.message });
          }

          logAudit(
            req.user.id, 
            'JAMAAH_STATUS_UPDATE', 
            `Mengubah status jamaah ${jamaah.full_name} dari '${oldStatus}' menjadi '${status}'`, 
            ip
          );

          // 2. Jika status berubah menjadi 'closed' (closing penjualan paket) dan ada agen perujuk
          if (status === 'closed' && jamaah.referred_by_agent_id) {
            const agentId = jamaah.referred_by_agent_id;

            // Cari konfigurasi komisi agen
            db.get('SELECT * FROM agents WHERE id = ?', [agentId], (err, agent) => {
              if (err || !agent) {
                console.error('Gagal mengambil data agen untuk komisi:', err ? err.message : 'Not Found');
                return;
              }

              // Kalkulasi nominal komisi
              let commissionAmount = 0;
              if (agent.commission_type === 'flat') {
                commissionAmount = agent.commission_flat; // default Rp 1.500.000
              } else {
                // Asumsi harga paket default untuk kalkulasi persentase adalah Rp 35.000.000 (jika memakai rate)
                const ASSUMED_PACKAGE_PRICE = 35000000;
                commissionAmount = ASSUMED_PACKAGE_PRICE * agent.commission_rate;
              }

              // Cek apakah komisi untuk jamaah ini sudah pernah dicatat (mencegah duplikasi komisi)
              db.get('SELECT id FROM commissions WHERE agent_id = ? AND jamaah_id = ?', [agentId, jamaahId], (err, comm) => {
                if (!comm) {
                  const commissionId = crypto.randomUUID();
                  db.run(
                    `INSERT INTO commissions (id, agent_id, jamaah_id, amount, payout_status) VALUES (?, ?, ?, ?, ?)`,
                    [commissionId, agentId, jamaahId, commissionAmount, 'unpaid'],
                    function(err) {
                      if (err) {
                        console.error('Gagal mencatat komisi agen:', err.message);
                      } else {
                        logAudit(
                          'SYSTEM', 
                          'COMMISSION_GENERATED', 
                          `Komisi otomatis dihasilkan untuk Agen ID: ${agentId} sebesar Rp ${commissionAmount.toLocaleString('id-ID')} atas closing jamaah ${jamaah.full_name}`, 
                          '127.0.0.1'
                        );
                      }
                    }
                  );
                }
              });
            });
          }

          return res.json({
            message: `Status jamaah berhasil diubah menjadi '${status}'.`,
            jamaah_id: jamaahId,
            new_status: status
          });
        }
      );
    });
  });
});

/**
 * @route PUT /api/jamaah/agents/:id/kyc-verify
 * @desc Memverifikasi KYC agen (Hanya Super Admin & Operasional)
 */
router.put('/agents/:id/kyc-verify', authenticateToken, authorizeRoles(['super_admin', 'operasional']), (req, res) => {
  const agentId = req.params.id;
  const { kyc_status } = req.body; // verified, rejected
  const ip = req.ip || req.connection.remoteAddress;

  if (!kyc_status || !['verified', 'rejected'].includes(kyc_status)) {
    return res.status(400).json({ message: 'Status KYC tidak valid (verified/rejected)' });
  }

  // Dapatkan info user agen dahulu
  db.get('SELECT a.*, u.full_name, u.email FROM agents a JOIN users u ON a.user_id = u.id WHERE a.id = ?', [agentId], (err, agent) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!agent) return res.status(404).json({ message: 'Agen tidak ditemukan' });

    db.run(
      `UPDATE agents SET kyc_status = ? WHERE id = ?`,
      [kyc_status, agentId],
      function(err) {
        if (err) return res.status(500).json({ message: 'Gagal memverifikasi KYC agen', error: err.message });

        logAudit(
          req.user.id, 
          'AGENT_KYC_VERIFICATION', 
          `Status KYC Agen ${agent.full_name} (${agent.email}) diubah menjadi '${kyc_status}'`, 
          ip
        );

        return res.json({
          message: `Status KYC Agen berhasil diperbarui menjadi ${kyc_status}`,
          agent_id: agentId,
          kyc_status
        });
      }
    );
  });
});

/**
 * @route GET /api/jamaah/agents/list
 * @desc Mendapatkan seluruh daftar agen untuk panel Admin (Hanya Super Admin, Operasional, Finance)
 */
router.get('/agents/list', authenticateToken, authorizeRoles(['super_admin', 'operasional', 'finance']), (req, res) => {
  const query = `
    SELECT a.*, u.full_name, u.email, 
      (SELECT COUNT(*) FROM jamaah WHERE referred_by_agent_id = a.id) as total_leads,
      (SELECT COUNT(*) FROM jamaah WHERE referred_by_agent_id = a.id AND status = 'closed') as closing_leads
    FROM agents a
    JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    const processedRows = rows.map(row => ({
      ...row,
      identity_number: decrypt(row.identity_number)
    }));
    return res.json(processedRows);
  });
});

/**
 * @route GET /api/jamaah/audit-logs
 * @desc Mendapatkan seluruh catatan audit trail system (Hanya untuk Super Admin - Prinsip GRC)
 */
router.get('/audit-logs', authenticateToken, authorizeRoles(['super_admin']), (req, res) => {
  const query = `
    SELECT a.*, u.full_name, u.email, u.role
    FROM audit_trails a
    LEFT JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    return res.json(rows);
  });
});

module.exports = router;
