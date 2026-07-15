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
    { table: 'nwh_jamaah', column: 'consent_by_agent_id', type: 'TEXT' },
    { table: 'nwh_master_dokumen', column: 'file_url', type: 'TEXT' }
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

// Katalog paket default (placeholder) -- dipakai HANYA jika tabel nwh_paket
// benar-benar kosong (mis. deploy production yang baru pertama kali boot).
// Ini BUKAN data dummy/demo: ini fallback minimal supaya landing page tidak
// tampil kosong. Client harus mengedit/mengganti via Manajemen Paket (admin).
const DEFAULT_PAKET = [
  {
    nama: 'Umroh Reguler 9 Hari',
    nama_paket: 'Umroh Reguler 9 Hari',
    kategori: 'Umrah',
    harga: 27500000,
    brand: 'NWH',
    durasi_hari: 9,
    fasilitas: 'Hotel Bintang 3, Tiket PP Ekonomi, Visa Umrah, Muthawwif, Makan 3x Sehari, Perlengkapan Umrah',
    foto: '/images/flyer.png',
    deskripsi: 'Paket umrah reguler dengan akomodasi hotel bintang 3 dekat masjid dan penerbangan nyaman. Silakan sesuaikan harga & detail paket ini melalui menu Manajemen Paket.'
  },
  {
    nama: 'Umrah Eksekutif 9 Hari Bintang 4',
    nama_paket: 'Umrah Eksekutif 9 Hari Bintang 4',
    kategori: 'Umrah',
    harga: 31500000,
    brand: 'Badar',
    durasi_hari: 9,
    fasilitas: 'Hotel Bintang 4, Tiket PP Ekonomi, Visa Umrah, Muthawwif, Makan 3x Sehari, Perlengkapan VIP',
    foto: '/images/Paket%209%20hari%20bintang%204.png',
    deskripsi: 'Paket umrah eksekutif dengan akomodasi hotel bintang 4 dan penerbangan langsung. Silakan sesuaikan harga & detail paket ini melalui menu Manajemen Paket.'
  },
  {
    nama: 'Umrah Plus 12 Hari',
    nama_paket: 'Umrah Plus 12 Hari',
    kategori: 'Umrah Plus',
    harga: 34500000,
    brand: 'Badar',
    durasi_hari: 12,
    fasilitas: 'Hotel Bintang 4, Tiket PP, Visa Umrah, Muthawwif, Makan 3x Sehari, Perlengkapan VIP, City Tour',
    foto: '/images/Paket%2012%20hari.png',
    deskripsi: 'Paket umrah plus 12 hari dengan program ziarah lengkap. Silakan sesuaikan harga & detail paket ini melalui menu Manajemen Paket.'
  },
  {
    nama: 'Umrah Eksklusif 9 Hari Bintang 5',
    nama_paket: 'Umrah Eksklusif 9 Hari Bintang 5',
    kategori: 'Umrah Eksklusif',
    harga: 36500000,
    brand: 'Badar',
    durasi_hari: 9,
    fasilitas: 'Hotel Bintang 5 Ring 1, Tiket Business PP, Visa VIP, Lounge Eksklusif, Muthawwif Khusus',
    foto: '/images/Paket%209%20hari%20bintang%205.png',
    deskripsi: 'Paket umrah eksklusif dengan akomodasi hotel bintang 5 premium. Silakan sesuaikan harga & detail paket ini melalui menu Manajemen Paket.'
  }
];

// Isi katalog paket HANYA bila tabel nwh_paket kosong. Tidak pernah menghapus
// atau menimpa paket yang sudah ada -- aman dipanggil di semua environment,
// termasuk production, setiap kali server boot.
function ensureCorePaketExist(cb) {
  db.get('SELECT COUNT(*) as count FROM nwh_paket', (err, row) => {
    if (err) {
      console.error('Gagal cek tabel nwh_paket:', err.message);
      return cb ? cb() : null;
    }
    if (row && row.count > 0) return cb ? cb() : null;

    const crypto = require('crypto');
    const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
    let remaining = DEFAULT_PAKET.length;
    DEFAULT_PAKET.forEach((p) => {
      db.run(
        `INSERT INTO nwh_paket (id, nama, deskripsi, harga_base, kategori, brand, nama_paket, harga, durasi_hari, fasilitas, foto, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
        [crypto.randomUUID(), p.nama, p.deskripsi, p.harga, p.kategori, p.brand, p.nama_paket, p.harga, p.durasi_hari, p.fasilitas, p.foto, now, now],
        (insErr) => {
          if (insErr) console.error('Gagal seed paket dasar:', insErr.message);
          remaining--;
          if (remaining === 0) {
            console.log('[SEED] Tabel nwh_paket kosong -> 4 paket placeholder dibuat. Edit/ganti via menu Manajemen Paket.');
            if (cb) cb();
          }
        }
      );
    });
  });
}

function initializeSchema() {
  try {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql, (err) => {
      if (err) {
        console.error('Gagal menginisialisasi skema database:', err.message);
      } else {
        console.log('Skema database berhasil diinisialisasi.');
        ensureNewColumnsExist(() => {
          runMigrations(db).then(() => ensureCorePaketExist(() => ensureDefaultUsersExist()));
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
        runMigrations(db).then(() => ensureCorePaketExist(() => ensureDefaultUsersExist()));
      });
    });
  } catch (err) {
    console.error('Gagal ensure schema:', err.message);
    ensureNewColumnsExist(() => {
      runMigrations(db).then(() => ensureCorePaketExist(() => ensureDefaultUsersExist()));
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

    // Akun & data demo (ops/finance/agen/jamaah/pembayaran/dst, lihat seed-demo.js)
    // HANYA untuk non-production, KECUALI production secara eksplisit meminta
    // dataset uji coba lewat SEED_DEMO_DATA=true. Set flag ini hanya sementara
    // untuk keperluan testing di environment production yang belum dipakai
    // client sungguhan -- lepas kembali variabelnya setelah selesai testing,
    // karena kredensial demo (mis. password123, finance123) bersifat publik/dikenal.
    const seedDemoData = process.env.SEED_DEMO_DATA === 'true';
    if (isProduction && seedDemoData) {
      console.warn('[SEED] SEED_DEMO_DATA=true di production — dataset demo (agen/jamaah/pembayaran dummy) akan dibuat. Lepas variabel ini setelah selesai testing.');
    }
    if (isProduction && !seedDemoData) return;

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
