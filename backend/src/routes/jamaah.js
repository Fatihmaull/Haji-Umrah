const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const db = require('../db');
const { encrypt, decrypt } = require('../utils/crypto');
const { authenticateToken, authorizeRoles } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { sendNotification } = require('../utils/emailService');

/**
 * @route POST /api/jamaah/register
 * @desc Pendaftaran Jamaah baru secara mandiri (bisa via referral link agen)
 */
router.post('/register', (req, res) => {
  const { full_name, phone_number, email, identity_number, referral_code, paket } = req.body;
  const ip = req.ip || req.connection.remoteAddress;

  if (!full_name || !phone_number) {
    return res.status(400).json({ message: 'Nama lengkap dan nomor telepon wajib diisi' });
  }

  // Enkripsi data PII (Identity Number / KTP) sebelum disimpan ke DB (at rest encryption)
  const encryptedIdNum = identity_number ? encrypt(identity_number) : null;
  const jamaahId = crypto.randomUUID();
  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  // Helper untuk melakukan pendaftaran
  const createJamaahRecord = (agentId) => {
    // Ambil harga paket
    db.get('SELECT harga FROM nwh_paket WHERE nama_paket = ? OR nama = ?', [paket, paket], (pErr, pRow) => {
      const hargaPaket = pRow ? pRow.harga : 0;

      // Generate NUP sequential
      const currentYear = new Date().getFullYear();
      db.get(
        "SELECT COUNT(*) as count FROM nwh_jamaah WHERE nup LIKE ?",
        [`NUP-${currentYear}-%`],
        (nupErr, nupRow) => {
          const nextNum = (nupRow ? nupRow.count : 0) + 1;
          const paddedNum = String(nextNum).padStart(4, '0');
          const generatedNup = `NUP-${currentYear}-${paddedNum}`;

            db.run(
              `INSERT INTO nwh_jamaah (
                id, nama, telepon, email, nik, agen_id, status, status_jamaah, 
                status_pembayaran, status_kesiapan, status_logistik, 
                paket, harga_paket, nominal, tanggal_pendaftaran, nup
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                jamaahId, full_name, phone_number, email || null, encryptedIdNum, agentId || null, 
                'Baru', 'Baru', 'Pending', '0', 'Belum Siap', 
                paket || 'Umrah Standar', hargaPaket, hargaPaket, now, generatedNup
              ],
              function(err) {
                if (err) {
                  return res.status(500).json({ message: 'Gagal melakukan pendaftaran jamaah', error: err.message });
                }

                // Auto-create prospek_akad record
                const prospekId = crypto.randomUUID();
                db.run(
                  `INSERT INTO prospek_akad (id, nama, email, telepon, paket, status, status_pipeline, agen_id, jamaah_id, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                  [prospekId, full_name, email || null, phone_number, paket || 'Umrah Standar', 'akad', 'akad', agentId || null, jamaahId, now, now],
                  (prospErr) => {
                    if (prospErr) console.error('Failed to auto-create prospek:', prospErr.message);
                  }
                );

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

              // Kirim Notifikasi Email
              sendNotification(
                'pendaftaran_jamaah',
                'Pendaftaran Jamaah Baru',
                `<h3>Pendaftaran Jamaah Baru Berhasil</h3>
                 <p>Telah terdaftar jamaah baru di sistem:</p>
                 <ul>
                   <li><strong>Nama Lengkap:</strong> ${full_name}</li>
                   <li><strong>Nomor Telepon:</strong> ${phone_number}</li>
                   <li><strong>Email:</strong> ${email || '-'}</li>
                   <li><strong>Pilihan Paket:</strong> ${paket || 'Umrah Standar'}</li>
                   <li><strong>Harga Paket:</strong> Rp ${new Intl.NumberFormat('id-ID').format(hargaPaket)}</li>
                   <li><strong>NUP:</strong> ${generatedNup}</li>
                   <li><strong>Referral Agen:</strong> ${agentId ? 'Referral Code: ' + referral_code : 'Pendaftaran Langsung'}</li>
                   <li><strong>Waktu Pendaftaran:</strong> ${new Date().toLocaleString('id-ID')}</li>
                 </ul>`
              );

              // In-App Notification (Notifikasi Sistem)
              // Notifikasi untuk Operasional/Admin
              const adminNotifId = crypto.randomUUID();
              db.run(`
                INSERT INTO nwh_notifications (id, role, title, message, type, link)
                VALUES (?, ?, ?, ?, ?, ?)
              `, [adminNotifId, 'operasional', 'Jamaah Baru Mendaftar', `Jamaah ${full_name} (${generatedNup}) baru saja mendaftar.`, 'info', `/admin/jamaah`]);

              // Notifikasi untuk Agen (jika via referral)
              if (agentId) {
                // Cari user_id dari nwh_agents untuk dikirim notifikasi
                db.get('SELECT user_id FROM nwh_agents WHERE id = ?', [agentId], (err, agentRow) => {
                  if (agentRow && agentRow.user_id) {
                    const agentNotifId = crypto.randomUUID();
                    db.run(`
                      INSERT INTO nwh_notifications (id, user_id, title, message, type, link)
                      VALUES (?, ?, ?, ?, ?, ?)
                    `, [agentNotifId, agentRow.user_id, 'Prospek Jamaah Baru', `Jamaah ${full_name} mendaftar menggunakan referral Anda.`, 'success', `/jamaah-dashboard`]);
                  }
                });
              }

              return res.status(201).json({
                message: 'Pendaftaran Anda berhasil disimpan! Tim operasional kami akan segera menghubungi Anda.',
                jamaah_id: jamaahId,
                nup: generatedNup
              });
            }
          );
        }
      );
    });
  };

  // Jika ada referral_code, cari agennya dahulu untuk mengunci referral (Referral Locking)
  if (referral_code) {
    db.get('SELECT id, kyc_status FROM nwh_agents WHERE referral_code = ?', [referral_code], (err, agent) => {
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
router.get('/list', authenticateToken, authorizeRoles(['super_admin', 'admin', 'operasional', 'finance']), (req, res) => {
  const query = `
    SELECT j.*, j.nama as full_name, j.telepon as phone_number, j.nik as identity_number,
           a.referral_code, u.full_name as agent_name 
    FROM nwh_jamaah j
    LEFT JOIN nwh_agents a ON j.agen_id = a.id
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
  db.get('SELECT * FROM nwh_jamaah WHERE id = ?', [jamaahId], (err, jamaah) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!jamaah) return res.status(404).json({ message: 'Jamaah tidak ditemukan' });

    const oldStatus = jamaah.status;
    if (oldStatus === status) {
      return res.json({ message: 'Status tidak berubah', jamaah });
    }

    db.serialize(() => {
      // 1. Update status jamaah
      db.run(
        `UPDATE nwh_jamaah SET status = ? WHERE id = ?`,
        [status, jamaahId],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Gagal memperbarui status', error: err.message });
          }

          logAudit(
            req.user.id, 
            'JAMAAH_STATUS_UPDATE', 
            `Mengubah status jamaah ${jamaah.nama} dari '${oldStatus}' menjadi '${status}'`, 
            ip
          );

          // 2. Logging audit only, commission is generated based on payment updates.
          if (status === 'closed') {
            logAudit('SYSTEM', 'JAMAAH_CLOSED', `Jamaah ${jamaah.nama} telah closed/selesai.`, '127.0.0.1');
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
  db.get('SELECT a.*, u.full_name, u.email FROM nwh_agents a JOIN users u ON a.user_id = u.id WHERE a.id = ?', [agentId], (err, agent) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!agent) return res.status(404).json({ message: 'Agen tidak ditemukan' });

    db.run(
      `UPDATE nwh_agents SET kyc_status = ? WHERE id = ?`,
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
router.get('/agents/list', authenticateToken, authorizeRoles(['super_admin', 'admin', 'operasional', 'finance']), (req, res) => {
  const query = `
    SELECT a.*, u.full_name, u.email, 
      (SELECT COUNT(*) FROM nwh_jamaah WHERE agen_id = a.id) as total_leads,
      (SELECT COUNT(*) FROM nwh_jamaah WHERE agen_id = a.id AND status = 'closed') as closing_leads
    FROM nwh_agents a
    JOIN users u ON a.user_id = u.id
    ORDER BY a.created_at DESC
  `;

  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    const processedRows = rows.map(row => {
      let decryptedId = row.ktp ? decrypt(row.ktp) : null;
      let maskedId = null;

      if (decryptedId) {
        if (decryptedId.length > 6) {
          maskedId = decryptedId.slice(0, 6) + '*'.repeat(decryptedId.length - 10) + decryptedId.slice(-4);
        } else {
          maskedId = '******';
        }
      }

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
