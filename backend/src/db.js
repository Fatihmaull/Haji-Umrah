const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = process.env.DATABASE_PATH ? path.resolve(process.env.DATABASE_PATH) : path.resolve(__dirname, '../haji_umrah.db');
const schemaPath = path.resolve(__dirname, '../schema.sql');

// Pastikan direktori induk untuk database file sudah terbentuk (menghindari SQLITE_CANTOPEN di production)
try {
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
} catch (dirError) {
  console.error('Peringatan: Gagal membuat folder database secara otomatis:', dirError.message);
  console.error('Pastikan lokasi DATABASE_PATH dapat ditulis oleh aplikasi Node.');
}

// Cek apakah database baru dibuat
const dbExists = fs.existsSync(dbPath);

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Gagal menghubungkan ke database SQLite:', err.message);
  } else {
    console.log('Terhubung ke database SQLite di:', dbPath);
    if (!dbExists) {
      console.log('Menginisialisasi skema database...');
      initializeSchema();
    }
  }
});

function initializeSchema() {
  try {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    // SQLite3 .exec menjalankan multiple statement yang dipisahkan semicolon
    db.exec(schemaSql, (err) => {
      if (err) {
        console.error('Gagal menginisialisasi skema database:', err.message);
      } else {
        console.log('Skema database berhasil diinisialisasi.');
        // Buat user default (Super Admin) untuk demonstrasi
        createDefaultSuperAdmin();
      }
    });
  } catch (err) {
    console.error('Gagal membaca file schema.sql:', err.message);
  }
}

function createDefaultSuperAdmin() {
  const bcrypt = require('bcryptjs');
  const crypto = require('crypto');
  
  const adminId = crypto.randomUUID();
  const email = 'admin@haji-umrah.com';
  // Password default: admin123
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('admin123', salt);
  const fullName = 'Super Admin Haji & Umrah';
  const role = 'super_admin';

  db.run(
    `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
    [adminId, email, passwordHash, fullName, role],
    (err) => {
      if (err) {
        console.error('Gagal membuat user super admin default:', err.message);
      } else {
        console.log('User Super Admin default berhasil dibuat!');
        console.log('Email: admin@haji-umrah.com | Password: admin123');
        
        // Log audit trail awal
        const auditId = crypto.randomUUID();
        db.run(
          `INSERT INTO audit_trails (id, user_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?)`,
          [auditId, adminId, 'INITIALIZE_SYSTEM', 'Sistem berhasil diinisialisasi dengan Super Admin default', '127.0.0.1']
        );
      }
    }
  );
}

module.exports = db;
