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
      ensureMissingTablesExist();
    }
  }
});

// Safety net: cegah error SQLite non-fatal (mis. statement tanpa callback saat
// konkuren) memicu unhandled 'error' event yang bisa meng-crash proses.
db.on('error', (e) => {
  console.error('[DB ERROR]', e && e.message ? e.message : e);
});

function ensureNewColumnsExist(cb) {
  const columns = [
    { table: 'nwh_paket', column: 'brand', type: "TEXT DEFAULT 'NWH'" },
    { table: 'nwh_paket', column: 'nama_paket', type: 'TEXT' },
    { table: 'nwh_paket', column: 'harga', type: 'REAL' },
    { table: 'nwh_paket', column: 'durasi_hari', type: 'INTEGER' },
    { table: 'nwh_paket', column: 'fasilitas', type: 'TEXT' },
    { table: 'nwh_paket', column: 'foto', type: 'TEXT' },
    { table: 'nwh_paket', column: 'flyer', type: 'TEXT' },
    { table: 'nwh_agents', column: 'temp_password', type: 'TEXT' },
    { table: 'nwh_pembayaran', column: 'bukti_transfer', type: 'TEXT' },
    { table: 'nwh_pembayaran', column: 'booking_fee_confirmed', type: 'INTEGER DEFAULT 0' },
    { table: 'nwh_pembayaran', column: 'slot_locked', type: 'INTEGER DEFAULT 0' },
    { table: 'nwh_jamaah', column: 'total_terbayar', type: 'REAL DEFAULT 0' },
    { table: 'nwh_jamaah', column: 'status_logistik', type: "TEXT DEFAULT 'Belum Siap'" },
    { table: 'nwh_jamaah', column: 'user_id', type: 'TEXT' },
    { table: 'nwh_jamaah', column: 'consent_syarat_ketentuan', type: 'INTEGER DEFAULT 0' },
    { table: 'nwh_jamaah', column: 'consent_kebijakan_refund', type: 'INTEGER DEFAULT 0' },
    { table: 'nwh_jamaah', column: 'consent_data_pribadi', type: 'INTEGER DEFAULT 0' },
    { table: 'nwh_jamaah', column: 'consent_timestamp', type: 'TEXT' },
    { table: 'nwh_jamaah', column: 'consent_by_agent_id', type: 'TEXT' }
  ];
  
  let completed = 0;
  if (columns.length === 0) return cb ? cb() : null;
  
  columns.forEach(col => {
    db.run(`ALTER TABLE ${col.table} ADD COLUMN ${col.column} ${col.type}`, (err) => {
      completed++;
      if (err && !/duplicate column|already exists/i.test(err.message)) {
        console.warn(`Warning adding column ${col.column} to ${col.table}:`, err.message);
      }
      if (completed === columns.length && cb) {
        cb();
      }
    });
  });
}

const { runMigrations } = require('./migrations');

function initializeSchema() {
  try {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql, (err) => {
      if (err) {
        console.error('Gagal menginisialisasi skema database:', err.message);
      } else {
        console.log('Skema database berhasil diinisialisasi.');
        ensureNewColumnsExist(() => {
          runMigrations(db).then(() => ensureDefaultUsersExist());
        });
      }
    });
  } catch (err) {
    console.error('Gagal membaca file schema.sql:', err.message);
  }
}

function ensureMissingTablesExist() {
  try {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    // Use db.exec() which can handle multiple statements with FK constraints
    db.exec(schemaSql, (err) => {
      if (err) {
        console.warn('Warning saat ensure tables:', err.message);
      } else {
        console.log('Skema database di-ensure (missing tables created).');
      }
      ensureNewColumnsExist(() => {
        runMigrations(db).then(() => ensureDefaultUsersExist());
      });
    });
  } catch (err) {
    console.error('Gagal ensure schema:', err.message);
    ensureNewColumnsExist(() => {
      runMigrations(db).then(() => ensureDefaultUsersExist());
    });
  }
}

function ensureDefaultUsersExist() {
  const bcrypt = require('bcryptjs');
  const crypto = require('crypto');
  const salt = bcrypt.genSaltSync(10);
  const isProduction = process.env.NODE_ENV === 'production';

  db.serialize(() => {
    // 1. Super Admin
    // Di production: gunakan kredensial dari environment (SEED_ADMIN_*) bila diberikan;
    // JANGAN pernah seed password default 'admin123' di production.
    const adminEmail = isProduction
      ? (process.env.SEED_ADMIN_EMAIL || null)
      : 'admin@haji-umrah.com';
    const adminPassword = isProduction
      ? (process.env.SEED_ADMIN_PASSWORD || null)
      : 'admin123';

    if (adminEmail && adminPassword) {
      db.get('SELECT id FROM users WHERE email = ?', [adminEmail], (err, row) => {
        if (!row) {
          const adminId = crypto.randomUUID();
          const hash = bcrypt.hashSync(adminPassword, salt);
          db.run(
            `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
            [adminId, adminEmail, hash, 'Super Admin Haji & Umrah', 'super_admin'],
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
    } else if (isProduction) {
      console.warn('[SEED] Production tanpa SEED_ADMIN_EMAIL/SEED_ADMIN_PASSWORD — tidak ada super admin default yang dibuat. Set kredensial via environment.');
    }

    // Akun demo (ops/finance/agen) HANYA untuk non-production.
    if (isProduction) return;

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

    // 4. Agent Jane Doe (jane@email.com / password123)
    db.get('SELECT id FROM users WHERE email = ?', ['jane@email.com'], (err, row) => {
      if (!row) {
        const userId = crypto.randomUUID();
        const hash = bcrypt.hashSync('password123', salt);
        const { encrypt } = require('./utils/crypto');
        const encryptedNik = encrypt('1234567890123456');

        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [userId, 'jane@email.com', hash, 'Jane Doe', 'agent'],
          (err) => {
            if (!err) {
              db.run(
                `INSERT INTO nwh_agents (id, user_id, nama, email, referral_code, kyc_status, ktp, fee_percentage, status, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [userId, userId, 'Jane Doe', 'jane@email.com', 'REF-DAC38D', 'verified', encryptedNik, 0.05, 'Active', 'Approved'],
                () => {
                  console.log('Agent Jane Doe seeded.');
                  checkAndSeedJamaah(userId);
                }
              );
            }
          }
        );
      } else {
        checkAndSeedJamaah(row.id);
      }
    });

    // 5. Agent John Smith (john@email.com / password123)
    db.get('SELECT id FROM users WHERE email = ?', ['john@email.com'], (err, row) => {
      if (!row) {
        const userId = crypto.randomUUID();
        const hash = bcrypt.hashSync('password123', salt);
        const { encrypt } = require('./utils/crypto');
        const encryptedNik = encrypt('1122334455667788');

        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [userId, 'john@email.com', hash, 'John Smith', 'agent'],
          (err) => {
            if (!err) {
              db.run(
                `INSERT INTO nwh_agents (id, user_id, nama, email, referral_code, kyc_status, ktp, fee_percentage, status, approval_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [userId, userId, 'John Smith', 'john@email.com', 'REF-JOHN99', 'verified', encryptedNik, 0.05, 'Active', 'Approved'],
                () => {
                  console.log('Agent John Smith seeded.');
                }
              );
            }
          }
        );
      }
    });
  });
}

function checkAndSeedJamaah(janeAgentId) {
  db.get('SELECT COUNT(*) as count FROM nwh_jamaah', (err, row) => {
    if (err) return;
    if (!row || row.count < 10) {
      console.log('Populating database using inline seeder...');
      try {
        const { seedDatabase } = require('../seed-demo');
        seedDatabase(db)
          .then(() => {
            console.log('Seeding finished successfully.');
          })
          .catch((error) => {
            console.error('Seeding error:', error.message);
          });
      } catch (e) {
        console.error('Gagal memuat seeder:', e.message);
      }
    }
  });
}

module.exports = db;
