const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('../db');
const { authenticateToken, signToken } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { encrypt, decrypt } = require('../utils/crypto');
const { sendNotification } = require('../utils/emailService');

// Helper untuk menghasilkan referral code acak & unik
function generateReferralCode() {
  return 'REF-' + crypto.randomBytes(3).toString('hex').toUpperCase();
}

// (Memo 8) Validasi kekuatan password minimal. Kembalikan pesan error atau null.
const MIN_PASSWORD_LENGTH = 8;
function validatePassword(pw) {
  if (!pw || String(pw).length < MIN_PASSWORD_LENGTH) {
    return `Password minimal ${MIN_PASSWORD_LENGTH} karakter.`;
  }
  return null;
}

/**
 * @route POST /api/auth/register-agent
 * @desc Pendaftaran Agen mandiri + buat profil agen baru
 */
router.post('/register-agent', (req, res) => {
  const { email, password, full_name, identity_number } = req.body;
  const ip = req.ip || req.connection.remoteAddress;

  if (!email || !password || !full_name) {
    return res.status(400).json({ message: 'Harap isi semua kolom wajib' });
  }
  const pwErr = validatePassword(password);
  if (pwErr) return res.status(400).json({ message: pwErr });

  // Cek apakah email sudah terdaftar
  db.get('SELECT id FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (user) {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }

    const userId = crypto.randomUUID();
    const agentId = crypto.randomUUID();
    const referralCode = generateReferralCode();
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const role = 'agent';

    // Transaksi manual di SQLite dengan serialization
    db.serialize(() => {
      // 1. Insert ke tabel users
      db.run(
        `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
        [userId, email, passwordHash, full_name, role],
        function(err) {
          if (err) {
            return res.status(500).json({ message: 'Gagal membuat user', error: err.message });
          }

          // 2. Insert ke tabel nwh_agents
          const encryptedIdentityNumber = identity_number ? encrypt(identity_number) : null;
          db.run(
            `INSERT INTO nwh_agents (id, user_id, nama, email, referral_code, kyc_status, ktp, fee_percentage, status, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [userId, userId, full_name, email, referralCode, 'pending', encryptedIdentityNumber, 0.05, 'Pending', 'pending'],
            function(err) {
              if (err) {
                // Rollback manual (hapus user yang baru dibuat jika agen gagal)
                db.run('DELETE FROM users WHERE id = ?', [userId]);
                return res.status(500).json({ message: 'Gagal membuat profil agen', error: err.message });
              }

              // 3. Catat audit trail
              logAudit(userId, 'AGENT_REGISTER', `Agen baru terdaftar: ${full_name} (${email}), Referral Code: ${referralCode}`, ip);

              return res.status(201).json({
                message: 'Pendaftaran Agen berhasil! Akun Anda sedang menunggu verifikasi KYC.',
                user: {
                  id: userId,
                  email,
                  full_name,
                  role,
                  referral_code: referralCode
                }
              });
            }
          );
        }
      );
    });
  });
});

/**
 * @route POST /api/auth/register-jamaah
 * @desc Pendaftaran Jamaah mandiri + buat akun login
 */
router.post('/register-jamaah', (req, res) => {
  const { email, password, full_name, phone_number, identity_number, referral_code, paket, consent_syarat_ketentuan, consent_kebijakan_privasi, consent_kebenaran_data } = req.body;
  const ip = req.ip || req.connection.remoteAddress;

  if (!email || !password || !full_name || !phone_number) {
    return res.status(400).json({ message: 'Email, password, nama lengkap, dan nomor telepon wajib diisi' });
  }
  const pwErrJamaah = validatePassword(password);
  if (pwErrJamaah) return res.status(400).json({ message: pwErrJamaah });

  // Cek apakah email sudah terdaftar
  db.get('SELECT id FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (user) return res.status(400).json({ message: 'Email sudah terdaftar' });

    const userId = crypto.randomUUID();
    const jamaahId = crypto.randomUUID();
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);
    const role = 'jamaah';
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    const { encrypt } = require('../utils/crypto'); // ensure it's available

    // Cari agen_id dari referral_code jika ada
    let agentId = null;
    const processRegistration = (agentId) => {
      db.serialize(() => {
        // 1. Insert ke tabel users
        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [userId, email, passwordHash, full_name, role],
          function(err) {
            if (err) return res.status(500).json({ message: 'Gagal membuat user', error: err.message });

            // 2. Ambil harga paket
            db.get('SELECT harga FROM nwh_paket WHERE nama_paket = ? OR nama = ?', [paket, paket], (pErr, pRow) => {
              const hargaPaket = pRow ? pRow.harga : 0;
              const currentYear = new Date().getFullYear();

              // Ambil NUP tertinggi, BUKAN COUNT(*). Dengan COUNT, menghapus satu
              // jamaah membuat nomor berikutnya mundur dan menabrak NUP yang sudah
              // dipakai (terbukti di produksi: NUP-2026-0002 terpakai 2x).
              db.get("SELECT nup FROM nwh_jamaah WHERE nup LIKE ? ORDER BY nup DESC LIMIT 1", [`NUP-${currentYear}-%`], (nupErr, nupRow) => {
                const lastNum = nupRow && nupRow.nup ? parseInt(String(nupRow.nup).split('-').pop(), 10) : 0;
                const nextNum = (Number.isNaN(lastNum) ? 0 : lastNum) + 1;
                const paddedNum = String(nextNum).padStart(4, '0');
                const generatedNup = `NUP-${currentYear}-${paddedNum}`;
                const encryptedIdNum = identity_number ? encrypt(identity_number) : null;

                // 3. Insert ke nwh_jamaah
                db.run(
                  `INSERT INTO nwh_jamaah (
                    id, nama, telepon, email, nik, agen_id, user_id, status, status_jamaah, 
                    status_pembayaran, status_kesiapan, status_logistik, 
                    paket, harga_paket, nominal, tanggal_pendaftaran, nup,
                    temp_password, consent_syarat_ketentuan, consent_kebijakan_privasi, consent_kebenaran_data
                  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                  [
                    jamaahId, full_name, phone_number, email, encryptedIdNum, agentId, userId,
                    'Baru', 'Baru', 'Pending', '0', 'Belum Siap', 
                    paket || 'Umrah Standar', hargaPaket, hargaPaket, now, generatedNup,
                    password, consent_syarat_ketentuan ? 1 : 0, consent_kebijakan_privasi ? 1 : 0, consent_kebenaran_data ? 1 : 0
                  ],
                  function(err) {
                    if (err) {
                      db.run('DELETE FROM users WHERE id = ?', [userId]);
                      return res.status(500).json({ message: 'Gagal membuat profil jamaah', error: err.message });
                    }

                    // 4. Auto-create prospek_akad record
                    const prospekId = crypto.randomUUID();
                    db.run(
                      `INSERT INTO prospek_akad (id, nama, email, telepon, paket, status, status_pipeline, agen_id, jamaah_id, created_at, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                      [prospekId, full_name, email, phone_number, paket || 'Umrah Standar', 'akad', 'akad', agentId, jamaahId, now, now]
                    );

                    // 5. Catat audit trail
                    const { logAudit } = require('../utils/audit');
                    logAudit(userId, 'JAMAAH_REGISTER_MANDIRI', `Jamaah mandiri terdaftar: ${full_name} (${email})`, ip);

                    // 6. Notifikasi in-app untuk operasional (H4) — konsisten dengan /api/jamaah/register
                    const notifId = crypto.randomUUID();
                    db.run(
                      `INSERT INTO nwh_notifications (id, role, title, message, type, link)
                       VALUES (?, ?, ?, ?, ?, ?)`,
                      [notifId, 'operasional', 'Jamaah Baru Mendaftar', `Jamaah ${full_name} baru saja mendaftar mandiri.`, 'info', '/admin/jamaah']
                    );

                    // 7. Notifikasi email ke penerima terdaftar (nwh_email_config).
                    // Sebelumnya event 'pendaftaran_jamaah' ini hanya ada di rute
                    // /api/jamaah/register yang tidak dipakai frontend manapun — halaman
                    // /daftar sesungguhnya memanggil endpoint ini (register-jamaah).
                    sendNotification(
                      'pendaftaran_jamaah',
                      'Pendaftaran Jamaah Baru',
                      `<h3>Pendaftaran Jamaah Baru Berhasil</h3>
                       <p>Telah terdaftar jamaah baru secara mandiri di sistem:</p>
                       <ul>
                         <li><strong>Nama Lengkap:</strong> ${full_name}</li>
                         <li><strong>Nomor Telepon:</strong> ${phone_number}</li>
                         <li><strong>Email:</strong> ${email}</li>
                         <li><strong>Pilihan Paket:</strong> ${paket || 'Umrah Standar'}</li>
                         <li><strong>Harga Paket:</strong> Rp ${new Intl.NumberFormat('id-ID').format(hargaPaket)}</li>
                         <li><strong>NUP:</strong> ${generatedNup}</li>
                         <li><strong>Referral Agen:</strong> ${agentId ? 'Referral Code: ' + referral_code : 'Pendaftaran Langsung'}</li>
                         <li><strong>Waktu Pendaftaran:</strong> ${new Date().toLocaleString('id-ID')}</li>
                       </ul>`
                    );

                    const token = signToken(
                      { id: userId, email, role: 'jamaah', jamaah_id: jamaahId }
                    );

                    return res.status(201).json({
                      message: 'Pendaftaran Jamaah berhasil!',
                      token,
                      user: {
                        id: userId,
                        email,
                        full_name,
                        role,
                        jamaah_id: jamaahId
                      }
                    });
                  }
                );
              });
            });
          }
        );
      });
    };

    if (referral_code) {
      db.get('SELECT id FROM nwh_agents WHERE referral_code = ?', [referral_code], (err, row) => {
        if (row) agentId = row.id;
        processRegistration(agentId);
      });
    } else {
      processRegistration(null);
    }
  });
});

/**
 * @route POST /api/auth/login
 * @desc Login pengguna dan dapatkan JWT token
 */
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const ip = req.ip || req.connection.remoteAddress;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi' });
  }

  db.get('SELECT * FROM users WHERE email = ?', [email], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error', error: err.message });
    }
    if (!user) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }

    // Ambil referral_code & kyc_status jika user adalah agen
    if (user.role === 'agent') {
      db.get('SELECT id, referral_code, kyc_status, status, approval_status FROM nwh_agents WHERE user_id = ?', [user.id], (err, agent) => {
        if (err) {
          return res.status(500).json({ message: 'Database error', error: err.message });
        }

        if (agent) {
          if (agent.status === 'Inactive') {
            return res.status(403).json({ message: 'Akun Anda ditangguhkan (suspend) oleh admin. Akses tidak sah.' });
          }
          if (agent.approval_status === 'pending') {
            return res.status(403).json({ message: 'Akun Anda masih menunggu persetujuan (approval) dari admin.' });
          }
          if (agent.approval_status === 'Rejected') {
            return res.status(403).json({ message: 'Pendaftaran akun Anda telah ditolak oleh admin.' });
          }
        }

        const token = signToken(
          { id: user.id, email: user.email, role: user.role, agent_id: agent ? agent.id : null }
        );

        logAudit(user.id, 'USER_LOGIN', `Login berhasil (Role: ${user.role})`, ip);

        return res.json({
          token,
          user: {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
            agent_id: agent ? agent.id : null,
            referral_code: agent ? agent.referral_code : null,
            kyc_status: agent ? agent.kyc_status : null
          }
        });
      });
    } else if (user.role === 'jamaah') {
      db.get('SELECT id FROM nwh_jamaah WHERE user_id = ?', [user.id], (err, jamaah) => {
        if (err) return res.status(500).json({ message: 'Database error', error: err.message });
        
        const token = signToken(
          { id: user.id, email: user.email, role: user.role, jamaah_id: jamaah ? jamaah.id : null }
        );

        logAudit(user.id, 'USER_LOGIN', `Login berhasil (Role: jamaah)`, ip);

        return res.json({
          token,
          user: {
            id: user.id,
            email: user.email,
            full_name: user.full_name,
            role: user.role,
            jamaah_id: jamaah ? jamaah.id : null
          }
        });
      });
    } else {
      // Role lain (admin, finance, dll)
      const token = signToken(
        { id: user.id, email: user.email, role: user.role }
      );

      logAudit(user.id, 'USER_LOGIN', `Login berhasil (Role: ${user.role})`, ip);

      return res.json({
        token,
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role
        }
      });
    }
  });
});

/**
 * @route GET /api/auth/me
 * @desc Mendapatkan info user saat ini berdasarkan token JWT
 */
router.get('/me', authenticateToken, (req, res) => {
  db.get('SELECT id, email, full_name, role, created_at FROM users WHERE id = ?', [req.user.id], (err, user) => {
    if (err) {
      return res.status(500).json({ message: 'Database error' });
    }
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan' });
    }

    if (user.role === 'agent') {
      db.get('SELECT id as agent_id, referral_code, kyc_status, ktp as identity_number, fee_percentage FROM nwh_agents WHERE user_id = ?', [user.id], (err, agent) => {
        if (err) return res.status(500).json({ message: 'Database error' });
        if (agent) {
          agent.identity_number = decrypt(agent.identity_number);
          agent.commission_type = 'flat';
          agent.commission_rate = agent.fee_percentage || 0.05;
          agent.commission_flat = 1500000;
        }
        return res.json({
          ...user,
          agent: agent || null
        });
      });
    } else {
      return res.json(user);
    }
  });
});

/**
 * @route PUT /api/auth/change-password
 * @desc Mengubah password pengguna sendiri (harus login)
 */
router.put('/change-password', authenticateToken, (req, res) => {
  const { old_password, new_password } = req.body;
  const userId = req.user.id || req.user.userId;

  if (!old_password || !new_password) {
    return res.status(400).json({ message: 'Password lama dan baru harus diisi' });
  }
  const pwErrChange = validatePassword(new_password);
  if (pwErrChange) return res.status(400).json({ message: pwErrChange });

  db.get('SELECT password_hash FROM users WHERE id = ?', [userId], (err, user) => {
    if (err) return res.status(500).json({ message: 'Database error', error: err.message });
    if (!user) return res.status(404).json({ message: 'Pengguna tidak ditemukan' });

    const isMatch = bcrypt.compareSync(old_password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Password lama salah' });
    }

    const salt = bcrypt.genSaltSync(10);
    const newHash = bcrypt.hashSync(new_password, salt);

    db.run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, userId], function(uErr) {
      if (uErr) return res.status(500).json({ message: 'Gagal memperbarui password', error: uErr.message });

      db.run('UPDATE nwh_agents SET temp_password = ? WHERE user_id = ?', [new_password, userId]);
      db.run('UPDATE nwh_jamaah SET temp_password = ? WHERE user_id = ?', [new_password, userId]);

      logAudit(userId, 'USER_PASSWORD_CHANGE', 'Password berhasil diubah oleh pengguna', req.ip || '127.0.0.1');
      return res.json({ message: 'Password Anda berhasil diperbarui.' });
    });
  });
});

const { sendEmail } = require('../utils/emailService');

/**
 * @route POST /api/auth/forgot-password
 * @desc Mengirimkan email pemulihan sandi
 */
router.post('/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: 'Email wajib diisi' });

  db.get('SELECT id, full_name FROM users WHERE email = ?', [email], (err, user) => {
    if (err) return res.status(500).json({ message: 'Database error' });
    if (!user) {
      // Return 200 to prevent user enumeration
      return res.json({ message: 'Jika email Anda terdaftar, instruksi reset password telah dikirim.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = new Date(Date.now() + 3600000).toISOString().replace('T', ' ').substring(0, 19); // 1 hour expiration
    const tokenId = crypto.randomUUID();

    db.run(
      `INSERT INTO nwh_password_reset_tokens (id, user_id, token, expires_at) VALUES (?, ?, ?, ?)`,
      [tokenId, user.id, token, expiresAt],
      async (tErr) => {
        if (tErr) return res.status(500).json({ message: 'Gagal menghasilkan token reset' });

        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
        const resetLink = `${frontendUrl}/reset-password?token=${token}`;

        await sendEmail(
          email,
          'Atur Ulang Kata Sandi Anda',
          `<h3>Permintaan Atur Ulang Kata Sandi</h3>
           <p>Halo ${user.full_name},</p>
           <p>Kami menerima permintaan untuk mengatur ulang kata sandi akun Anda. Klik tombol di bawah ini untuk melanjutkan:</p>
           <p><a href="${resetLink}" style="display:inline-block;background:#0f172a;color:#ffffff;padding:10px 20px;text-decoration:none;border-radius:5px;font-weight:bold;">Atur Ulang Kata Sandi</a></p>
           <p>Atau salin tautan berikut ke browser Anda:</p>
           <p>${resetLink}</p>
           <p>Tautan ini hanya berlaku selama 1 jam. Jika Anda tidak merasa melakukan permintaan ini, silakan abaikan email ini.</p>`
        );

        logAudit(user.id, 'PASSWORD_RESET_REQUESTED', `Permintaan reset password dikirim ke ${email}`, req.ip || '127.0.0.1');
        return res.json({ message: 'Jika email Anda terdaftar, instruksi reset password telah dikirim.' });
      }
    );
  });
});

/**
 * @route POST /api/auth/reset-password
 * @desc Mengubah password berdasarkan token pemulihan
 */
router.post('/reset-password', (req, res) => {
  const { token, new_password } = req.body;
  if (!token || !new_password) {
    return res.status(400).json({ message: 'Token dan password baru wajib disertakan' });
  }
  const pwErrReset = validatePassword(new_password);
  if (pwErrReset) return res.status(400).json({ message: pwErrReset });

  const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

  db.get(
    `SELECT * FROM nwh_password_reset_tokens WHERE token = ? AND expires_at > ? AND used = 0`,
    [token, now],
    (err, tokenRow) => {
      if (err) return res.status(500).json({ message: 'Database error' });
      if (!tokenRow) return res.status(400).json({ message: 'Token tidak valid atau telah kedaluwarsa' });

      const userId = tokenRow.user_id;
      const salt = bcrypt.genSaltSync(10);
      const newHash = bcrypt.hashSync(new_password, salt);

      db.serialize(() => {
        db.run('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, userId]);
        db.run('UPDATE nwh_agents SET temp_password = ? WHERE user_id = ?', [new_password, userId]);
        db.run('UPDATE nwh_jamaah SET temp_password = ? WHERE user_id = ?', [new_password, userId]);
        db.run('UPDATE nwh_password_reset_tokens SET used = 1 WHERE id = ?', [tokenRow.id]);

        logAudit(userId, 'PASSWORD_RESET_COMPLETED', 'Password berhasil diatur ulang via token', req.ip || '127.0.0.1');
        return res.json({ message: 'Password Anda berhasil diperbarui. Silakan login kembali.' });
      });
    }
  );
});

module.exports = router;
