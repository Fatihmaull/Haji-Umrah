const jwt = require('jsonwebtoken');

// Wajib di-set via environment. Tidak ada fallback hardcoded (celah keamanan).
// Validasi fail-fast juga dilakukan di server.js saat boot.
const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
  throw new Error('FATAL: JWT_SECRET tidak di-set. Set variabel environment JWT_SECRET sebelum menjalankan server.');
}

// Masa berlaku token seragam untuk semua jalur login (single source of truth).
const TOKEN_EXPIRY = process.env.JWT_EXPIRY || '24h';

/**
 * Menandatangani JWT dengan secret & masa berlaku standar aplikasi.
 * Semua endpoint yang menerbitkan token WAJIB memakai helper ini agar
 * secret, masa berlaku, dan bentuk payload konsisten di seluruh sistem.
 * @param {object} payload minimal { id, email, role }, opsional { agent_id, jamaah_id }
 */
function signToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

/**
 * Middleware untuk autentikasi token JWT
 */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  // Dukung dua format: "Bearer <token>" (REST kustom) dan "<token>" mentah (PocketBase SDK)
  let token = null;
  if (authHeader) {
    token = authHeader.startsWith('Bearer ')
      ? authHeader.slice(7).trim()
      : authHeader.trim();
  }

  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak: Token tidak ditemukan' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Akses ditolak: Token tidak valid atau kedaluwarsa' });
    }
    // Normalisasi payload lama: sebagian token diterbitkan dengan klaim `userId`.
    // Seluruh route membaca `req.user.id`, jadi petakan agar konsisten.
    if (user && user.id == null && user.userId != null) {
      user.id = user.userId;
    }
    req.user = user;
    next();
  });
}

/**
 * Middleware untuk validasi RBAC (Role-Based Access Control)
 * @param {string[]} allowedRoles Array berisi role yang diperbolehkan mengakses endpoint
 */
function authorizeRoles(allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Akses ditolak: Tidak terautentikasi' });
    }
    
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Akses ditolak: Anda tidak memiliki wewenang' });
    }
    
    next();
  };
}

// Shorthand aliases for cleaner route imports
const requireAuth = authenticateToken;
const requireAdmin = (req, res, next) => {
  authenticateToken(req, res, () => {
    if (!req.user) return res.status(401).json({ message: 'Tidak terautentikasi' });
    if (!['super_admin', 'admin', 'operasional', 'finance'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Akses ditolak: hanya admin, operasional, atau finance' });
    }
    next();
  });
};

const requireRole = authorizeRoles;

module.exports = {
  authenticateToken,
  authorizeRoles,
  requireAuth,
  requireAdmin,
  requireRole,
  signToken,
  JWT_SECRET
};
