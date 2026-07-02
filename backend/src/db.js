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
    } else {
      ensureDefaultUsersExist();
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
        // Buat user default (Super Admin, Ops, Finance)
        ensureDefaultUsersExist();
      }
    });
  } catch (err) {
    console.error('Gagal membaca file schema.sql:', err.message);
  }
}

function ensureDefaultUsersExist() {
  const bcrypt = require('bcryptjs');
  const crypto = require('crypto');
  const salt = bcrypt.genSaltSync(10);

  db.serialize(() => {
    // 1. Super Admin
    db.get('SELECT id FROM users WHERE email = ?', ['admin@haji-umrah.com'], (err, row) => {
      if (!row) {
        const adminId = crypto.randomUUID();
        const hash = bcrypt.hashSync('admin123', salt);
        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [adminId, 'admin@haji-umrah.com', hash, 'Super Admin Haji & Umrah', 'super_admin'],
          (err) => {
            if (!err) {
              const auditId = crypto.randomUUID();
              db.run(
                `INSERT INTO audit_trails (id, user_id, action, details, ip_address) VALUES (?, ?, ?, ?, ?)`,
                [auditId, adminId, 'INITIALIZE_SYSTEM', 'Sistem berhasil diinisialisasi dengan Super Admin default', '127.0.0.1']
              );
            }
          }
        );
      }
    });

    // 2. Operasional
    db.get('SELECT id FROM users WHERE email = ?', ['ops@haji-umrah.com'], (err, row) => {
      if (!row) {
        const opsId = crypto.randomUUID();
        const hash = bcrypt.hashSync('ops123', salt);
        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [opsId, 'ops@haji-umrah.com', hash, 'Tim Operasional Haji', 'operasional']
        );
      }
    });

    // 3. Finance
    db.get('SELECT id FROM users WHERE email = ?', ['finance@haji-umrah.com'], (err, row) => {
      if (!row) {
        const finId = crypto.randomUUID();
        const hash = bcrypt.hashSync('finance123', salt);
        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [finId, 'finance@haji-umrah.com', hash, 'Tim Finance Haji', 'finance']
        );
      }
    });
  });
}

module.exports = db;
