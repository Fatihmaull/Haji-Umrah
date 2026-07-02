const db = require('../db');
const crypto = require('crypto');

/**
 * Mencatat kejadian audit trail secara permanen (immutable) ke database
 * @param {string|null} userId ID User yang melakukan aksi (null jika guest)
 * @param {string} action Kategori aksi (misal: 'USER_LOGIN', 'AGENT_REGISTER', 'JAMAAH_CREATE')
 * @param {string} details Deskripsi lengkap mengenai perubahan atau tindakan yang dilakukan
 * @param {string} ipAddress Alamat IP asal permintaan
 */
function logAudit(userId, action, details, ipAddress) {
  const auditId = crypto.randomUUID();
  
  db.run(
    `INSERT INTO audit_trails (id, user_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?)`,
    [auditId, userId || null, action, details, ipAddress || '127.0.0.1'],
    (err) => {
      if (err) {
        console.error('Gagal mencatat log audit trail:', err.message);
      } else {
        console.log(`[AUDIT TRAIL] [${action}] User: ${userId || 'Guest'} - Details: ${details}`);
      }
    }
  );
}

module.exports = { logAudit };
