/**
 * Kebijakan akses untuk proxy CRUD generik (collections.js).
 *
 * Endpoint /api/collections/:col/records melayani SELURUH tabel lewat satu jalur.
 * Sebelumnya nyaris tanpa kontrol role/ownership sehingga akun apa pun bisa:
 *  - PATCH /users → naikkan diri jadi super_admin
 *  - GET /nwh_agents → baca temp_password & rekening semua agen
 *  - GET /nwh_password_reset_tokens → ambil-alih akun
 *
 * Modul ini memusatkan keputusan akses: siapa boleh melakukan operasi apa pada
 * koleksi mana, dan filter kepemilikan (ownership) untuk role non-admin.
 */
const db = require('../db');

const ADMIN_TIER = ['super_admin', 'admin', 'operasional', 'finance'];
const ADMIN_STRICT = ['super_admin', 'admin'];

// Koleksi yang TIDAK PERNAH boleh diakses lewat proxy generik (secret/audit/config).
// Akses ke data ini hanya lewat endpoint khusus yang punya kontrol sendiri.
const GENERIC_DENY = new Set([
  'nwh_password_reset_tokens',
  'nwh_email_config',
  'nwh_whatsapp_config',
  'nwh_admin_settings',
  'audit_trails',
  'nwh_audit_log',
]);

// Koleksi finansial/administratif: baca & tulis hanya untuk admin-tier.
const ADMIN_ONLY = new Set([
  'nwh_invoice', 'nwh_pengeluaran', 'fee_transactions', 'nwh_agen_omzet',
  'nwh_komisi_pencairan_history', 'nwh_bulk_pencairan', 'nwh_komisi_alerts',
  'nwh_komisi_history', 'nwh_komisi_tiers', 'nwh_approvals', 'nwh_campaigns',
  'nwh_campaign_analytics', 'nwh_predictions', 'nwh_feedback',
  'agent_monthly_report', 'kunjungan_site', 'nwh_site_visits', 'nwh_email_logs'
]);

// Koleksi milik agen (difilter agen_id). Jamaah punya akses baca terbatas ke sebagian.
const OWNED_AGEN = new Set([
  'nwh_jamaah', 'nwh_komisi', 'prospek_akad', 'nwh_pembayaran',
  'refund_requests', 'nwh_penjualan',
]);

// Tabel anak jamaah (difilter jamaah_id). Agen dibatasi ke jamaah miliknya.
const JAMAAH_CHILD = new Set([
  'nwh_jamaah_dokumen', 'nwh_jamaah_kesehatan', 'perjalanan',
  'milestone_perjalanan', 'foto_jamaah', 'komunikasi', 'kesehatan',
  'jamaah_documents', 'nwh_surat_rekomendasi', 'nwh_rekomendasi_paspor',
]);

function stripSensitive(record, user) {
  if (!record || typeof record !== 'object') return record;
  const c = { ...record };
  delete c.password_hash;
  
  const role = user?.role;
  const isStrictAdmin = ['super_admin', 'admin', 'operasional', 'finance'].includes(role);
  const isOwnerAgent = role === 'agent' && user?.agent_id && (c.agen_id === user.agent_id || c.id === user.agent_id);
  
  if (!isStrictAdmin && !isOwnerAgent) {
    delete c.temp_password;
    delete c.ktp; // NIK agen (ciphertext) - akses via endpoint khusus bermasking
    delete c.nik; // NIK jamaah (ciphertext) - akses via endpoint khusus bermasking
  }
  
  return c;
}

// Field yang tidak boleh ditulis oleh NON-admin-tier lewat proxy generik.
const PROTECTED_WRITE_FIELDS = {
  users: ['role', 'password_hash', 'email', 'id'],
  nwh_agents: ['approval_status', 'status', 'fee_percentage', 'kyc_status', 'temp_password', 'user_id', 'role'],
  nwh_jamaah: ['agen_id', 'status_pembayaran', 'nominal', 'harga_paket', 'total_terbayar'],
  nwh_komisi: ['status_pencairan', 'nominal_komisi', 'status', 'agen_id', 'tanggal_pencairan'],
  nwh_pembayaran: [],
  refund_requests: ['status', 'jumlah', 'fraud_check_passed', 'agen_id'],
};

/**
 * Buang field terlindungi dari payload tulis untuk role non-admin.
 * @returns {{ updates: object, removed: string[] }}
 */
function filterWritableFields(col, updates, user) {
  const role = user && user.role;
  if (ADMIN_TIER.includes(role)) return { updates, removed: [] };
  const protectedFields = PROTECTED_WRITE_FIELDS[col] || [];
  const removed = [];
  const clean = {};
  for (const k of Object.keys(updates)) {
    if (protectedFields.includes(k)) { removed.push(k); continue; }
    clean[k] = updates[k];
  }
  return { updates: clean, removed };
}

// ── Deskriptor ownership ──────────────────────────────────────────────
// { sql, params, verify(row, cb) } — sql/params untuk filter LIST, verify untuk single-record.
function ownByColumn(column, value) {
  return {
    sql: `${column} = ?`,
    params: [value],
    verify: (row, cb) => cb(!!row && row[column] != null && String(row[column]) === String(value)),
  };
}
function ownJamaahChildForAgent(agentId) {
  return {
    sql: `jamaah_id IN (SELECT id FROM nwh_jamaah WHERE agen_id = ?)`,
    params: [agentId],
    verify: (row, cb) => {
      if (!row || !row.jamaah_id) return cb(false);
      db.get('SELECT 1 FROM nwh_jamaah WHERE id = ? AND agen_id = ?', [row.jamaah_id, agentId], (e, r) => cb(!!r));
    },
  };
}

const HIDDEN = { ok: false, status: 404, message: 'Koleksi tidak ditemukan' };
const DENY = { ok: false, status: 403, message: 'Akses ditolak: Anda tidak memiliki wewenang atas data ini.' };
const ALLOW = (ownership = null) => ({ ok: true, ownership });

/**
 * Keputusan akses untuk (koleksi, aksi, user).
 * @param {string} col nama tabel
 * @param {'list'|'view'|'create'|'update'|'delete'} action
 * @param {object|undefined} user req.user (undefined = belum login)
 * @returns {{ ok, status?, message?, ownership? }}
 */
function access(col, action, user) {
  const role = user && user.role;
  const isAdmin = ADMIN_TIER.includes(role);
  const isRead = action === 'list' || action === 'view';

  if (GENERIC_DENY.has(col)) return HIDDEN;

  // users — paling sensitif
  if (col === 'users') {
    if (action === 'create') return DENY;              // hanya via /api/auth/*
    if (action === 'delete') return ADMIN_STRICT.includes(role) ? ALLOW() : DENY;
    if (action === 'list') return ADMIN_STRICT.includes(role) ? ALLOW() : DENY;
    if (action === 'view') return isAdmin ? ALLOW() : (user ? ALLOW(ownByColumn('id', user.id)) : DENY);
    if (action === 'update') {
      if (role === 'super_admin') return ALLOW();
      // Selain super_admin hanya boleh update dirinya (field terlindungi tetap dibuang).
      return user && user.id ? ALLOW(ownByColumn('id', user.id)) : DENY;
    }
  }

  // nwh_agents
  if (col === 'nwh_agents') {
    if (action === 'create') return ALLOW();           // registrasi publik (handler paksa status Pending)
    if (isAdmin) return ALLOW();
    if (role === 'agent') {
      if (action === 'delete') return DENY;
      return ALLOW(ownByColumn('user_id', user.id));   // hanya profil sendiri
    }
    return DENY;
  }

  // koleksi finansial/admin
  if (ADMIN_ONLY.has(col)) return isAdmin ? ALLOW() : DENY;

  // koleksi milik agen
  if (OWNED_AGEN.has(col)) {
    if (isAdmin) return ALLOW();
    if (role === 'agent') return ALLOW(ownByColumn('agen_id', user.agent_id));
    if (role === 'jamaah') {
      if (col === 'nwh_jamaah') return isRead ? ALLOW(ownByColumn('user_id', user.id)) : DENY;
      if (col === 'nwh_pembayaran' || col === 'refund_requests') {
        return isRead ? ALLOW(ownByColumn('jamaah_id', user.jamaah_id)) : DENY;
      }
      return DENY;
    }
    return DENY;
  }

  // tabel anak jamaah
  if (JAMAAH_CHILD.has(col)) {
    if (isAdmin) return ALLOW();
    if (role === 'agent') return ALLOW(ownJamaahChildForAgent(user.agent_id));
    if (role === 'jamaah') return ALLOW(ownByColumn('jamaah_id', user.jamaah_id));
    return DENY;
  }

  // default: baca = terautentikasi, tulis = admin-tier
  if (isRead) return user ? ALLOW() : DENY;
  return isAdmin ? ALLOW() : DENY;
}

module.exports = {
  access,
  stripSensitive,
  filterWritableFields,
  ADMIN_TIER,
  OWNED_AGEN,
  GENERIC_DENY,
};
