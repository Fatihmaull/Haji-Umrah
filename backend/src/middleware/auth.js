const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'haji-umrah-jwt-secret-98765';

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
  JWT_SECRET
};
