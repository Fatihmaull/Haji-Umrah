const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const db = require('../db');
const { authenticateToken, JWT_SECRET } = require('../middleware/auth');
const { logAudit } = require('../utils/audit');
const { encrypt, decrypt } = require('../utils/crypto');

// Helper untuk menghasilkan referral code acak & unik
function generateReferralCode() {
  return 'REF-' + crypto.randomBytes(3).toString('hex').toUpperCase();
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

        const token = jwt.sign(
          { id: user.id, email: user.email, role: user.role, agent_id: agent ? agent.id : null },
          JWT_SECRET,
          { expiresIn: '2h' } // Session expiry ketat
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
    } else {
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '2h' }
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

module.exports = router;
