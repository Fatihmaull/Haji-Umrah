/**
 * Migrasi skema idempoten yang dijalankan saat boot (dari db.js).
 *
 * SQLite tidak mendukung ALTER untuk mengubah CHECK constraint, jadi migrasi
 * yang mengubah constraint dilakukan lewat rebuild tabel (pola resmi SQLite):
 * buat tabel baru → salin data → drop lama → rename.
 *
 * Setiap migrasi WAJIB aman dijalankan berulang (cek dulu, baru ubah).
 */

/**
 * C5 — Pastikan CHECK constraint kolom `users.role` memuat 'jamaah'.
 * Tanpa ini, POST /api/auth/register-jamaah gagal dengan SQLITE_CONSTRAINT
 * pada DB yang dibuat sebelum 'jamaah' ditambahkan ke schema.
 */
function ensureUserRoleConstraint(db) {
  return new Promise((resolve) => {
    db.get(
      "SELECT sql FROM sqlite_master WHERE type='table' AND name='users'",
      (err, row) => {
        if (err || !row || !row.sql) return resolve();

        // Sudah memuat 'jamaah' → tidak perlu migrasi.
        if (/'jamaah'/.test(row.sql)) return resolve();

        console.log('[MIGRATION] users.role CHECK belum memuat "jamaah" — merebuild tabel users...');
        db.serialize(() => {
          db.run('PRAGMA foreign_keys=OFF');
          db.run('BEGIN TRANSACTION');
          db.run(`CREATE TABLE users_new (
            id TEXT PRIMARY KEY,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            full_name TEXT NOT NULL,
            role TEXT CHECK(role IN ('admin', 'agent', 'operasional', 'finance', 'super_admin', 'jamaah')) DEFAULT 'agent',
            nama TEXT,
            profil TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )`, (cErr) => {
            if (cErr) {
              console.error('[MIGRATION] gagal membuat users_new:', cErr.message);
              db.run('ROLLBACK');
              db.run('PRAGMA foreign_keys=ON');
              return resolve();
            }
          });
          db.run(`INSERT INTO users_new (id, email, password_hash, full_name, role, nama, profil, created_at, updated_at)
                  SELECT id, email, password_hash, full_name, role, nama, profil, created_at, updated_at FROM users`, (iErr) => {
            if (iErr) {
              console.error('[MIGRATION] gagal menyalin data users:', iErr.message);
              db.run('ROLLBACK');
              db.run('PRAGMA foreign_keys=ON');
              return resolve();
            }
          });
          db.run('DROP TABLE users');
          db.run('ALTER TABLE users_new RENAME TO users');
          db.run('CREATE INDEX IF NOT EXISTS idx_users_role ON users(role)');
          db.run('COMMIT', (mErr) => {
            db.run('PRAGMA foreign_keys=ON');
            if (mErr) {
              console.error('[MIGRATION] gagal commit rebuild users:', mErr.message);
            } else {
              console.log('[MIGRATION] users.role CHECK berhasil diperbarui (menambahkan "jamaah").');
            }
            resolve();
          });
        });
      }
    );
  });
}

/**
 * M1 — Kolom `pencairan_id` di nwh_komisi untuk menautkan komisi ke satu
 * pengajuan pencairan (mencegah blanket-update saat approval).
 */
function ensurePencairanLinkColumn(db) {
  return new Promise((resolve) => {
    db.all('PRAGMA table_info(nwh_komisi)', (err, cols) => {
      if (err || !cols) return resolve();
      if (cols.some((c) => c.name === 'pencairan_id')) return resolve();
      db.run('ALTER TABLE nwh_komisi ADD COLUMN pencairan_id TEXT', (aErr) => {
        if (aErr && !/duplicate column/i.test(aErr.message)) {
          console.error('[MIGRATION] gagal menambah nwh_komisi.pencairan_id:', aErr.message);
        } else {
          console.log('[MIGRATION] kolom nwh_komisi.pencairan_id ditambahkan.');
        }
        resolve();
      });
    });
  });
}

/**
 * M1 — Unique partial index: cegah 2 pengajuan pencairan "Menunggu" aktif
 * untuk agen yang sama (mencegah race double-request).
 */
function ensurePencairanUniqueIndex(db) {
  return new Promise((resolve) => {
    db.run(
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_pencairan_menunggu_per_agen
       ON nwh_komisi_pencairan_history(agen_id) WHERE status = 'Menunggu'`,
      (err) => {
        if (err) console.warn('[MIGRATION] gagal membuat index unik pencairan:', err.message);
        resolve();
      }
    );
  });
}

/**
 * H7 — Kolom `status_visa` di nwh_jamaah sebagai sumber tepercaya status visa
 * (menggantikan boolean visa_sudah_diterbitkan yang sebelumnya dari body request).
 * Nilai: 'Belum' (default) | 'Diproses' | 'Diterbitkan'.
 */
function ensureJamaahVisaColumn(db) {
  return new Promise((resolve) => {
    db.all('PRAGMA table_info(nwh_jamaah)', (err, cols) => {
      if (err || !cols) return resolve();
      if (cols.some((c) => c.name === 'status_visa')) return resolve();
      db.run("ALTER TABLE nwh_jamaah ADD COLUMN status_visa TEXT DEFAULT 'Belum'", (aErr) => {
        if (aErr && !/duplicate column/i.test(aErr.message)) {
          console.error('[MIGRATION] gagal menambah nwh_jamaah.status_visa:', aErr.message);
        } else {
          console.log('[MIGRATION] kolom nwh_jamaah.status_visa ditambahkan.');
        }
        resolve();
      });
    });
  });
}

function ensureJamaahTempPasswordColumn(db) {
  return new Promise((resolve) => {
    db.all('PRAGMA table_info(nwh_jamaah)', (err, cols) => {
      if (err || !cols) return resolve();
      if (cols.some((c) => c.name === 'temp_password')) return resolve();
      db.run("ALTER TABLE nwh_jamaah ADD COLUMN temp_password TEXT", (aErr) => {
        if (aErr && !/duplicate column/i.test(aErr.message)) {
          console.error('[MIGRATION] gagal menambah nwh_jamaah.temp_password:', aErr.message);
        } else {
          console.log('[MIGRATION] kolom nwh_jamaah.temp_password ditambahkan.');
        }
        resolve();
      });
    });
  });
}

function ensureKomisiJumlahTercairkanColumn(db) {
  return new Promise((resolve) => {
    db.all('PRAGMA table_info(nwh_komisi)', (err, cols) => {
      if (err || !cols) return resolve();
      if (cols.some((c) => c.name === 'jumlah_tercairkan')) return resolve();
      db.run("ALTER TABLE nwh_komisi ADD COLUMN jumlah_tercairkan REAL DEFAULT 0", (aErr) => {
        if (aErr && !/duplicate column/i.test(aErr.message)) {
          console.error('[MIGRATION] gagal menambah nwh_komisi.jumlah_tercairkan:', aErr.message);
        } else {
          console.log('[MIGRATION] kolom nwh_komisi.jumlah_tercairkan ditambahkan.');
        }
        resolve();
      });
    });
  });
}

function ensureJamaahConsentColumns(db) {
  return new Promise((resolve) => {
    db.all('PRAGMA table_info(nwh_jamaah)', (err, cols) => {
      if (err || !cols) return resolve();
      const queries = [];
      if (!cols.some(c => c.name === 'consent_syarat_ketentuan')) queries.push('ALTER TABLE nwh_jamaah ADD COLUMN consent_syarat_ketentuan INTEGER DEFAULT 0');
      if (!cols.some(c => c.name === 'consent_kebijakan_privasi')) queries.push('ALTER TABLE nwh_jamaah ADD COLUMN consent_kebijakan_privasi INTEGER DEFAULT 0');
      if (!cols.some(c => c.name === 'consent_kebenaran_data')) queries.push('ALTER TABLE nwh_jamaah ADD COLUMN consent_kebenaran_data INTEGER DEFAULT 0');
      
      let pending = queries.length;
      if (pending === 0) return resolve();
      
      queries.forEach(q => {
        db.run(q, (e) => {
          if (e && !/duplicate column/i.test(e.message)) console.error('[MIGRATION] gagal tambah consent:', e.message);
          if (--pending === 0) {
            console.log('[MIGRATION] kolom consent_ ditambahkan ke nwh_jamaah.');
            resolve();
          }
        });
      });
    });
  });
}

async function runMigrations(db) {
  try {
    await ensureUserRoleConstraint(db);
    await ensurePencairanLinkColumn(db);
    await ensurePencairanUniqueIndex(db);
    await ensureJamaahVisaColumn(db);
    await ensureJamaahTempPasswordColumn(db);
    await ensureKomisiJumlahTercairkanColumn(db);
    await ensureJamaahConsentColumns(db);
  } catch (e) {
    console.error('[MIGRATION] error:', e.message);
  }
}

module.exports = { runMigrations };
