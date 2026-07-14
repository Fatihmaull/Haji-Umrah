const crypto = require('crypto');

// Wajib di-set via environment. Tidak ada fallback hardcoded — kalau kosong,
// enkripsi NIK/KTP jadi ilusi (bisa didekripsi siapa pun yang punya source code).
const keySecret = process.env.ENCRYPTION_KEY;
if (!keySecret) {
  throw new Error('FATAL: ENCRYPTION_KEY tidak di-set. Set variabel environment ENCRYPTION_KEY (minimal 16 karakter) sebelum menjalankan server.');
}
if (keySecret.length < 16) {
  throw new Error('FATAL: ENCRYPTION_KEY terlalu pendek. Gunakan minimal 16 karakter (disarankan 32).');
}
// Salt tetap konstan agar data lama tetap bisa didekripsi; JANGAN diubah di production.
const ENCRYPTION_KEY = crypto.scryptSync(keySecret, 'salt-haji-umrah', 32);
const ALGORITHM = 'aes-256-cbc';
const IV_LENGTH = 16;

/**
 * Enkripsi teks menggunakan AES-256-CBC
 * @param {string} text Teks biasa yang ingin dienkripsi
 * @returns {string} Hasil enkripsi dengan format iv:encryptedtext dalam hex
 */
function encrypt(text) {
  if (!text) return null;
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

/**
 * Dekripsi teks hasil enkripsi AES-256-CBC
 * @param {string} text Teks terenkripsi dengan format iv:encryptedtext
 * @returns {string} Teks asli hasil dekripsi
 */
function decrypt(text) {
  if (!text) return null;
  const textParts = text.split(':');
  if (textParts.length !== 2 || textParts[0].length !== 32) {
    return text;
  }
  try {
    const iv = Buffer.from(textParts.shift(), 'hex');
    const encryptedText = Buffer.from(textParts.join(':'), 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return decrypted;
  } catch (error) {
    console.error('Dekripsi gagal:', error.message);
    return '[ENCRYPTED_DATA_DECRYPTION_FAILED]';
  }
}

module.exports = {
  encrypt,
  decrypt
};
