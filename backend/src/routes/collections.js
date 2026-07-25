const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, signToken } = require('../middleware/auth');
const { access, stripSensitive, filterWritableFields, OWNED_AGEN } = require('./collectionPolicy');
const { sendNotification, sendEmail } = require('../utils/emailService');

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads folder exists
const uploadsDir = process.env.UPLOADS_DIR ? path.resolve(process.env.UPLOADS_DIR) : path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage });

const uploadMiddleware = (req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    upload.any()(req, res, (err) => {
      if (err) return res.status(400).json({ message: 'Gagal memproses upload file', error: err.message });
      if (req.files) {
        req.files.forEach(file => {
          req.body[file.fieldname] = `/uploads/${file.filename}`;
        });
      }
      next();
    });
  } else {
    next();
  }
};

// ------------------------------------------------------------------
// Helpers: table & column introspection (cached)
// ------------------------------------------------------------------

// Tabel non-prefixed yang boleh diakses selain semua tabel `nwh_*`
const EXTRA_ALLOWED = new Set([
  'users', 'prospek_akad', 'kunjungan_site', 'refund_requests',
  'perjalanan', 'milestone_perjalanan', 'foto_jamaah', 'komunikasi',
  'kesehatan', 'unit_types', 'clusters', 'contacts', 'simulasi_angsuran',
  'jamaah_documents', 'fee_transactions', 'agent_monthly_report'
]);

function loadTableSet(cb) {
  db.all("SELECT name FROM sqlite_master WHERE type='table'", (err, rows) => {
    if (err) return cb(new Set());
    cb(new Set(rows.map(r => r.name)));
  });
}

function isAllowed(col, cb) {
  loadTableSet((set) => {
    const allowed = set.has(col) && (col.startsWith('nwh_') || EXTRA_ALLOWED.has(col));
    cb(allowed);
  });
}

function getColumns(col, cb) {
  db.all(`PRAGMA table_info(${col})`, (err, rows) => {
    if (err || !rows) return cb([]);
    const cols = rows.map(r => r.name);
    cb(cols);
  });
}

// Peta field relasi -> tabel target (untuk ?expand=)
const RELATION_MAP = {
  jamaah_id: 'nwh_jamaah',
  paket_id: 'nwh_paket',
  agen_id: 'nwh_agents',
  agent_id: 'nwh_agents',
  perjalanan_id: 'perjalanan',
  komisi_id: 'nwh_komisi',
  campaign_id: 'nwh_campaigns'
};

// Resolusi ?expand=field1,field2 -> menempelkan record terkait ke row.expand[field]
function expandRows(rows, expandParam, user, done) {
  if (!expandParam || !rows.length) return done(rows);
  const fields = String(expandParam).split(',').map(s => s.trim()).filter(f => RELATION_MAP[f]);
  if (!fields.length) return done(rows);
  let pending = fields.length;
  const finish = () => { if (--pending === 0) done(rows); };
  fields.forEach((field) => {
    const table = RELATION_MAP[field];
    // Map relation column in DB
    const dbCol = field === 'agent_id' ? 'agen_id' : field;
    const ids = [...new Set(rows.map(r => r[dbCol]).filter(Boolean))];
    if (!ids.length) return finish();
    const placeholders = ids.map(() => '?').join(',');
    db.all(`SELECT * FROM ${table} WHERE id IN (${placeholders})`, ids, (err, related) => {
      if (!err && related) {
        const map = {};
        related.forEach(rec => { map[rec.id] = toRecord(rec, table, user); });
        rows.forEach(r => {
          if (r[dbCol] && map[r[dbCol]]) {
            r.expand = r.expand || {};
            r.expand[field] = map[r[dbCol]];
          }
        });
      }
      finish();
    });
  });
}

// Simple filter parser for PocketBase collections query
function parseFilter(filterStr, cols) {
  if (!filterStr) return { sql: '', params: [] };

  const params = [];
  const parts = [];

  // Split by && (AND) operator
  const terms = filterStr.split(/\s+&&\s+/);
  
  for (const term of terms) {
    const match = term.match(/^\s*([a-zA-Z0-9_]+)\s*(=|!=|~|>|<|>=|<=)\s*(["'])(.*)\3\s*$/) ||
                  term.match(/^\s*([a-zA-Z0-9_]+)\s*(=|!=|~|>|<|>=|<=)\s*([a-zA-Z0-9_]+)\s*$/);
    if (match) {
      let field = match[1];
      const op = match[2];
      const val = match[4] !== undefined ? match[4] : match[3];

      // Map incoming fields to database columns
      if (field === 'setting_key') field = 'key';
      if (field === 'setting_value') field = 'value';
      if (field === 'updated_date') field = 'updated_at';
      if (field === 'agent_id') field = 'agen_id';

      if (cols.includes(field)) {
        if (op === '=') {
          parts.push(`${field} = ?`);
          params.push(val);
        } else if (op === '!=') {
          parts.push(`${field} != ?`);
          params.push(val);
        } else if (op === '~') {
          parts.push(`${field} LIKE ?`);
          params.push(`%${val}%`);
        } else if (op === '>') {
          parts.push(`${field} > ?`);
          params.push(val);
        } else if (op === '<') {
          parts.push(`${field} < ?`);
          params.push(val);
        } else if (op === '>=') {
          parts.push(`${field} >= ?`);
          params.push(val);
        } else if (op === '<=') {
          parts.push(`${field} <= ?`);
          params.push(val);
        }
      }
    }
  }

  if (parts.length > 0) {
    return {
      sql: ' WHERE ' + parts.join(' AND '),
      params
    };
  }

  return { sql: '', params: [] };
}

// Gabungkan klausa filter user dengan klausa ownership (isolasi data per-role).
function combineWhere(baseClause, baseParams, ownership) {
  if (!ownership) return { clause: baseClause, params: baseParams };
  if (baseClause) {
    return { clause: `${baseClause} AND (${ownership.sql})`, params: [...baseParams, ...ownership.params] };
  }
  return { clause: ` WHERE ${ownership.sql}`, params: [...ownership.params] };
}

// Bentuk record ala PocketBase
function toRecord(row, col, user) {
  if (!row) return row;
  const record = {
    ...row,
    collectionId: col,
    collectionName: col,
    created: row.created_at || row.created || new Date().toISOString(),
    updated: row.updated_at || row.updated || new Date().toISOString()
  };

  // Map setting_key & setting_value for nwh_settings
  if (col === 'nwh_settings') {
    record.setting_key = row.key;
    record.setting_value = row.value;
  }

  // Map agen_id back to agent_id for relation consistency
  if (row.agen_id !== undefined) {
    record.agent_id = row.agen_id;
  }

  // Map telepon back to phone for nwh_agents consistency
  if (col === 'nwh_agents' && row.telepon !== undefined) {
    record.phone = row.telepon;
  }

  if (col === 'nwh_jamaah') {
    record.tagihan = row.nominal || row.harga_paket || 0;
  }

  if (col === 'nwh_komisi') {
    record.tanggal_uang_masuk = row.created_at || row.created || new Date().toISOString();
  }

  if (col === 'nwh_paket') {
    record.nama_paket = row.nama_paket || row.nama;
    record.brand = row.brand || row.kategori || 'Umrah';
    record.harga = row.harga || row.harga_base || 0;
    record.durasi_hari = (row.durasi_hari !== undefined && row.durasi_hari !== null) ? row.durasi_hari : (row.nama ? parseInt(row.nama.match(/(\d+)\s*Hari/i)?.[1] || 9) : 9);
    record.fasilitas = row.fasilitas || 'Hotel Bintang, Tiket Pesawat, Visa, Pemandu';
    record.foto = row.foto || '';
    record.flyer = row.flyer || '';
  }

  // Buang kolom sensitif (password_hash, temp_password, ktp/nik ciphertext) dari
  // SETIAP response proxy generik — termasuk record hasil ?expand=.
  return stripSensitive(record, user);
}

// ------------------------------------------------------------------
// AUTH
// ------------------------------------------------------------------

// POST /api/collections/users/auth-with-password
router.post('/users/auth-with-password', (req, res) => {
  const { identity, password } = req.body;
  if (!identity || !password) {
    return res.status(400).json({ message: 'Email dan password harus diisi' });
  }

  db.get(
    'SELECT id, email, password_hash, full_name, role FROM users WHERE email = ?',
    [identity],
    (err, user) => {
      if (err) return res.status(500).json({ message: err.message });
      if (!user) return res.status(401).json({ message: 'Email atau password salah' });

      const bcrypt = require('bcryptjs');
      if (!bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ message: 'Email atau password salah' });
      }

      // Gatekeep unapproved agents from logging in
      if (user.role === 'agent' || user.role === 'user') {
        db.get('SELECT id, approval_status, status, referral_code FROM nwh_agents WHERE user_id = ? OR email = ?', [user.id, user.email], (aErr, agent) => {
          if (aErr) return res.status(500).json({ message: aErr.message });
          
          if (agent) {
            if (agent.status === 'Inactive') {
              return res.status(403).json({ message: 'Akun Anda ditangguhkan (suspend) oleh admin. Akses tidak sah.' });
            }
            if (agent.approval_status === 'pending') {
              return res.status(403).json({ message: 'Akun Anda masih menunggu persetujuan (approval) dari admin.' });
            }
            if (agent.approval_status === 'Rejected') {
              return res.status(403).json({ message: 'Pendaftaran akun Anda telah ditolak oleh admin.' });
            }
          } else {
            return res.status(403).json({ message: 'Profil kemitraan agen Anda tidak ditemukan.' });
          }

          // Include agent_id (nwh_agents.id) in JWT so data isolation filters work
          const token = signToken(
            { id: user.id, email: user.email, role: user.role, agent_id: agent.id }
          );

          res.json({
            record: {
              id: user.id,
              email: user.email,
              created: new Date().toISOString(),
              updated: new Date().toISOString(),
              collectionId: 'users',
              collectionName: 'users',
              nama: user.full_name,
              role: user.role,
              referral_code: agent.referral_code
            },
            token
          });
        });
      } else if (user.role === 'jamaah') {
        // Sertakan jamaah_id agar filter kepemilikan data jamaah berfungsi
        db.get('SELECT id FROM nwh_jamaah WHERE user_id = ?', [user.id], (jErr, jamaah) => {
          if (jErr) return res.status(500).json({ message: jErr.message });
          const token = signToken(
            { id: user.id, email: user.email, role: user.role, jamaah_id: jamaah ? jamaah.id : null }
          );
          res.json({
            record: {
              id: user.id,
              email: user.email,
              created: new Date().toISOString(),
              updated: new Date().toISOString(),
              collectionId: 'users',
              collectionName: 'users',
              nama: user.full_name,
              role: user.role,
              jamaah_id: jamaah ? jamaah.id : null
            },
            token
          });
        });
      } else {
        const token = signToken(
          { id: user.id, email: user.email, role: user.role }
        );

        res.json({
          record: {
            id: user.id,
            email: user.email,
            created: new Date().toISOString(),
            updated: new Date().toISOString(),
            collectionId: 'users',
            collectionName: 'users',
            nama: user.full_name,
            role: user.role
          },
          token
        });
      }
    }
  );
});

// POST /api/collections/users/auth-refresh
router.post('/users/auth-refresh', authenticateToken, (req, res) => {
  const userId = req.user.id;

  db.get(
    'SELECT id, email, full_name, role FROM users WHERE id = ?',
    [userId],
    (err, user) => {
      if (err || !user) return res.status(401).json({ message: 'User tidak ditemukan' });

      if (user.role === 'agent') {
        db.get('SELECT id, referral_code FROM nwh_agents WHERE user_id = ?', [user.id], (err, agent) => {
          const newToken = signToken(
            { id: user.id, email: user.email, role: user.role, agent_id: agent ? agent.id : null }
          );

          res.json({
            record: {
              id: user.id,
              email: user.email,
              created: new Date().toISOString(),
              updated: new Date().toISOString(),
              collectionId: 'users',
              collectionName: 'users',
              nama: user.full_name,
              role: user.role,
              referral_code: agent ? agent.referral_code : null
            },
            token: newToken
          });
        });
      } else if (user.role === 'jamaah') {
        db.get('SELECT id FROM nwh_jamaah WHERE user_id = ?', [user.id], (jErr, jamaah) => {
          const newToken = signToken(
            { id: user.id, email: user.email, role: user.role, jamaah_id: jamaah ? jamaah.id : null }
          );
          res.json({
            record: {
              id: user.id,
              email: user.email,
              created: new Date().toISOString(),
              updated: new Date().toISOString(),
              collectionId: 'users',
              collectionName: 'users',
              nama: user.full_name,
              role: user.role,
              jamaah_id: jamaah ? jamaah.id : null
            },
            token: newToken
          });
        });
      } else {
        const newToken = signToken(
          { id: user.id, email: user.email, role: user.role }
        );

        res.json({
          record: {
            id: user.id,
            email: user.email,
            created: new Date().toISOString(),
            updated: new Date().toISOString(),
            collectionId: 'users',
            collectionName: 'users',
            nama: user.full_name,
            role: user.role
          },
          token: newToken
        });
      }
    }
  );
});

// ------------------------------------------------------------------
// CRUD generik (PocketBase-compatible)
// ------------------------------------------------------------------

const PUBLIC_READ_COLLECTIONS = new Set(['nwh_paket', 'nwh_settings', 'nwh_master_dokumen']);

// GET list
router.get('/:col/records', (req, res) => {
  const { col } = req.params;
  const { page = 1, perPage = 50, sort, expand, filter } = req.query;

  const handleRequest = () => {
    isAllowed(col, (tableOk) => {
      if (!tableOk) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

      // Kebijakan akses per-role (kecuali koleksi baca-publik) + filter kepemilikan.
      let ownership = null;
      if (!PUBLIC_READ_COLLECTIONS.has(col)) {
        const decision = access(col, 'list', req.user);
        if (!decision.ok) return res.status(decision.status).json({ message: decision.message });
        ownership = decision.ownership;
      }

      getColumns(col, (cols) => {
        const { sql: filterClause, params: filterParams } = parseFilter(filter, cols);
        const { clause: whereClause, params: whereParams } = combineWhere(filterClause, filterParams, ownership);

        // Sort: dukung "-field"/"field", map created/updated, abaikan kolom yang tak ada
        let orderClause = '';
        if (sort) {
          const raw = sort.split(',')[0].trim(); // ambil field pertama saja
          let field = raw.startsWith('-') ? raw.slice(1) : raw;
          const dir = raw.startsWith('-') ? 'DESC' : 'ASC';
          const map = { created: 'created_at', updated: 'updated_at' };
          field = map[field] || field;
          if (cols.includes(field)) {
            orderClause = ` ORDER BY ${field} ${dir}`;
          } else if (cols.includes('created_at')) {
            orderClause = ` ORDER BY created_at DESC`;
          }
        } else if (cols.includes('created_at')) {
          orderClause = ` ORDER BY created_at DESC`;
        }

        const per = Math.max(1, parseInt(perPage) || 50);
        const pageNum = Math.max(1, parseInt(page) || 1);
        const offset = (pageNum - 1) * per;

        const query = `SELECT * FROM ${col}${whereClause}${orderClause} LIMIT ${per} OFFSET ${offset}`;
        db.all(query, whereParams, (err, rows) => {
          if (err) return res.status(500).json({ message: err.message });

          expandRows(rows, expand, req.user, (expandedRows) => {
            db.get(`SELECT COUNT(*) as total FROM ${col}${whereClause}`, whereParams, (cErr, cRow) => {
              const total = cRow ? cRow.total : expandedRows.length;
              res.json({
                page: pageNum,
                perPage: per,
                totalItems: total,
                totalPages: Math.ceil(total / per),
                items: expandedRows.map(r => toRecord(r, col, req.user))
              });
            });
          });
        });
      });
    });
  };

  if (PUBLIC_READ_COLLECTIONS.has(col)) {
    handleRequest();
  } else {
    authenticateToken(req, res, handleRequest);
  }
});

// GET single
router.get('/:col/records/:id', (req, res) => {
  const { col, id } = req.params;

  const handleRequest = () => {
    isAllowed(col, (tableOk) => {
      if (!tableOk) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

      let ownership = null;
      if (!PUBLIC_READ_COLLECTIONS.has(col)) {
        const decision = access(col, 'view', req.user);
        if (!decision.ok) return res.status(decision.status).json({ message: decision.message });
        ownership = decision.ownership;
      }

      db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (err, row) => {
        if (err) return res.status(500).json({ message: err.message });
        if (!row) return res.status(404).json({ message: 'Record tidak ditemukan' });

        // Verifikasi kepemilikan untuk role non-admin.
        if (!ownership) return res.json(toRecord(row, col, req.user));
        ownership.verify(row, (owned) => {
          if (!owned) return res.status(403).json({ message: 'Akses ditolak: Data ini bukan milik Anda.' });
          res.json(toRecord(row, col, req.user));
        });
      });
    });
  };

  if (PUBLIC_READ_COLLECTIONS.has(col)) {
    handleRequest();
  } else {
    authenticateToken(req, res, handleRequest);
  }
});

// POST create
router.post('/:col/records', uploadMiddleware, (req, res) => {
  const { col } = req.params;
  const data = req.body || {};

  const handleRequest = () => {
    isAllowed(col, (tableOk) => {
      if (!tableOk) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

      // Kebijakan akses: siapa yang boleh membuat record di koleksi ini.
      const decision = access(col, 'create', req.user);
      if (!decision.ok) return res.status(decision.status).json({ message: decision.message });

      // Cegah pendaftaran agen ganda dengan email yang sama.
      // nwh_agents.email tidak punya constraint UNIQUE (hanya referral_code),
      // dan pendaftaran agen bersifat publik -- akibatnya satu orang bisa
      // mendaftar berkali-kali dan tiap kali dapat record agen BARU yang kosong,
      // sementara jamaah/komisi/omzet menempel di salah satu record saja.
      // Terjadi nyata di produksi: 1 email -> 3 record agen approved, hanya 1
      // yang memegang data. Pencarian agen saat login pakai db.get() tanpa
      // ORDER BY, jadi record mana yang "menang" tidak deterministik.
      if (col === 'nwh_agents' && data.email) {
        return db.get(
          'SELECT id FROM nwh_agents WHERE LOWER(email) = LOWER(?)',
          [data.email],
          (dupErr, dupRow) => {
            if (dupErr) return res.status(500).json({ message: dupErr.message });
            if (dupRow) {
              return res.status(400).json({
                message: 'Email ini sudah terdaftar sebagai agen. Silakan gunakan email lain, atau hubungi admin bila Anda merasa ini akun Anda.'
              });
            }
            proceedCreate();
          }
        );
      }

      proceedCreate();

      function proceedCreate() {
      getColumns(col, (cols) => {
        const crypto = require('crypto');
        const id = data.id || crypto.randomUUID();
        const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

        // Buang field terlindungi untuk role non-admin (mis. status_pembayaran, nominal).
        const { updates: cleanData, removed } = filterWritableFields(col, data, req.user);
        if (removed.length) {
          Object.keys(data).forEach(k => { if (removed.includes(k)) delete data[k]; });
        }

        // Map incoming fields to database columns
        if (col === 'nwh_settings') {
          if (data.setting_key !== undefined) data.key = data.setting_key;
          if (data.setting_value !== undefined) data.value = data.setting_value;
        }
        if (data.agent_id !== undefined && cols.includes('agen_id')) {
          data.agen_id = data.agent_id;
        }

        // Paksa kepemilikan pada pembuatan record oleh agen (tidak bisa atas nama agen lain).
        if (req.user && req.user.role === 'agent') {
          if (OWNED_AGEN.has(col) && cols.includes('agen_id')) {
            data.agen_id = req.user.agent_id;
          }
        }
        if (col === 'nwh_agents') {
          if (data.phone !== undefined && cols.includes('telepon')) {
            data.telepon = data.phone;
          }
          // Force pending status for public registration (non-admin/non-super_admin)
          const role = (req.user && req.user.role) || '';
          if (role !== 'admin' && role !== 'super_admin') {
            data.status = 'Pending';
            data.approval_status = 'Pending';
          }
          // Auto-generate referral code if not provided
          if (!data.referral_code && cols.includes('referral_code')) {
            data.referral_code = 'REF-' + crypto.randomBytes(3).toString('hex').toUpperCase();
          }
        }

        const proceedInsert = (finalNup) => {
          if (finalNup && cols.includes('nup')) {
            data.nup = finalNup;
          }

          // Hanya ambil field yang benar-benar ada kolomnya (buang field asing spt expand)
          const fields = Object.keys(data).filter(k => k !== 'id' && cols.includes(k));
          const insertCols = ['id', ...fields];
          const values = [id, ...fields.map(f => data[f])];
          if (cols.includes('created_at')) { insertCols.push('created_at'); values.push(now); }
          if (cols.includes('updated_at')) { insertCols.push('updated_at'); values.push(now); }

          // === Consent Validation (nwh_jamaah) ===
          // Agen wajib centang semua consent sebelum mendaftarkan jamaah
          if (col === 'nwh_jamaah' && req.user && req.user.role !== 'admin' && req.user.role !== 'super_admin') {
            if (!data.consent_syarat_ketentuan || !data.consent_kebijakan_refund || !data.consent_data_pribadi) {
              return res.status(400).json({
                message: 'Semua persetujuan digital wajib dicentang sebelum mendaftarkan jamaah (Syarat & Ketentuan, Kebijakan Refund, Consent Data Pribadi).'
              });
            }
            // Set consent metadata
            data.consent_timestamp = now;
            data.consent_by_agent_id = req.user.agent_id || req.user.userId;
          }

          const placeholders = insertCols.map(() => '?').join(', ');
          const query = `INSERT INTO ${col} (${insertCols.join(', ')}) VALUES (${placeholders})`;

          db.run(query, values, function (err) {
            if (err) return res.status(400).json({ message: err.message });
            db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (gErr, row) => {
              const record = row ? toRecord(row, col, req.user) : toRecord({ id, ...data }, col, req.user);
              
              // === Booking Fee Threshold + Logistik Auto-Update (nwh_pembayaran) ===
              if (col === 'nwh_pembayaran' && data.jamaah_id) {
                runPaymentSideEffects(data.jamaah_id, data.jumlah || 0, id);
              }

              // Kirim Notifikasi jika Agen Baru mendaftar atau auto-approve
              if (col === 'nwh_agents') {
                if (record.approval_status === 'Approved') {
                  afterAgentApproved(id, () => {
                    db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (uErr, upRow) => {
                      res.status(201).json(toRecord(upRow, col, req.user));
                    });
                  });
                  return; // Tunggu callback selesai
                } else {
                  sendNotification(
                    'pendaftaran_agen',
                    'Pendaftaran Kemitraan Agen Baru',
                    `<h3>Pendaftaran Agen Baru</h3>
                     <p>Telah mendaftar calon agen kemitraan baru:</p>
                     <ul>
                       <li><strong>Nama Lengkap:</strong> ${record.nama}</li>
                       <li><strong>Email:</strong> ${record.email}</li>
                       <li><strong>Nomor Telepon:</strong> ${record.phone}</li>
                       <li><strong>Alamat/Kota:</strong> ${record.alamat}, ${record.kota}</li>
                       <li><strong>Waktu:</strong> ${new Date().toLocaleString('id-ID')}</li>
                     </ul>
                     <p>Silakan masuk ke halaman admin untuk meninjau dan melakukan persetujuan (approval).</p>`
                  );
                }
              }

              if (col === 'nwh_jamaah') {
                const prospekId = crypto.randomUUID();
                db.run(
                  `INSERT INTO prospek_akad (id, nama, email, telepon, paket, status, status_pipeline, agen_id, jamaah_id, created_at, updated_at)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                  [prospekId, record.nama, record.email || null, record.telepon || record.phone || '', record.paket || 'Umrah Standar', 'akad', 'akad', record.agen_id || null, record.id, now, now],
                  (prospErr) => {
                    if (prospErr) console.error('Failed to auto-create prospek in collections:', prospErr.message);
                  }
                );
              }

              res.status(201).json(record);
            });
          });
        };

        const finalizeJamaahInsert = () => {
          if (col === 'nwh_jamaah' && !data.nup && cols.includes('nup')) {
            const currentYear = new Date().getFullYear();
            // Ambil NUP tertinggi, BUKAN COUNT(*) -- lihat catatan di auth.js.
            db.get(
              "SELECT nup FROM nwh_jamaah WHERE nup LIKE ? ORDER BY nup DESC LIMIT 1",
              [`NUP-${currentYear}-%`],
              (nErr, row) => {
                const lastNum = row && row.nup ? parseInt(String(row.nup).split('-').pop(), 10) : 0;
                const nextNum = (Number.isNaN(lastNum) ? 0 : lastNum) + 1;
                const paddedNum = String(nextNum).padStart(4, '0');
                proceedInsert(`NUP-${currentYear}-${paddedNum}`);
              }
            );
          } else {
            proceedInsert(data.nup);
          }
        };

        if (col === 'nwh_jamaah' && data.email && cols.includes('user_id')) {
          db.get('SELECT id FROM users WHERE email = ?', [data.email], (err, row) => {
            if (row) {
              data.user_id = row.id;
              finalizeJamaahInsert();
            } else {
              const userId = crypto.randomUUID();
              const tempPass = data.temp_password || Math.random().toString(36).slice(-8);
              data.temp_password = tempPass;
              const bcrypt = require('bcryptjs');
              const salt = bcrypt.genSaltSync(10);
              const hash = bcrypt.hashSync(tempPass, salt);
              db.run(
                'INSERT INTO users (id, email, password_hash, full_name, role) VALUES (?, ?, ?, ?, ?)',
                [userId, data.email, hash, data.nama || '', 'jamaah'],
                (err) => {
                  if (!err) data.user_id = userId;
                  finalizeJamaahInsert();
                }
              );
            }
          });
        } else {
          finalizeJamaahInsert();
        }
      });
      } // akhir proceedCreate
    });
  };

  // Agent registration (creation in nwh_agents) is public
  if (col === 'nwh_agents') {
    handleRequest();
  } else {
    authenticateToken(req, res, handleRequest);
  }
});

// Helper to handle auto-creation of user credentials upon agent approval
function afterAgentApproved(agentId, cb) {
  db.get('SELECT email, nama, user_id, temp_password FROM nwh_agents WHERE id = ?', [agentId], (err, agent) => {
    if (err || !agent) return cb ? cb() : null;
    
    // Check if user already exists
    db.get('SELECT id FROM users WHERE email = ?', [agent.email], (uErr, user) => {
      if (uErr) return cb ? cb() : null;
      
      const crypto = require('crypto');
      const bcrypt = require('bcryptjs');
      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);

      if (!user) {
        // Generate random 8-character password (alphanumeric)
        const passwordChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let randomPassword = '';
        for (let i = 0; i < 8; i++) {
          randomPassword += passwordChars.charAt(Math.floor(Math.random() * passwordChars.length));
        }
        
        const newUserId = crypto.randomUUID();
        const passwordHash = bcrypt.hashSync(randomPassword, 10);

        db.run(
          `INSERT INTO users (id, email, password_hash, full_name, role)
           VALUES (?, ?, ?, ?, 'agent')`,
          [newUserId, agent.email, passwordHash, agent.nama],
          (insErr) => {
            if (!insErr) {
              // Update agent record's user_id and store temp_password
              db.run(
                'UPDATE nwh_agents SET user_id = ?, temp_password = ? WHERE id = ?',
                [newUserId, randomPassword, agentId],
                () => {
                  // Email selamat datang berisi kredensial akun -- hanya dikirim
                  // sekali di sini, saat akun benar-benar baru dibuat (bukan di
                  // cabang "user sudah ada" di bawah, karena tidak ada password
                  // baru untuk dikirim di sana).
                  sendEmail(
                    agent.email,
                    'Selamat Bergabung! Akun Agen Anda Telah Disetujui',
                    `<h3>Selamat Datang, ${agent.nama}!</h3>
                     <p>Pengajuan kemitraan agen Anda telah <strong>disetujui</strong> oleh tim kami. Berikut adalah kredensial untuk masuk ke Portal Agen:</p>
                     <ul>
                       <li><strong>Email:</strong> ${agent.email}</li>
                       <li><strong>Password:</strong> ${randomPassword}</li>
                     </ul>
                     <p>Silakan login melalui <a href="${process.env.FRONTEND_URL || 'https://bahanapartnership.com'}/login">halaman login agen</a> menggunakan kredensial di atas.</p>
                     <p><strong>Demi keamanan akun Anda, mohon segera ganti password setelah login pertama dan lakukan penggantian password secara berkala.</strong></p>
                     <p>Selamat bergabung dan sukses selalu!</p>`
                  );
                  if (cb) cb();
                }
              );
            } else {
              if (cb) cb();
            }
          }
        );
      } else {
        // User already exists, link them if user_id is empty
        if (!agent.user_id) {
          db.run('UPDATE nwh_agents SET user_id = ? WHERE id = ?', [user.id, agentId], () => {
            if (cb) cb();
          });
        } else {
          if (cb) cb();
        }
      }
    });
  });
}

// PATCH update
router.patch('/:col/records/:id', authenticateToken, uploadMiddleware, (req, res) => {
  const { col, id } = req.params;
  const updates = req.body || {};

  isAllowed(col, (tableOk) => {
    if (!tableOk) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

    // Kebijakan akses per-role untuk operasi update.
    const decision = access(col, 'update', req.user);
    if (!decision.ok) return res.status(decision.status).json({ message: decision.message });

    db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (err, row) => {
      if (err || !row) return res.status(404).json({ message: 'Record tidak ditemukan' });

      const proceed = () => {
      getColumns(col, (cols) => {
      // Buang field terlindungi untuk role non-admin (role, status_pembayaran, fee_percentage, dll).
      const { removed } = filterWritableFields(col, updates, req.user);
      removed.forEach((k) => { delete updates[k]; });

      // Map incoming fields to database columns
      if (col === 'nwh_settings') {
        if (updates.setting_key !== undefined) updates.key = updates.setting_key;
        if (updates.setting_value !== undefined) updates.value = updates.setting_value;
      }
      if (updates.agent_id !== undefined && cols.includes('agen_id')) {
        updates.agen_id = updates.agent_id;
      }
      if (col === 'nwh_agents') {
        if (updates.phone !== undefined && cols.includes('telepon')) {
          updates.telepon = updates.phone;
        }
        // (M4) Password TIDAK lagi disimpan plaintext di temp_password.
        // Sinkronisasi ke users.password_hash (di-hash) ditangani di blok bawah.
      }

      const fields = Object.keys(updates).filter(k => k !== 'id' && cols.includes(k));
      if (fields.length === 0) {
        return db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (e, row) =>
          row ? res.json(toRecord(row, col, req.user)) : res.status(404).json({ message: 'Record tidak ditemukan' })
        );
      }

      const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
      const setParts = fields.map(f => `${f} = ?`);
      const values = fields.map(f => updates[f]);
      if (cols.includes('updated_at')) { setParts.push('updated_at = ?'); values.push(now); }
      values.push(id);

      const query = `UPDATE ${col} SET ${setParts.join(', ')} WHERE id = ?`;
      db.run(query, values, function (err) {
        if (err) return res.status(400).json({ message: err.message });
        if (this.changes === 0) return res.status(404).json({ message: 'Record tidak ditemukan' });
        
        const sendResponse = () => {
          db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (gErr, row) => {
            if (gErr || !row) return res.status(404).json({ message: 'Record tidak ditemukan' });
            const record = toRecord(row, col, req.user);

            // Check if a single commission was paid out
            if (col === 'nwh_komisi' && updates.status_pencairan === 'Dicairkan') {
              const formatRupiah = (val) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(val);
              sendNotification(
                'pencairan_komisi',
                'Pencairan Komisi Agen Selesai',
                `<h3>Pencairan Komisi Berhasil</h3>
                 <p>Telah dilakukan pencairan komisi untuk agen berikut:</p>
                 <ul>
                   <li><strong>Nama Agen:</strong> ${record.nama_agent || '-'}</li>
                   <li><strong>Nominal Komisi:</strong> ${formatRupiah(record.nominal_komisi || 0)}</li>
                   <li><strong>Rekening Tujuan:</strong> ${record.nama_bank} - ${record.no_rekening} (a.n. ${record.atas_nama})</li>
                   <li><strong>Catatan:</strong> ${record.catatan || '-'}</li>
                   <li><strong>Waktu:</strong> ${new Date().toLocaleString('id-ID')}</li>
                 </ul>`
              );
            }

            res.json(record);
          });
        };

        // Trigger auto account generation if approved
        if (col === 'nwh_agents' && updates.approval_status === 'Approved') {
          afterAgentApproved(id, () => {
            // Run side effects on agents if needed
            sendResponse();
          });
        } else if ((col === 'nwh_agents' || col === 'nwh_jamaah') && (updates.email !== undefined || updates.password !== undefined)) {
          // Sync email & password to users table
          const bcrypt = require('bcryptjs');
          const userId = row.user_id;
          if (userId) {
            const userUpdates = [];
            const userParams = [];
            if (updates.email !== undefined) {
              userUpdates.push('email = ?');
              userParams.push(updates.email);
            }
            if (updates.password !== undefined && updates.password.trim() !== '') {
              const hash = bcrypt.hashSync(updates.password, 10);
              userUpdates.push('password_hash = ?');
              userParams.push(hash);
              
              // Also update temp_password in the collection
              db.run(`UPDATE ${col} SET temp_password = ? WHERE id = ?`, [updates.password, id], (err) => {
                if (err) console.error(`Failed to update temp_password in ${col}:`, err.message);
              });
            }
            if (userUpdates.length > 0) {
              userParams.push(userId);
              db.run(`UPDATE users SET ${userUpdates.join(', ')} WHERE id = ?`, userParams, (uErr) => {
                if (uErr) console.error('Failed to sync user credentials:', uErr.message);
                sendResponse();
              });
            } else {
              sendResponse();
            }
          } else {
            sendResponse();
          }
        } else {
          // === Booking Fee Threshold + Logistik Auto-Update (nwh_pembayaran) on PATCH ===
          if (col === 'nwh_pembayaran') {
            const jId = updates.jamaah_id || row.jamaah_id;
            const amt = updates.jumlah !== undefined ? updates.jumlah : row.jumlah;
            if (jId) {
              runPaymentSideEffects(jId, amt, id);
            }
          }
          sendResponse();
        }
      });
    });
      };

      // Verifikasi kepemilikan (non-admin) sebelum mengeksekusi update.
      if (!decision.ownership) return proceed();
      decision.ownership.verify(row, (owned) => {
        if (!owned) return res.status(403).json({ message: 'Akses ditolak: Anda tidak memiliki wewenang untuk mengubah data ini.' });
        proceed();
      });
    });
  });
});

// Helper function to handle payment side effects (Booking Fee & Logistik Threshold)
function runPaymentSideEffects(jamaahId, jumlah, pembayaranId) {
  // 1. Fetch jamaah info to get harga_paket and agen_id
  db.get(
    'SELECT harga_paket, nominal, agen_id FROM nwh_jamaah WHERE id = ?',
    [jamaahId],
    (jErr, jRow) => {
      if (jErr || !jRow) return;
      
      const price = jRow.harga_paket || jRow.nominal || 30000000;
      const agenId = jRow.agen_id;

      // Calculate total terbayar for the jamaah
      db.get(
        'SELECT COALESCE(SUM(jumlah), 0) as total FROM nwh_pembayaran WHERE jamaah_id = ? AND status != ?',
        [jamaahId, 'Gagal'],
        (err, row) => {
          if (err || !row) return;
          const totalTerbayar = row.total;

          // Determine status_pembayaran, status, and status_jamaah
          let statusPembayaran = 'Pending';
          let statusJamaah = 'Baru';
          
          if (totalTerbayar >= price) {
            statusPembayaran = 'Lunas';
            statusJamaah = 'Aktif';
          } else if (totalTerbayar > 0) {
            statusPembayaran = 'Cicilan';
            statusJamaah = 'Proses';
          }

          let statusLogistikUpdate = '';
          if (totalTerbayar >= 2000000) {
            statusLogistikUpdate = ", status_logistik = 'Siap Diambil'";
          }

          // Update total_terbayar, status_pembayaran, status, and status_jamaah on nwh_jamaah
          db.run(
            `UPDATE nwh_jamaah SET 
               total_terbayar = ?, 
               status_pembayaran = ?, 
               status = ?, 
               status_jamaah = ? 
               ${statusLogistikUpdate} 
             WHERE id = ?`,
            [totalTerbayar, statusPembayaran, statusJamaah, statusJamaah, jamaahId],
            (updErr) => {
              if (updErr) {
                console.error('Error updating jamaah status:', updErr);
              } else {
                // Sync to prospek_akad.status
                let prospekStatus = 'prospek';
                if (statusPembayaran === 'Lunas') {
                  prospekStatus = 'lunas';
                } else if (statusPembayaran === 'Cicilan') {
                  prospekStatus = 'dp';
                }
                db.run(
                  'UPDATE prospek_akad SET status = ? WHERE jamaah_id = ?',
                  [prospekStatus, jamaahId],
                  (pErr) => {
                    if (pErr) console.error('Error syncing prospek status:', pErr);
                  }
                );
              }
            }
          );

          // Calculate and save commission if the jamaah is registered under an agent
          if (agenId) {
            calculateAndSaveCommission(agenId, jamaahId, jumlah, pembayaranId, price);
          }
        }
      );
    }
  );

  // 2. Booking Fee (amount >= 200,000) -> Lock slot
  if (jumlah >= 200000) {
    // Confirm booking fee and lock slot on payment record if not already locked
    db.get(
      'SELECT slot_locked FROM nwh_pembayaran WHERE id = ?',
      [pembayaranId],
      (pErr, pRow) => {
        if (pErr || (pRow && pRow.slot_locked)) return; // Already locked

        db.run(
          'UPDATE nwh_pembayaran SET booking_fee_confirmed = 1, slot_locked = 1 WHERE id = ?',
          [pembayaranId],
          (updErr) => {
            if (updErr) return;

            // Retrieve the package for this jamaah to increment kuota_locked
            db.get(
              'SELECT paket FROM nwh_jamaah WHERE id = ?',
              [jamaahId],
              (jErr, jRow) => {
                if (jErr || !jRow || !jRow.paket) return;

                db.get(
                  'SELECT id FROM nwh_paket WHERE id = ? OR nama = ? OR nama_paket = ?',
                  [jRow.paket, jRow.paket, jRow.paket],
                  (pkgErr, pkgRow) => {
                    if (pkgErr || !pkgRow) return;

                    db.run(
                      'UPDATE nwh_paket SET kuota_locked = kuota_locked + 1 WHERE id = ?',
                      [pkgRow.id]
                    );
                  }
                );
              }
            );
          }
        );
      }
    );
  }
}

// Helper to calculate and save commission based on cumulative omzet tiers
function calculateAndSaveCommission(agenId, jamaahId, paymentAmount, pembayaranId, price) {
  // Let's first query nwh_agen_omzet to see if there is any last_reset_date
  db.get(
    'SELECT last_reset_date FROM nwh_agen_omzet WHERE agen_id = ?',
    [agenId],
    (err, omzetRow) => {
      const lastResetDate = omzetRow ? omzetRow.last_reset_date : null;
      
      // Sum all successful payments for this agent (after last_reset_date if it exists)
      let query = `SELECT COALESCE(SUM(jumlah), 0) as total_omzet FROM nwh_pembayaran WHERE agen_id = ? AND status != 'Gagal'`;
      const params = [agenId];
      if (lastResetDate) {
        query += ` AND (created_at > ? OR tanggal_pembayaran > ?)`;
        params.push(lastResetDate, lastResetDate);
      }
      
      db.get(query, params, (oErr, oRow) => {
        if (oErr) return;
        const totalOmzet = oRow ? oRow.total_omzet : 0;
        
        // Determine Tier based on totalOmzet
        let rate = 0.02; // default Tier 1
        let tierName = 'Tier 1';
        if (totalOmzet > 1500000000) {
          rate = 0.03;
          tierName = 'Tier 4';
        } else if (totalOmzet > 550000000) {
          rate = 0.028;
          tierName = 'Tier 3';
        } else if (totalOmzet > 300000000) {
          rate = 0.025;
          tierName = 'Tier 2';
        }
        
        const nominalKomisi = Math.round(paymentAmount * rate);
        
        // Fetch agent details
        db.get(
          'SELECT nama, rekening, nama_bank, atas_nama FROM nwh_agents WHERE id = ?',
          [agenId],
          (aErr, agent) => {
            if (aErr || !agent) return;
            
            const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
            const crypto = require('crypto');
            
            // Insert or update nwh_agen_omzet to keep it in sync
            db.run(
              `INSERT INTO nwh_agen_omzet (id, agen_id, total_omzet, current_tier, current_rate, updated_at)
               VALUES (?, ?, ?, ?, ?, ?)
               ON CONFLICT(agen_id) DO UPDATE SET
                 total_omzet = excluded.total_omzet,
                 current_tier = excluded.current_tier,
                 current_rate = excluded.current_rate,
                 updated_at = excluded.updated_at`,
              [crypto.randomUUID(), agenId, totalOmzet, tierName, rate, now]
            );
            
            // Insert or update commission record
            db.get('SELECT id FROM nwh_komisi WHERE id = ?', [pembayaranId], (kErr, kRow) => {
              if (kRow) {
                // Update
                db.run(
                  `UPDATE nwh_komisi SET 
                     nominal_komisi = ?, persentase_komisi = ?, nilai_paket = ?, 
                     nama_agent = ?, no_rekening = ?, nama_bank = ?, atas_nama = ?, 
                     current_month_omzet = ?, current_tier = ?, estimated_komisi = ?, updated_at = ?
                   WHERE id = ?`,
                  [
                    nominalKomisi, rate, price, 
                    agent.nama, agent.rekening, agent.nama_bank, agent.atas_nama, 
                    totalOmzet, tierName, nominalKomisi, now, pembayaranId
                  ]
                );
              } else {
                // Insert
                db.run(
                  `INSERT INTO nwh_komisi (
                     id, agen_id, jamaah_id, nominal_komisi, persentase_komisi, nilai_paket, 
                     nama_agent, no_rekening, nama_bank, atas_nama, status, status_pencairan, 
                     current_month_omzet, current_tier, estimated_komisi, created_at, updated_at
                  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', 'Belum Dicairkan', ?, ?, ?, ?, ?)`,
                  [
                    pembayaranId, agenId, jamaahId, nominalKomisi, rate, price, 
                    agent.nama, agent.rekening, agent.nama_bank, agent.atas_nama, 
                    totalOmzet, tierName, nominalKomisi, now, now
                  ]
                );
              }
            });
          }
        );
      });
    }
  );
}

function getBillingPeriod() {
  const d = new Date();
  const year = d.getFullYear();
  const month = d.getMonth();
  const date = d.getDate();
  
  let start, end;
  if (date <= 20) {
    // 21st of previous month to 20th of this month
    start = new Date(year, month - 1, 21, 0, 0, 0, 0);
    end = new Date(year, month, 20, 23, 59, 59, 999);
  } else {
    // 21st of this month to 20th of next month
    start = new Date(year, month, 21, 0, 0, 0, 0);
    end = new Date(year, month + 1, 20, 23, 59, 59, 999);
  }
  return { start, end };
}

// DELETE
router.delete('/:col/records/:id', authenticateToken, (req, res) => {
  const { col, id } = req.params;
  isAllowed(col, (tableOk) => {
    if (!tableOk) return res.status(404).json({ message: `Koleksi '${col}' tidak ditemukan` });

    if (col === 'nwh_paket') {
      return res.status(400).json({ message: 'Paket tidak dapat dihapus untuk menjaga data audit, silakan ubah status paket menjadi suspended.' });
    }

    const decision = access(col, 'delete', req.user);
    if (!decision.ok) return res.status(decision.status).json({ message: decision.message });

    db.get(`SELECT * FROM ${col} WHERE id = ?`, [id], (err, row) => {
      if (err || !row) return res.status(404).json({ message: 'Record tidak ditemukan' });

      // Tabel anak yang harus ikut dibersihkan saat induknya dihapus.
      // SQLite TIDAK menegakkan FOREIGN KEY secara default (PRAGMA foreign_keys
      // OFF), jadi klausa ON DELETE CASCADE di schema.sql tidak pernah berjalan.
      // Akibatnya menghapus jamaah meninggalkan pembayaran/komisi/prospek yatim
      // yang tetap ikut terhitung di laporan keuangan tapi tidak punya induk
      // (terbukti di produksi: 1 pembayaran Rp 1.500.000 tanpa jamaah).
      // Dibersihkan manual di sini, bukan lewat PRAGMA, supaya tidak mengubah
      // perilaku seluruh koneksi DB menjelang rilis.
      const CASCADE = {
        nwh_jamaah: [
          ['nwh_pembayaran', 'jamaah_id'], ['nwh_komisi', 'jamaah_id'],
          ['prospek_akad', 'jamaah_id'], ['nwh_jamaah_dokumen', 'jamaah_id'],
          ['nwh_jamaah_kesehatan', 'jamaah_id'], ['nwh_invoice', 'jamaah_id'],
          ['refund_requests', 'jamaah_id'], ['nwh_surat_rekomendasi', 'jamaah_id'],
        ],
      };

      const doDelete = () => {
        const children = CASCADE[col] || [];
        let pending = children.length;

        const removeParent = () => {
          db.run(`DELETE FROM ${col} WHERE id = ?`, [id], function (err) {
            if (err) return res.status(500).json({ message: err.message });
            if (this.changes === 0) return res.status(404).json({ message: 'Record tidak ditemukan' });
            res.json({ id });
          });
        };

        if (!pending) return removeParent();
        children.forEach(([childTable, fk]) => {
          db.run(`DELETE FROM ${childTable} WHERE ${fk} = ?`, [id], (cErr) => {
            // Tabel anak bisa saja belum ada di DB lama -- jangan gagalkan penghapusan.
            if (cErr) console.warn(`[CASCADE] gagal bersihkan ${childTable}:`, cErr.message);
            if (--pending === 0) removeParent();
          });
        });
      };

      // Verifikasi kepemilikan untuk role non-admin sebelum menghapus.
      if (!decision.ownership) return doDelete();
      decision.ownership.verify(row, (owned) => {
        if (!owned) return res.status(403).json({ message: 'Akses ditolak: Anda tidak memiliki wewenang untuk menghapus data ini.' });
        doDelete();
      });
    });
  });
});

module.exports = router;
