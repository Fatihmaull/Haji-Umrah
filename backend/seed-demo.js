/**
 * Seed data demo skala ratusan untuk sistem NWH.
 * Mengisi paket, agen, jamaah, pembayaran, invoice, komisi, pengeluaran,
 * prospek, kesehatan/dokumen review, refund, dan kunjungan site.
 *
 * Nilai status dibuat cocok dengan yang dibaca frontend:
 *  - nwh_agents.approval_status : Approved | Pending | Rejected
 *  - nwh_pembayaran.status      : Lunas | Sebagian | Pending | Overdue
 *  - nwh_komisi.status_pencairan: Dicairkan | Belum Dicairkan
 *  - prospek_akad.status        : Prospek baru | Akad | Batal
 *  - jamaah.status_pembayaran   : Lunas | Cicilan | Pending
 *  - jamaah.status_kesiapan     : Siap Berangkat | Dalam Proses | Belum Mulai
 *  - jamaah.status_kesehatan    : Sehat | warning | kritis
 *  - jamaah_dokumen.status_verifikasi : uploaded | approved | rejected
 *  - jamaah_kesehatan.status_review   : pending | approved | rejected
 *
 * Jalankan: node seed-demo.js
 */
const path = require('path');
const crypto = require('crypto');
const sqlite3 = require('sqlite3').verbose();

let db;

if (require.main === module) {
  const dbPath = process.env.DATABASE_PATH
    ? path.resolve(process.env.DATABASE_PATH)
    : path.resolve(__dirname, 'haji_umrah.db');
  db = new sqlite3.Database(dbPath);
}

const uid = () => crypto.randomUUID();
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(min + Math.random() * (max - min + 1));
const money = (n) => Math.round(n);
// Tanggal acak dalam N hari ke belakang -> 'YYYY-MM-DD HH:MM:SS'
const daysAgo = (maxDays) => {
  const d = new Date();
  d.setDate(d.getDate() - randInt(0, maxDays));
  d.setHours(randInt(6, 21), randInt(0, 59), 0, 0);
  return d.toISOString().replace('T', ' ').substring(0, 19);
};
const daysAhead = (maxDays) => {
  const d = new Date();
  d.setDate(d.getDate() + randInt(1, maxDays));
  return d.toISOString().replace('T', ' ').substring(0, 19);
};

const firstBoys = ['Ahmad', 'Muhammad', 'Budi', 'Joko', 'Bambang', 'Agus', 'Eko', 'Heri', 'Yusuf', 'Rudi', 'Wawan', 'Dedi', 'Hendra', 'Andi', 'Taufik', 'Irfan', 'Fajar', 'Aditya', 'Rian', 'Bayu', 'Hasan', 'Zaki', 'Ridho', 'Arif'];
const firstGirls = ['Siti', 'Ani', 'Sri', 'Dewi', 'Rina', 'Sari', 'Indah', 'Fitri', 'Dian', 'Lestari', 'Evi', 'Yanti', 'Wulan', 'Ratih', 'Mega', 'Putri', 'Novi', 'Kartika', 'Amalia', 'Tri', 'Nurul', 'Hana', 'Aisyah', 'Laila'];
const lastNames = ['Fauzi', 'Hidayat', 'Setiawan', 'Wijaya', 'Saputra', 'Pratama', 'Lestari', 'Handayani', 'Rahmawati', 'Utami', 'Susanti', 'Kurniawan', 'Nugroho', 'Budiman', 'Wibowo', 'Santoso', 'Gunawan', 'Sutrisno', 'Siregar', 'Lubis', 'Maulana', 'Ramadhan', 'Hakim', 'Yulianti'];
const kotas = ['Jakarta', 'Bandung', 'Surabaya', 'Medan', 'Semarang', 'Makassar', 'Yogyakarta', 'Palembang', 'Bekasi', 'Depok', 'Tangerang', 'Bogor', 'Malang', 'Solo'];
const banks = ['BSI', 'Bank Muamalat', 'BNI Syariah', 'Mandiri', 'BCA', 'BRI'];
const metodePembayaran = ['Transfer Bank', 'Virtual Account', 'Tunai', 'QRIS', 'Kartu Kredit'];

function randName() {
  const isBoy = Math.random() > 0.5;
  const first = isBoy ? pick(firstBoys) : pick(firstGirls);
  return `${first} ${pick(lastNames)}`;
}

// Paket referensi (harga realistis Umrah/Haji)
const PAKET = [
  { 
    nama: 'Umroh Nyaman Tidak Perlu Mahal - Paket 9 Hari (Bintang 3)', 
    nama_paket: 'Umroh Nyaman Tidak Perlu Mahal - Paket 9 Hari (Bintang 3)', 
    kategori: 'Umrah', 
    harga: 27500000, 
    brand: 'NWH', 
    durasi_hari: 9, 
    fasilitas: 'Hotel Bintang 3, Tiket PP Ekonomi, Visa Umrah, Muthawwif, Makan 3x Sehari, Perlengkapan Umrah, City Tour Thaif, Kereta Cepat Haramain', 
    foto: '/images/flyer.png',
    deskripsi: 'Umroh nyaman tidak perlu mahal bersama PT Nur Wisata Haramain. Akomodasi hotel bintang 3 dekat masjid, penerbangan nyaman, gratis perlengkapan dan city tour Thaif senilai Rp 2.000.000.' 
  },
  { 
    nama: 'Umrah Syawal 1445 H - Paket 9 Hari Bintang 4', 
    nama_paket: 'Umrah Syawal 1445 H - Paket 9 Hari Bintang 4', 
    kategori: 'Umrah', 
    harga: 31500000, 
    brand: 'Badar', 
    durasi_hari: 9, 
    fasilitas: 'Hotel Bintang 4, Tiket PP Ekonomi, Visa Umrah, Muthawwif, Makan 3x Sehari, Perlengkapan VIP, City Tour Thaif, Kereta Cepat Haramain', 
    foto: '/images/Paket%209%20hari%20bintang%204.png',
    deskripsi: 'Promo Umrah Syawal 1445 H dengan akomodasi hotel bintang 4, penerbangan langsung Saudi Arabian Airlines, dan free City Tour Thaif serta Kereta Cepat Haramain.' 
  },
  { 
    nama: 'Umrah Syawal 1445 H - Paket 12 Hari', 
    nama_paket: 'Umrah Syawal 1445 H - Paket 12 Hari', 
    kategori: 'Umrah Plus', 
    harga: 34500000, 
    brand: 'Badar', 
    durasi_hari: 12, 
    fasilitas: 'Hotel Bintang 4, City Tour Turki, Tiket PP, Visa Umrah, Muthawwif, Makan 3x Sehari, Perlengkapan VIP, City Tour Thaif, Kereta Cepat Haramain', 
    foto: '/images/Paket%2012%20hari.png',
    deskripsi: 'Paket perjalanan Umrah selama 12 hari penuh dengan kenyamanan ekstra, akomodasi bintang 4, direct flight, dan program ziarah lengkap di Makkah, Madinah, serta Thaif.' 
  },
  { 
    nama: 'Umrah Syawal 1445 H - Paket 9 Hari Bintang 5', 
    nama_paket: 'Umrah Syawal 1445 H - Paket 9 Hari Bintang 5', 
    kategori: 'Umrah Eksklusif', 
    harga: 36500000, 
    brand: 'Badar', 
    durasi_hari: 9, 
    fasilitas: 'Hotel Bintang 5 Ring 1, Tiket Business PP, Visa VIP, Lounge Eksklusif, Muthawwif Khusus, Makan 3x Menu Internasional, City Tour Thaif, Kereta Cepat Haramain', 
    foto: '/images/Paket%209%20hari%20bintang%205.png',
    deskripsi: 'Nikmati kekhusyukan ibadah dengan akomodasi hotel bintang 5 premium (Anjum Makkah & Al Aqeeq Madinah), direct flight Saudi Arabian Airlines, plus free Kereta Cepat Haramain.' 
  }
];

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err); else resolve(this);
    });
  });
}
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => (err ? reject(err) : resolve(rows)));
  });
}

// Tambahkan kolom bila belum ada (untuk DB lama yang dibuat sebelum schema diperluas)
async function ensureColumn(table, column, type) {
  await run(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`).catch((e) => {
    if (!/duplicate column|already exists/i.test(e.message)) {
      // abaikan bila memang sudah ada; log lainnya
    }
  });
}

async function main(dbInstance) {
  if (dbInstance) {
    db = dbInstance;
  }
  // === IDEMPOTENCY GUARD ===
  // If jamaah already seeded (>= 50 records), skip full seeding to avoid accumulation on restart
  const existingCount = await new Promise((res) =>
    db.get('SELECT COUNT(*) as c FROM nwh_jamaah', (e, r) => res(r ? r.c : 0))
  );

  // Always run ensureColumn for schema compatibility with older DBs
  const ensureAll = async () => {
    await ensureColumn('nwh_agents', 'status', 'TEXT');
    await ensureColumn('nwh_agents', 'approval_status', 'TEXT');
    await ensureColumn('nwh_agents', 'fee_percentage', 'REAL');
    await ensureColumn('nwh_agents', 'profile_completion', 'INTEGER');
    await ensureColumn('nwh_agents', 'tanggal_approval', 'DATETIME');
    await ensureColumn('nwh_agents', 'temp_password', 'TEXT');
    await ensureColumn('nwh_jamaah', 'status_pembayaran', 'TEXT');
    await ensureColumn('nwh_jamaah', 'status_kesiapan', 'TEXT');
    await ensureColumn('nwh_jamaah', 'status_kesehatan', 'TEXT');
    await ensureColumn('nwh_jamaah', 'health_score', 'INTEGER');
    await ensureColumn('nwh_jamaah', 'nominal', 'REAL');
    await ensureColumn('nwh_jamaah', 'nup', 'TEXT');
    await ensureColumn('nwh_jamaah', 'paket', 'TEXT');
    await ensureColumn('nwh_jamaah', 'harga_paket', 'REAL');
    await ensureColumn('nwh_jamaah', 'tanggal_pendaftaran', 'DATETIME');
    await ensureColumn('nwh_jamaah', 'tanggal_closing', 'DATETIME');
    await ensureColumn('nwh_jamaah', 'asuransi', 'TEXT');
    await ensureColumn('nwh_jamaah', 'vaksinasi', 'TEXT');
    await ensureColumn('nwh_jamaah', 'keluhan', 'TEXT');
    await ensureColumn('nwh_jamaah', 'catatan', 'TEXT');
    await ensureColumn('nwh_jamaah', 'status_jamaah', 'TEXT');
    await ensureColumn('nwh_komisi', 'nama_agent', 'TEXT');
    await ensureColumn('nwh_komisi', 'status_pencairan', 'TEXT');
    await ensureColumn('nwh_komisi', 'current_tier', 'TEXT');
    await ensureColumn('nwh_komisi', 'current_month_omzet', 'REAL');
    await ensureColumn('nwh_komisi', 'estimated_komisi', 'REAL');
    await ensureColumn('nwh_paket', 'brand', "TEXT DEFAULT 'NWH'");
    await ensureColumn('nwh_paket', 'nama_paket', 'TEXT');
    await ensureColumn('nwh_paket', 'harga', 'REAL');
    await ensureColumn('nwh_paket', 'durasi_hari', 'INTEGER');
    await ensureColumn('nwh_paket', 'fasilitas', 'TEXT');
    await ensureColumn('nwh_paket', 'foto', 'TEXT');

    // === Booking Fee & Kuota (Fitur Baru) ===
    await ensureColumn('nwh_paket', 'kuota_total', 'INTEGER DEFAULT 50');
    await ensureColumn('nwh_paket', 'kuota_terpakai', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_paket', 'kuota_locked', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_pembayaran', 'booking_fee_confirmed', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_pembayaran', 'slot_locked', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_pembayaran', 'tipe_pembayaran', 'TEXT DEFAULT \'Reguler\'');

    // === Threshold Logistik (Fitur Baru) ===
    await ensureColumn('nwh_jamaah', 'status_logistik', "TEXT DEFAULT 'Belum Siap'");
    await ensureColumn('nwh_jamaah', 'total_terbayar', 'REAL DEFAULT 0');
    await ensureColumn('nwh_jamaah', 'tanggal_keberangkatan', 'DATE');
    await ensureColumn('nwh_jamaah', 'tanggal_ambil_logistik', 'DATETIME');

    // === Digital Consent (Fitur Baru) ===
    await ensureColumn('nwh_jamaah', 'consent_syarat_ketentuan', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_jamaah', 'consent_kebijakan_refund', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_jamaah', 'consent_data_pribadi', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_jamaah', 'consent_timestamp', 'DATETIME');
    await ensureColumn('nwh_jamaah', 'consent_by_agent_id', 'TEXT');

    // === Manifes Medis Khusus (Fitur Baru) ===
    await ensureColumn('nwh_jamaah', 'butuh_kursi_roda', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_jamaah', 'butuh_rawat_jalan', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_jamaah', 'ibu_hamil', 'INTEGER DEFAULT 0');
    await ensureColumn('nwh_jamaah', 'usia', 'INTEGER');
    await ensureColumn('nwh_jamaah', 'golongan_darah', 'TEXT');
    await ensureColumn('nwh_jamaah', 'catatan_medis_khusus', 'TEXT');

    // === Extended Refund (Fitur Baru) ===
    await ensureColumn('refund_requests', 'tanggal_keberangkatan', 'DATE');
    await ensureColumn('refund_requests', 'total_terbayar', 'REAL DEFAULT 0');
    await ensureColumn('refund_requests', 'jumlah_dihitung', 'REAL DEFAULT 0');
    await ensureColumn('refund_requests', 'persentase_refund', 'REAL DEFAULT 0');
    await ensureColumn('refund_requests', 'alasan_potongan', 'TEXT');
    await ensureColumn('refund_requests', 'nama_rekening_tujuan', 'TEXT');
    await ensureColumn('refund_requests', 'no_rekening_tujuan', 'TEXT');
    await ensureColumn('refund_requests', 'nama_bank_tujuan', 'TEXT');
    await ensureColumn('refund_requests', 'fraud_check_passed', 'INTEGER DEFAULT 0');
    await ensureColumn('refund_requests', 'fraud_check_notes', 'TEXT');
    await ensureColumn('refund_requests', 'sla_deadline', 'DATE');
    await ensureColumn('refund_requests', 'tanggal_diproses', 'DATE');

    // === Kesehatan label (rename Kritis) ===
    await ensureColumn('nwh_jamaah_kesehatan', 'label_perhatian', "TEXT DEFAULT 'Normal'");
  };


  await ensureAll();

  // Idempotency guard removed for reseeding



  console.log('Menghapus data demo lama (tabel yang di-seed)...');
  const seededTables = [
    'nwh_jamaah_kesehatan', 'nwh_jamaah_dokumen', 'nwh_komisi', 'nwh_pembayaran',
    'nwh_invoice', 'refund_requests', 'kunjungan_site', 'prospek_akad',
    'nwh_pengeluaran', 'nwh_jamaah', 'nwh_agents', 'nwh_paket',
    'nwh_email_config', 'nwh_bulk_pencairan', 'nwh_gallery'
  ];
  for (const t of seededTables) {
    await run(`DELETE FROM ${t}`).catch(() => {});
  }
  await run("DELETE FROM users WHERE role = 'agent' AND email NOT IN ('jane@email.com', 'john@email.com')").catch(() => {});

  await run('BEGIN TRANSACTION');

  // --- Ambil user agen yang login (jane/john) ---
  const agentUsers = await all("SELECT id, full_name, email FROM users WHERE role = 'agent'");
  const jane = agentUsers.find(u => u.email === 'jane@email.com');
  const john = agentUsers.find(u => u.email === 'john@email.com');

  // --- PAKET ---
  const paketRows = [];
  for (const p of PAKET) {
    const id = uid();
    await run(
      `INSERT INTO nwh_paket (id, nama, deskripsi, harga_base, kategori, brand, nama_paket, harga, durasi_hari, fasilitas, foto, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?)`,
      [id, p.nama, p.deskripsi, p.harga, p.kategori, p.brand, p.nama_paket, p.harga, p.durasi_hari, p.fasilitas, p.foto, daysAgo(120), daysAgo(10)]
    );
    paketRows.push({ id, ...p });
  }
  console.log(`✓ Paket: ${paketRows.length}`);

  // --- AGEN ---
  // jane & john dulu (terhubung ke user login), lalu agen standalone.
  const agents = [];
  const addAgent = async ({ userId, nama, email, approval }) => {
    const id = userId || uid();
    const kota = pick(kotas);
    const namaBank = pick(banks);
    
    let finalUserId = userId;
    let tempPassword = null;
    
    if (approval === 'Approved') {
      if (!userId) {
        finalUserId = uid();
        tempPassword = 'agen' + randInt(1000, 9999);
        const bcrypt = require('bcryptjs');
        const passwordHash = bcrypt.hashSync(tempPassword, 10);
        const now = new Date().toISOString().replace('T', ' ').substring(0, 19);
        await run(
          `INSERT INTO users (id, email, password_hash, full_name, role) 
           VALUES (?, ?, ?, ?, 'agent')`,
          [finalUserId, email, passwordHash, nama]
        ).catch(e => console.log("Seeding user error:", e.message));
      } else {
        tempPassword = 'password123';
      }
    }

    await run(
      `INSERT INTO nwh_agents
        (id, user_id, temp_password, nama, email, telepon, alamat, kota, referral_code, kyc_status,
         rekening, nama_bank, atas_nama, pengalaman, approval_status, tanggal_approval,
         fee_percentage, profile_completion, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, finalUserId || null, tempPassword, nama, email, '08' + randInt(1111111111, 9999999999),
        `Jl. ${pick(lastNames)} No. ${randInt(1, 99)}`, kota,
        'REF-' + crypto.randomBytes(3).toString('hex').toUpperCase(),
        approval === 'Approved' ? 'verified' : 'pending',
        String(randInt(1000000000, 9999999999)), namaBank, nama,
        `${randInt(1, 8)} tahun`, approval,
        approval === 'Approved' ? daysAgo(90) : null,
        pick([0.03, 0.04, 0.05, 0.06]), randInt(40, 100),
        approval === 'Approved' ? 'Active' : (approval === 'Rejected' ? 'Inactive' : 'Pending'),
        daysAgo(150), daysAgo(5)
      ]
    );
    agents.push({ id, userId: finalUserId || id, nama, approval });
  };

  if (jane) await addAgent({ userId: jane.id, nama: jane.full_name, email: jane.email, approval: 'Approved' });
  if (john) await addAgent({ userId: john.id, nama: john.full_name, email: john.email, approval: 'Approved' });
  // Agen standalone
  const standaloneCount = 1; // 1 standalone + jane + john = 3 agents
  for (let i = 0; i < standaloneCount; i++) {
    const nama = randName();
    const approval = 'Approved';
    await addAgent({ userId: null, nama, email: `agen${i + 1}@nwh.com`, approval });
  }
  const approvedAgents = agents.filter(a => a.approval === 'Approved');
  console.log(`✓ Agen: ${agents.length} (Approved ${approvedAgents.length}, Pending/Rejected ${agents.length - approvedAgents.length})`);

  // --- JAMAAH: distribute evenly per approved agent (5-20 each) ---
  // Build a list of jamaah assignments: exactly 3 jamaah per approved agent
  const jamaahAssignments = [];
  for (const agen of approvedAgents) {
    const count = 3;
    for (let c = 0; c < count; c++) {
      jamaahAssignments.push(agen);
    }
  }
  // Shuffle assignments so they're not in agent order
  for (let i = jamaahAssignments.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [jamaahAssignments[i], jamaahAssignments[j]] = [jamaahAssignments[j], jamaahAssignments[i]];
  }

  const JUMLAH_JAMAAH = jamaahAssignments.length;
  const jamaahRows = [];
  let totalKomisi = 0, totalBayar = 0;

  for (let i = 0; i < JUMLAH_JAMAAH; i++) {
    const jid = uid();
    const nama = randName();
    const paket = pick(paketRows);
    const harga = paket.harga;
    // Use the pre-assigned agent for this slot
    const agen = jamaahAssignments[i];

    const statusBayar = pick(['Lunas', 'Lunas', 'Cicilan', 'Cicilan', 'Pending']);
    const kesiapan = pick(['Siap Berangkat', 'Dalam Proses', 'Dalam Proses', 'Belum Mulai']);
    const kesehatan = pick(['Sehat', 'Sehat', 'Sehat', 'warning', 'kritis']);
    const health = kesehatan === 'Sehat' ? randInt(75, 100) : (kesehatan === 'warning' ? randInt(45, 74) : randInt(15, 44));
    const daftar = daysAgo(180);
    const nominal = statusBayar === 'Lunas' ? harga : money(harga * pick([0.3, 0.5, 0.7]));

    await run(
      `INSERT INTO nwh_jamaah
        (id, nama, email, telepon, alamat, kota, nik, paket, harga_paket, status,
         status_pembayaran, status_kesiapan, status_kesehatan, health_score,
         vaksinasi, asuransi, agen_id, tanggal_pendaftaran, nominal, nup, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        jid, nama, nama.toLowerCase().replace(/ /g, '.') + i + '@mail.com',
        '08' + randInt(1111111111, 9999999999),
        `Jl. ${pick(lastNames)} No. ${randInt(1, 200)}`, pick(kotas),
        String(randInt(3200000000000000, 3299999999999999)),
        paket.nama, harga,
        statusBayar === 'Lunas' ? 'closed' : 'proses',
        statusBayar, kesiapan, kesehatan, health,
        pick(['Lengkap', 'Sebagian', 'Belum']), pick(['Ada', 'Belum']),
        agen.id, daftar, nominal, 'NUP-' + randInt(10000, 99999),
        daftar, daysAgo(5)
      ]
    );
    jamaahRows.push({ id: jid, nama, paket, harga, agen, statusBayar, nominal });

    // Pembayaran (1-3 per jamaah)
    const nBayar = statusBayar === 'Lunas' ? randInt(1, 3) : randInt(1, 2);
    for (let b = 0; b < nBayar; b++) {
      const stat = statusBayar === 'Lunas'
        ? 'Lunas'
        : pick(['Sebagian', 'Pending', 'Overdue']);
      const jumlah = statusBayar === 'Lunas' ? money(harga / nBayar) : money(harga * pick([0.2, 0.3, 0.5]));
      totalBayar += jumlah;
      await run(
        `INSERT INTO nwh_pembayaran
          (id, jamaah_id, agen_id, jumlah, metode, status, catatan, tanggal_pembayaran, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [uid(), jid, agen.id, jumlah, pick(metodePembayaran), stat,
         `Pembayaran termin ${b + 1}`, daysAgo(150), daysAgo(150), daysAgo(3)]
      );
    }

    // Invoice
    await run(
      `INSERT INTO nwh_invoice
        (id, jamaah_id, no_invoice, total_tagihan, jatuh_tempo, deskripsi, status, dibayar, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid(), jid, 'INV-' + randInt(10000, 99999) + '-' + i, harga, daysAhead(60),
       `Tagihan paket ${paket.nama}`,
       statusBayar === 'Lunas' ? 'Lunas' : pick(['Sebagian', 'Pending', 'Overdue']),
       nominal, daysAgo(150), daysAgo(3)]
    );

    // Komisi hanya untuk jamaah Lunas
    if (statusBayar === 'Lunas') {
      const persen = pick([0.03, 0.04, 0.05]);
      const nominalKomisi = money(harga * persen);
      totalKomisi += nominalKomisi;
      const cair = Math.random() < 0.45 ? 'Dicairkan' : 'Belum Dicairkan';
      await run(
        `INSERT INTO nwh_komisi
          (id, agen_id, jamaah_id, nominal_komisi, persentase_komisi, nilai_paket,
           nama_agent, nama_bank, atas_nama, status, status_pencairan, tanggal_pencairan,
           current_tier, current_month_omzet, estimated_komisi, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [uid(), agen.id, jid, nominalKomisi, persen * 100, harga,
         agen.nama, pick(banks), agen.nama,
         cair === 'Dicairkan' ? 'paid' : 'pending', cair,
         cair === 'Dicairkan' ? daysAgo(60) : null,
         pick(['Bronze', 'Silver', 'Gold', 'Platinum']),
         money(harga * pick([1, 1.5, 2])), nominalKomisi,
         daysAgo(120), daysAgo(3)]
      );
    }

    // Dokumen jamaah untuk antrian review admin (sebagian perlu review)
    if (Math.random() < 0.5) {
      await run(
        `INSERT INTO nwh_jamaah_dokumen
          (id, jamaah_id, nama_dokumen, tipe_dokumen, status_verifikasi, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [uid(), jid, pick(['KTP', 'Paspor', 'Kartu Vaksin', 'Foto']), 'identitas',
         pick(['uploaded', 'uploaded', 'approved', 'rejected']), daysAgo(90), daysAgo(3)]
      );
    }
    // Kesehatan jamaah untuk antrian review
    if (Math.random() < 0.4) {
      await run(
        `INSERT INTO nwh_jamaah_kesehatan
          (id, jamaah_id, status_review, catatan_review, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [uid(), jid, pick(['pending', 'pending', 'approved', 'rejected']),
         pick(['Riwayat hipertensi', 'Sehat, siap berangkat', 'Perlu cek lanjutan', '']),
         daysAgo(90), daysAgo(3)]
      );
    }
  }
  console.log(`✓ Jamaah: ${jamaahRows.length} (+ pembayaran, invoice, komisi, dokumen, kesehatan)`);

  // --- PROSPEK / PIPELINE (80) ---
  for (let i = 0; i < 80; i++) {
    const agen = pick(approvedAgents);
    await run(
      `INSERT INTO prospek_akad
        (id, nama, email, telepon, paket, status, status_pipeline, tgl_follow_up, catatan, agen_id, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid(), randName(), 'prospek' + i + '@mail.com', '08' + randInt(1111111111, 9999999999),
       pick(paketRows).nama,
       pick(['Prospek baru', 'Prospek baru', 'Akad', 'Batal']),
       pick(['Baru', 'Follow Up', 'Negosiasi', 'Closing']),
       daysAhead(30), pick(['Tertarik paket Ramadhan', 'Minta brosur', 'Nego harga', '']),
       agen.id, daysAgo(60), daysAgo(2)]
    );
  }
  console.log('✓ Prospek/pipeline: 80');

  // --- KUNJUNGAN SITE (40) ---
  for (let i = 0; i < 40; i++) {
    const j = pick(jamaahRows);
    await run(
      `INSERT INTO kunjungan_site
        (id, jamaah_id, agen_id, paket, lokasi, durasi, tgl_kunjungan, catatan, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid(), j.id, j.agen.id, j.paket.nama, pick(['Kantor Pusat', 'Cabang Bandung', 'Cabang Surabaya', 'Rumah Jamaah']),
       pick([30, 45, 60, 90]), daysAgo(45), 'Presentasi paket & tanya jawab', daysAgo(45), daysAgo(2)]
    );
  }
  console.log('✓ Kunjungan site: 40');

  // --- REFUND (18) ---
  for (let i = 0; i < 18; i++) {
    const j = pick(jamaahRows);
    await run(
      `INSERT INTO refund_requests
        (id, jamaah_id, agen_id, jumlah, alasan, status, tanggal_request, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid(), j.id, j.agen.id, money(j.harga * pick([0.1, 0.25, 0.5])),
       pick(['Sakit', 'Kendala keluarga', 'Perubahan jadwal', 'Kendala dokumen']),
       pick(['pending', 'pending', 'approved', 'rejected']), daysAgo(40), daysAgo(40), daysAgo(2)]
    );
  }
  console.log('✓ Refund requests: 18');

  // --- PENGELUARAN (60) ---
  const kategoriExp = ['Operasional', 'Marketing', 'Transportasi', 'Akomodasi', 'Gaji', 'Perlengkapan', 'Visa & Dokumen'];
  for (let i = 0; i < 60; i++) {
    await run(
      `INSERT INTO nwh_pengeluaran
        (id, kategori, jumlah, deskripsi, status, tanggal_pengeluaran, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [uid(), pick(kategoriExp), money(randInt(500000, 25000000)),
       pick(['Biaya iklan digital', 'Sewa bus jamaah', 'Cetak brosur', 'Pengurusan visa', 'Konsumsi manasik', 'Gaji staff']),
       pick(['approved', 'approved', 'pending']), daysAgo(120), daysAgo(120), daysAgo(2)]
    );
  }
  console.log('✓ Pengeluaran: 60');

  // --- GALLERY (8) ---
  const GALLERY_ITEMS = [
    { judul: 'Keagungan Kaabah di Malam Hari', kategori: 'Makkah', file_path: 'https://images.unsplash.com/photo-1565552645632-d725f8bfc19a?q=80&w=1200', deskripsi: 'Jamaah melakukan tawaf mengelilingi Kaabah dengan khusyuk.' },
    { judul: 'Kubah Hijau Masjid Nabawi', kategori: 'Madinah', file_path: 'https://images.unsplash.com/photo-1591604021695-0c69b7c05981?q=80&w=1200', deskripsi: 'Masjid Nabawi, tempat peristirahatan terakhir Rasulullah SAW.' },
    { judul: 'Prosesi Wukuf di Arafah', kategori: 'Haji', file_path: 'https://images.unsplash.com/photo-1542856391-010fb87dcfed?q=80&w=1200', deskripsi: 'Momen puncak ibadah Haji wukuf di padang Arafah.' },
    { judul: 'Jamaah Umrah PT BOM di Makkah', kategori: 'Umrah', file_path: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?q=80&w=1200', deskripsi: 'Kekompakan rombongan jamaah umrah PT Bahana Optimal Mandiri.' },
    { judul: 'Ziarah Jabal Rahmah', kategori: 'Makkah', file_path: 'https://images.unsplash.com/photo-1604999333679-b86d54738315?q=80&w=1200', deskripsi: 'Bukit kasih sayang tempat bertemunya Adam dan Hawa.' },
    { judul: 'Payung Elektrik Masjid Nabawi', kategori: 'Madinah', file_path: 'https://images.unsplash.com/photo-1597843786271-2b629b35431b?q=80&w=1200', deskripsi: 'Kemegahan arsitektur payung raksasa di pelataran Masjid Nabawi.' },
    { judul: 'Bimbingan Manasik Haji', kategori: 'Haji', file_path: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?q=80&w=1200', deskripsi: 'Pembekalan tata cara ibadah secara detail sebelum keberangkatan.' },
    { judul: 'Rombongan Umrah di Madinah', kategori: 'Umrah', file_path: 'https://images.unsplash.com/photo-1590076215667-873d96c89ab4?q=80&w=1200', deskripsi: 'Kebersamaan jamaah saat melakukan ziarah di kota Madinah.' }
  ];

  for (let i = 0; i < GALLERY_ITEMS.length; i++) {
    const g = GALLERY_ITEMS[i];
    await run(
      `INSERT INTO nwh_gallery 
        (id, judul, deskripsi, file_path, file_type, kategori, urutan, active, created_at, updated_at)
       VALUES (?, ?, ?, ?, 'image', ?, ?, 1, ?, ?)`,
      [uid(), g.judul, g.deskripsi, g.file_path, g.kategori, i, daysAgo(40), daysAgo(2)]
    );
  }
  console.log('✓ Gallery: 8');

  await run('COMMIT');

  console.log('\n=== RINGKASAN ===');
  console.log(`Total nilai komisi     : Rp ${totalKomisi.toLocaleString('id-ID')}`);
  console.log(`Total nilai pembayaran : Rp ${totalBayar.toLocaleString('id-ID')}`);
  console.log('Seeding selesai.');
  if (!dbInstance) {
    db.close();
  }
}

if (require.main === module) {
  main().catch(async (e) => {
    console.error('Seed gagal:', e.message);
    await run('ROLLBACK').catch(() => {});
    db.close();
    process.exit(1);
  });
}

module.exports = {
  seedDatabase: main
};
