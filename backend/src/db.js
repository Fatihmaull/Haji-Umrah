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

function initializeSchema() {
  try {
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    db.exec(schemaSql, (err) => {
      if (err) {
        console.error('Gagal menginisialisasi skema database:', err.message);
      } else {
        console.log('Skema database berhasil diinisialisasi.');
        ensureDefaultUsersExist();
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
      ensureDefaultUsersExist();
    });
  } catch (err) {
    console.error('Gagal ensure schema:', err.message);
    ensureDefaultUsersExist();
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

    // 4. Agent Jane Doe (jane@email.com / password123)
    db.get('SELECT id FROM users WHERE email = ?', ['jane@email.com'], (err, row) => {
      if (!row) {
        const userId = crypto.randomUUID();
        const agentId = crypto.randomUUID();
        const hash = bcrypt.hashSync('password123', salt);
        const { encrypt } = require('./utils/crypto');
        const encryptedNik = encrypt('1234567890123456');

        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [userId, 'jane@email.com', hash, 'Jane Doe', 'agent'],
          (err) => {
            if (!err) {
              db.run(
                `INSERT INTO agents (id, user_id, referral_code, kyc_status, identity_number, commission_type) VALUES (?, ?, ?, ?, ?, ?)`,
                [agentId, userId, 'REF-DAC38D', 'verified', encryptedNik, 'flat'],
                () => {
                  console.log('Agent Jane Doe seeded.');
                  checkAndSeedJamaah(agentId);
                }
              );
            }
          }
        );
      } else {
        db.get('SELECT id FROM agents WHERE user_id = ?', [row.id], (err, agentRow) => {
          if (agentRow) {
            checkAndSeedJamaah(agentRow.id);
          }
        });
      }
    });

    // 5. Agent John Smith (john@email.com / password123)
    db.get('SELECT id FROM users WHERE email = ?', ['john@email.com'], (err, row) => {
      if (!row) {
        const userId = crypto.randomUUID();
        const agentId = crypto.randomUUID();
        const hash = bcrypt.hashSync('password123', salt);
        const { encrypt } = require('./utils/crypto');
        const encryptedNik = encrypt('1122334455667788');

        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)`,
          [userId, 'john@email.com', hash, 'John Smith', 'agent'],
          (err) => {
            if (!err) {
              db.run(
                `INSERT INTO agents (id, user_id, referral_code, kyc_status, identity_number, commission_type) VALUES (?, ?, ?, ?, ?, ?)`,
                [agentId, userId, 'REF-JOHN99', 'verified', encryptedNik, 'flat'],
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
  db.get('SELECT COUNT(*) as count FROM jamaah', (err, row) => {
    if (err) return;
    if (!row || row.count < 10) {
      console.log('Populating database with 120+ jamaah records...');
      db.get('SELECT id FROM agents WHERE referral_code = ?', ['REF-JOHN99'], (err, johnRow) => {
        const johnId = johnRow ? johnRow.id : null;
        seedDemoData(janeAgentId, johnId);
      });
    }
  });
}

function seedDemoData(janeAgentId, johnAgentId) {
  const crypto = require('crypto');
  const { encrypt } = require('./utils/crypto');

  const firstNamesBoys = ['Ahmad', 'Muhammad', 'Budi', 'Joko', 'Bambang', 'Agus', 'Eko', 'Heri', 'Yusuf', 'Rudi', 'Wawan', 'Dedi', 'Hendra', 'Andi', 'Taufik', 'Irfan', 'Fajar', 'Aditya', 'Rian', 'Bayu'];
  const firstNamesGirls = ['Siti', 'Ani', 'Sri', 'Dewi', 'Rina', 'Sari', 'Indah', 'Fitri', 'Dian', 'Lestari', 'Evi', 'Yanti', 'Wulan', 'Ratih', 'Mega', 'Putri', 'Novi', 'Kartika', 'Amalia', 'Tri'];
  const lastNames = ['Fauzi', 'Hidayat', 'Setiawan', 'Wijaya', 'Saputra', 'Pratama', 'Lestari', 'Handayani', 'Rahmawati', 'Utami', 'Susanti', 'Kurniawan', 'Nugroho', 'Budiman', 'Wibowo', 'Santoso', 'Gunawan', 'Sutrisno', 'Siregar', 'Lubis'];

  db.serialize(() => {
    for (let i = 0; i < 120; i++) {
      const isBoy = Math.random() > 0.5;
      const firstName = isBoy 
        ? firstNamesBoys[Math.floor(Math.random() * firstNamesBoys.length)]
        : firstNamesGirls[Math.floor(Math.random() * firstNamesGirls.length)];
      const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
      const fullName = `${firstName} ${lastName}`;
      
      const phone = '08' + Math.floor(100000000 + Math.random() * 900000000);
      const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@email.com`;
      const nik = String(Math.floor(3200000000000000 + Math.random() * 99999999999999));
      const encryptedNik = encrypt(nik);
      
      // Randomly assign referral: 40% Jane, 40% John, 20% Direct (null)
      const randRef = Math.random();
      let referredAgentId = null;
      if (randRef < 0.4) {
        referredAgentId = janeAgentId;
      } else if (randRef < 0.8) {
        referredAgentId = johnAgentId;
      }

      // Status distribution
      let status = 'new';
      const randStatus = Math.random();
      if (randStatus < 0.1) status = 'new';
      else if (randStatus < 0.3) status = 'contacted';
      else if (randStatus < 0.55) status = 'doc_review';
      else if (randStatus < 0.7) status = 'payment';
      else if (randStatus < 0.9) status = 'closed';
      else status = 'canceled';

      // Past date helper within 60 days
      const daysAgo = Math.floor(Math.random() * 60);
      const createdDate = new Date();
      createdDate.setDate(createdDate.getDate() - daysAgo);
      const createdStr = createdDate.toISOString().replace('T', ' ').substring(0, 19);

      const jamaahId = crypto.randomUUID();

      db.run(
        `INSERT INTO jamaah (id, full_name, phone_number, email, identity_number, referred_by_agent_id, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [jamaahId, fullName, phone, email, encryptedNik, referredAgentId, status, createdStr]
      );

      // If status is closed and referred by agent, generate commission
      if (status === 'closed' && referredAgentId) {
        const commId = crypto.randomUUID();
        const payoutStatus = Math.random() > 0.4 ? 'paid' : 'unpaid';
        const commAmount = 1500000;
        
        db.run(
          `INSERT INTO commissions (id, agent_id, jamaah_id, amount, payout_status, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
          [commId, referredAgentId, jamaahId, commAmount, payoutStatus, createdStr]
        );
      }
    }
    console.log('Seeding 120 demo jamaah and commissions completed.');
  });
}

module.exports = db;
