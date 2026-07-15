-- Schema Database SQLite untuk Sistem Manajemen Haji & Umrah
-- Berdasarkan koleksi PocketBase dari website-awal, versi terbaru

-- ========== MASTER DATA ==========

-- Tabel Users (Autentikasi & Peran)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT CHECK(role IN ('admin', 'agent', 'operasional', 'finance', 'super_admin', 'jamaah')) DEFAULT 'agent',
    nama TEXT,
    profil TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Agen (Mitra)
CREATE TABLE IF NOT EXISTS nwh_agents (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    nama TEXT NOT NULL,
    email TEXT,
    telepon TEXT,
    alamat TEXT,
    kota TEXT,
    referral_code TEXT UNIQUE,
    kyc_status TEXT DEFAULT 'pending',
    ktp TEXT,
    rekening TEXT,
    nama_bank TEXT,
    atas_nama TEXT,
    pengalaman TEXT,
    approval_status TEXT DEFAULT 'pending',
    alasan_rejection TEXT,
    tanggal_approval DATETIME,
    tanggal_rejection DATETIME,
    fee_percentage REAL DEFAULT 0.05,
    profile_completion INTEGER DEFAULT 0,
    status TEXT DEFAULT 'Pending',
    temp_password TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel Paket (Produk Umrah/Hajj)
CREATE TABLE IF NOT EXISTS nwh_paket (
    id TEXT PRIMARY KEY,
    nama TEXT NOT NULL,
    deskripsi TEXT,
    harga_base REAL,
    kategori TEXT,
    brand TEXT DEFAULT 'NWH',
    nama_paket TEXT,
    harga REAL,
    durasi_hari INTEGER,
    fasilitas TEXT,
    foto TEXT,
    flyer TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Unit Types (Tipe Unit Akomodasi)
CREATE TABLE IF NOT EXISTS unit_types (
    id TEXT PRIMARY KEY,
    nama TEXT,
    deskripsi TEXT,
    harga REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Clusters (Pengelompokan lokasi/group)
CREATE TABLE IF NOT EXISTS clusters (
    id TEXT PRIMARY KEY,
    nama TEXT,
    deskripsi TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ========== JAMAAH DATA ==========

-- Tabel Jamaah (Calon Jamaah / Customer)
CREATE TABLE IF NOT EXISTS nwh_jamaah (
    id TEXT PRIMARY KEY,
    nama TEXT NOT NULL,
    email TEXT,
    telepon TEXT,
    alamat TEXT,
    kota TEXT,
    nik TEXT,
    paket TEXT,
    harga_paket REAL,
    status TEXT DEFAULT 'Baru',
    status_pembayaran TEXT DEFAULT 'Pending',
    status_kesiapan TEXT DEFAULT '0',
    status_kesehatan TEXT DEFAULT 'Belum Lengkap',
    status_jamaah TEXT DEFAULT 'Baru',
    health_score INTEGER DEFAULT 0,
    keluhan TEXT,
    vaksinasi TEXT,
    asuransi TEXT,
    catatan TEXT,
    agen_id TEXT,
    tanggal_pendaftaran DATETIME,
    tanggal_closing DATETIME,
    nominal REAL,
    nup TEXT,
    user_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Tabel Jamaah Kesehatan
CREATE TABLE IF NOT EXISTS nwh_jamaah_kesehatan (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    status_review TEXT,
    catatan_review TEXT,
    tanggal_review DATETIME,
    reviewed_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Jamaah Dokumen
CREATE TABLE IF NOT EXISTS nwh_jamaah_dokumen (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    nama_dokumen TEXT,
    tipe_dokumen TEXT,
    file_path TEXT,
    status_verifikasi TEXT DEFAULT 'pending',
    alasan_reject TEXT,
    tanggal_verifikasi DATETIME,
    verified_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Perjalanan (Tracking Perjalanan)
CREATE TABLE IF NOT EXISTS perjalanan (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    status TEXT,
    lokasi TEXT,
    tanggal_berangkat DATETIME,
    tanggal_pulang DATETIME,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Milestone Perjalanan
CREATE TABLE IF NOT EXISTS milestone_perjalanan (
    id TEXT PRIMARY KEY,
    perjalanan_id TEXT,
    nama_milestone TEXT,
    tanggal DATETIME,
    status TEXT,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(perjalanan_id) REFERENCES perjalanan(id) ON DELETE CASCADE
);

-- Tabel Foto Jamaah
CREATE TABLE IF NOT EXISTS foto_jamaah (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    foto_path TEXT,
    deskripsi TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Komunikasi Jamaah
CREATE TABLE IF NOT EXISTS komunikasi (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    tipe TEXT,
    pesan TEXT,
    tanggal_komunikasi DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Kesehatan (Health Check)
CREATE TABLE IF NOT EXISTS kesehatan (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    tekanan_darah TEXT,
    detak_jantung INTEGER,
    temperatur REAL,
    catatan TEXT,
    tanggal_check DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- ========== PENJUALAN & PIPELINE ==========

-- Tabel Penjualan
CREATE TABLE IF NOT EXISTS nwh_penjualan (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    paket_id TEXT,
    agen_id TEXT,
    nilai_penjualan REAL,
    status TEXT DEFAULT 'pending',
    tanggal_penjualan DATETIME,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE,
    FOREIGN KEY(paket_id) REFERENCES nwh_paket(id),
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- Tabel Prospek Akademik (Sales Pipeline)
CREATE TABLE IF NOT EXISTS prospek_akad (
    id TEXT PRIMARY KEY,
    nama TEXT,
    email TEXT,
    telepon TEXT,
    paket TEXT,
    status TEXT DEFAULT 'prospek',
    status_pipeline TEXT,
    tgl_follow_up DATETIME,
    catatan TEXT,
    agen_id TEXT,
    jamaah_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE SET NULL
);

-- Tabel Kunjungan Site (Site Visit Tracking)
CREATE TABLE IF NOT EXISTS kunjungan_site (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    agen_id TEXT,
    paket TEXT,
    lokasi TEXT,
    durasi TEXT,
    tgl_kunjungan DATETIME,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- Tabel Simulasi Angsuran (Installment Simulation)
CREATE TABLE IF NOT EXISTS simulasi_angsuran (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    jumlah_cicilan INTEGER,
    total_cicilan REAL,
    cicilan_bulanan REAL,
    bunga REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Referrals (Rujukan Agen)
CREATE TABLE IF NOT EXISTS nwh_referrals (
    id TEXT PRIMARY KEY,
    referrer_id TEXT,
    referree_id TEXT,
    status TEXT,
    tanggal_referral DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(referrer_id) REFERENCES nwh_agents(id) ON DELETE SET NULL,
    FOREIGN KEY(referree_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- ========== KEUANGAN ==========

-- Tabel Pembayaran (Payment)
CREATE TABLE IF NOT EXISTS nwh_pembayaran (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    agen_id TEXT,
    jumlah REAL NOT NULL,
    metode TEXT,
    status TEXT DEFAULT 'pending',
    catatan TEXT,
    tanggal_pembayaran DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- Tabel Invoice
CREATE TABLE IF NOT EXISTS nwh_invoice (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    no_invoice TEXT UNIQUE,
    total_tagihan REAL NOT NULL,
    jatuh_tempo DATETIME,
    deskripsi TEXT,
    status TEXT DEFAULT 'pending',
    catatan TEXT,
    dibayar REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Komisi (Commission)
CREATE TABLE IF NOT EXISTS nwh_komisi (
    id TEXT PRIMARY KEY,
    agen_id TEXT NOT NULL,
    jamaah_id TEXT,
    nominal_komisi REAL,
    persentase_komisi REAL,
    nilai_paket REAL,
    nama_agent TEXT,
    no_rekening TEXT,
    nama_bank TEXT,
    atas_nama TEXT,
    status TEXT DEFAULT 'pending',
    status_pencairan TEXT,
    tanggal_pencairan DATETIME,
    catatan TEXT,
    tanggal_uang_masuk DATETIME,
    current_month_omzet REAL,
    current_tier TEXT,
    estimated_komisi REAL,
    last_withdrawal_date DATETIME,
    next_withdrawal_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE SET NULL
);

-- Tabel Komisi History
CREATE TABLE IF NOT EXISTS nwh_komisi_history (
    id TEXT PRIMARY KEY,
    komisi_id TEXT,
    agen_id TEXT,
    nominal REAL,
    tanggal DATETIME,
    status TEXT,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(komisi_id) REFERENCES nwh_komisi(id) ON DELETE CASCADE,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- Tabel Komisi Alerts (Commission Alerts)
CREATE TABLE IF NOT EXISTS nwh_komisi_alerts (
    id TEXT PRIMARY KEY,
    agen_id TEXT,
    tipe_alert TEXT,
    pesan TEXT,
    dibaca INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE
);

-- Tabel Komisi Pencairan History (Withdrawal History)
CREATE TABLE IF NOT EXISTS nwh_komisi_pencairan_history (
    id TEXT PRIMARY KEY,
    agen_id TEXT,
    nama_agent TEXT,
    nama_bank TEXT,
    atas_nama TEXT,
    nominal_komisi REAL,
    tanggal_pencairan DATETIME,
    status TEXT,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- Tabel Pengeluaran (Expense)
CREATE TABLE IF NOT EXISTS nwh_pengeluaran (
    id TEXT PRIMARY KEY,
    kategori TEXT,
    jumlah REAL NOT NULL,
    deskripsi TEXT,
    bukti_pengeluaran TEXT,
    status TEXT DEFAULT 'pending',
    catatan TEXT,
    tanggal_pengeluaran DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Refund Requests
CREATE TABLE IF NOT EXISTS refund_requests (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    agen_id TEXT,
    jumlah REAL,
    alasan TEXT,
    status TEXT DEFAULT 'pending',
    catatan TEXT,
    tanggal_request DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- Tabel Fee Transactions
CREATE TABLE IF NOT EXISTS fee_transactions (
    id TEXT PRIMARY KEY,
    agen_id TEXT,
    fee_amount REAL,
    fee_type TEXT,
    status TEXT DEFAULT 'pending',
    tanggal_transaksi DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE
);

-- ========== DOKUMEN & KOMUNIKASI ==========

-- Tabel Dokumen Umum
CREATE TABLE IF NOT EXISTS nwh_dokumen (
    id TEXT PRIMARY KEY,
    nama_dokumen TEXT,
    tipe_dokumen TEXT,
    file_path TEXT,
    agen_id TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE SET NULL
);

-- Tabel Dokumen (alternative)
CREATE TABLE IF NOT EXISTS nwh_documents (
    id TEXT PRIMARY KEY,
    nama TEXT,
    tipe TEXT,
    file_path TEXT,
    jamaah_id TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Jamaah Documents (alternate structure)
CREATE TABLE IF NOT EXISTS jamaah_documents (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    nama_dokumen TEXT,
    file_path TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Pesan/Komunikasi
CREATE TABLE IF NOT EXISTS nwh_messages (
    id TEXT PRIMARY KEY,
    dari TEXT,
    kepada TEXT,
    pesan TEXT,
    message_type TEXT,
    status TEXT DEFAULT 'unread',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Audit Log
CREATE TABLE IF NOT EXISTS nwh_audit_log (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    action TEXT,
    resource_type TEXT,
    resource_id TEXT,
    changes TEXT,
    status TEXT DEFAULT 'success',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ========== APPROVALS & SETTINGS ==========

-- Tabel Approvals
CREATE TABLE IF NOT EXISTS nwh_approvals (
    id TEXT PRIMARY KEY,
    resource_type TEXT,
    resource_id TEXT,
    status TEXT DEFAULT 'pending',
    disetujui_oleh TEXT,
    catatan TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Settings
CREATE TABLE IF NOT EXISTS nwh_settings (
    id TEXT PRIMARY KEY,
    key TEXT UNIQUE,
    value TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Admin Settings
CREATE TABLE IF NOT EXISTS nwh_admin_settings (
    id TEXT PRIMARY KEY,
    key TEXT UNIQUE,
    value TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel WhatsApp Config
CREATE TABLE IF NOT EXISTS nwh_whatsapp_config (
    id TEXT PRIMARY KEY,
    api_key TEXT,
    webhook_url TEXT,
    enabled INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Email Notification Config
CREATE TABLE IF NOT EXISTS nwh_email_config (
    id TEXT PRIMARY KEY,
    email_address TEXT NOT NULL,
    label TEXT,
    notifications TEXT, -- JSON array: ["pendaftaran_jamaah","pencairan_komisi",...]
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Notifikasi In-App
CREATE TABLE IF NOT EXISTS nwh_notifications (
    id TEXT PRIMARY KEY,
    user_id TEXT, -- ID User (Agen, Admin, dll) yang menerima notifikasi (NULL jika untuk semua admin)
    role TEXT, -- Role yang menerima jika user_id NULL (misal: 'admin', 'operasional')
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    type TEXT, -- e.g. 'info', 'success', 'warning', 'error'
    is_read INTEGER DEFAULT 0, -- 0=unread, 1=read
    link TEXT, -- Opsional, link untuk navigasi saat diklik
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Bulk Pencairan History
CREATE TABLE IF NOT EXISTS nwh_bulk_pencairan (
    id TEXT PRIMARY KEY,
    tanggal_pencairan DATETIME,
    total_agen INTEGER,
    total_nominal REAL,
    catatan TEXT,
    dilakukan_oleh TEXT,
    status TEXT DEFAULT 'completed',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(dilakukan_oleh) REFERENCES users(id) ON DELETE SET NULL
);

-- Tabel Gallery
CREATE TABLE IF NOT EXISTS nwh_gallery (
    id TEXT PRIMARY KEY,
    judul TEXT,
    deskripsi TEXT,
    file_path TEXT,
    file_type TEXT DEFAULT 'image', -- image | video
    kategori TEXT, -- umrah | haji | madinah | makkah | gallery
    urutan INTEGER DEFAULT 0,
    active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ========== AI & ANALYTICS ==========

-- Tabel AI Chat History
CREATE TABLE IF NOT EXISTS nwh_ai_chat_history (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    query TEXT,
    response TEXT,
    model TEXT,
    tokens_used INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Tabel Predictions (Predictive Analytics)
CREATE TABLE IF NOT EXISTS nwh_predictions (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    prediction_type TEXT,
    prediction_value TEXT,
    confidence REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Feedback
CREATE TABLE IF NOT EXISTS nwh_feedback (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    rating INTEGER,
    pesan TEXT,
    kategori TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Campaigns (Marketing)
CREATE TABLE IF NOT EXISTS nwh_campaigns (
    id TEXT PRIMARY KEY,
    nama TEXT,
    deskripsi TEXT,
    target_audience TEXT,
    status TEXT DEFAULT 'draft',
    tanggal_mulai DATETIME,
    tanggal_selesai DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Campaign Analytics
CREATE TABLE IF NOT EXISTS nwh_campaign_analytics (
    id TEXT PRIMARY KEY,
    campaign_id TEXT,
    views INTEGER,
    clicks INTEGER,
    conversions INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(campaign_id) REFERENCES nwh_campaigns(id) ON DELETE CASCADE
);

-- Tabel Help Articles
CREATE TABLE IF NOT EXISTS nwh_help_articles (
    id TEXT PRIMARY KEY,
    judul TEXT,
    konten TEXT,
    kategori TEXT,
    views INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Journey Stages (Status Perjalanan)
CREATE TABLE IF NOT EXISTS nwh_journey_stages (
    id TEXT PRIMARY KEY,
    nama_stage TEXT,
    deskripsi TEXT,
    urutan INTEGER,
    warna TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Agent Monthly Report
CREATE TABLE IF NOT EXISTS agent_monthly_report (
    id TEXT PRIMARY KEY,
    agen_id TEXT,
    tahun INTEGER,
    bulan INTEGER,
    total_jamaah INTEGER,
    total_penjualan REAL,
    total_komisi REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE
);

-- Tabel Audit Trails (Legacy)
CREATE TABLE IF NOT EXISTS audit_trails (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    action TEXT,
    details TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ========== PHASE 1: KOMISI TIERS & AUTH ==========

-- Tabel Konfigurasi Tier Komisi
CREATE TABLE IF NOT EXISTS nwh_komisi_tiers (
    id TEXT PRIMARY KEY,
    tier_name TEXT NOT NULL,
    omzet_min REAL NOT NULL,
    omzet_max REAL,
    persentase_komisi REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Tracking Omzet Kumulatif Agen
CREATE TABLE IF NOT EXISTS nwh_agen_omzet (
    id TEXT PRIMARY KEY,
    agen_id TEXT NOT NULL UNIQUE,
    total_omzet REAL DEFAULT 0,
    current_tier TEXT DEFAULT 'Tier 1',
    current_rate REAL DEFAULT 0.02,
    last_reset_date DATETIME,
    reset_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE
);

-- Tabel Token Reset Password
CREATE TABLE IF NOT EXISTS nwh_password_reset_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    used INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed Default Tier Komisi
INSERT OR IGNORE INTO nwh_komisi_tiers (id, tier_name, omzet_min, omzet_max, persentase_komisi) VALUES
('tier-1', 'Tier 1', 1000000, 300000000, 0.02),
('tier-2', 'Tier 2', 300000001, 550000000, 0.025),
('tier-3', 'Tier 3', 550000001, 1500000000, 0.028),
('tier-4', 'Tier 4', 1500000001, NULL, 0.03);

-- ========== INDEKS UNTUK PERFORMA ==========

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE INDEX IF NOT EXISTS idx_agents_user_id ON nwh_agents(user_id);
CREATE INDEX IF NOT EXISTS idx_agents_referral ON nwh_agents(referral_code);

CREATE INDEX IF NOT EXISTS idx_jamaah_agen_id ON nwh_jamaah(agen_id);
CREATE INDEX IF NOT EXISTS idx_jamaah_email ON nwh_jamaah(email);
CREATE INDEX IF NOT EXISTS idx_jamaah_status ON nwh_jamaah(status);

CREATE INDEX IF NOT EXISTS idx_pembayaran_jamaah ON nwh_pembayaran(jamaah_id);
CREATE INDEX IF NOT EXISTS idx_pembayaran_agen ON nwh_pembayaran(agen_id);

CREATE INDEX IF NOT EXISTS idx_komisi_agen ON nwh_komisi(agen_id);
CREATE INDEX IF NOT EXISTS idx_komisi_jamaah ON nwh_komisi(jamaah_id);

CREATE INDEX IF NOT EXISTS idx_invoice_jamaah ON nwh_invoice(jamaah_id);

CREATE INDEX IF NOT EXISTS idx_prospek_agen ON prospek_akad(agen_id);
CREATE INDEX IF NOT EXISTS idx_prospek_status ON prospek_akad(status);

CREATE INDEX IF NOT EXISTS idx_penjualan_agen ON nwh_penjualan(agen_id);
CREATE INDEX IF NOT EXISTS idx_penjualan_jamaah ON nwh_penjualan(jamaah_id);

CREATE INDEX IF NOT EXISTS idx_audit_user ON nwh_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON nwh_audit_log(action);

-- Tabel Rewards
CREATE TABLE IF NOT EXISTS nwh_rewards (
    id TEXT PRIMARY KEY,
    nama TEXT NOT NULL,
    deskripsi TEXT,
    poin_dibutuhkan INTEGER NOT NULL,
    stok INTEGER DEFAULT 0,
    gambar TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Predictions (Predictive Analytics)
CREATE TABLE IF NOT EXISTS nwh_predictions (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    prediction_type TEXT,
    prediction_value TEXT,
    confidence REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Feedback
CREATE TABLE IF NOT EXISTS nwh_feedback (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT,
    rating INTEGER,
    pesan TEXT,
    kategori TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);

-- Tabel Campaigns (Marketing)
CREATE TABLE IF NOT EXISTS nwh_campaigns (
    id TEXT PRIMARY KEY,
    nama TEXT,
    deskripsi TEXT,
    target_audience TEXT,
    status TEXT DEFAULT 'draft',
    tanggal_mulai DATETIME,
    tanggal_selesai DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Campaign Analytics
CREATE TABLE IF NOT EXISTS nwh_campaign_analytics (
    id TEXT PRIMARY KEY,
    campaign_id TEXT,
    views INTEGER,
    clicks INTEGER,
    conversions INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(campaign_id) REFERENCES nwh_campaigns(id) ON DELETE CASCADE
);

-- Tabel Help Articles
CREATE TABLE IF NOT EXISTS nwh_help_articles (
    id TEXT PRIMARY KEY,
    judul TEXT,
    konten TEXT,
    kategori TEXT,
    views INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Journey Stages (Status Perjalanan)
CREATE TABLE IF NOT EXISTS nwh_journey_stages (
    id TEXT PRIMARY KEY,
    nama_stage TEXT,
    deskripsi TEXT,
    urutan INTEGER,
    warna TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Agent Monthly Report
CREATE TABLE IF NOT EXISTS agent_monthly_report (
    id TEXT PRIMARY KEY,
    agen_id TEXT,
    tahun INTEGER,
    bulan INTEGER,
    total_jamaah INTEGER,
    total_penjualan REAL,
    total_komisi REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE
);

-- Tabel Audit Trails (Legacy)
CREATE TABLE IF NOT EXISTS audit_trails (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    action TEXT,
    details TEXT,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- ========== PHASE 1: KOMISI TIERS & AUTH ==========

-- Tabel Konfigurasi Tier Komisi
CREATE TABLE IF NOT EXISTS nwh_komisi_tiers (
    id TEXT PRIMARY KEY,
    tier_name TEXT NOT NULL,
    omzet_min REAL NOT NULL,
    omzet_max REAL,
    persentase_komisi REAL NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Tracking Omzet Kumulatif Agen
CREATE TABLE IF NOT EXISTS nwh_agen_omzet (
    id TEXT PRIMARY KEY,
    agen_id TEXT NOT NULL UNIQUE,
    total_omzet REAL DEFAULT 0,
    current_tier TEXT DEFAULT 'Tier 1',
    current_rate REAL DEFAULT 0.02,
    last_reset_date DATETIME,
    reset_by TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE
);

-- Tabel Token Reset Password
CREATE TABLE IF NOT EXISTS nwh_password_reset_tokens (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    token TEXT NOT NULL UNIQUE,
    expires_at DATETIME NOT NULL,
    used INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Seed Default Tier Komisi
INSERT OR IGNORE INTO nwh_komisi_tiers (id, tier_name, omzet_min, omzet_max, persentase_komisi) VALUES
('tier-1', 'Tier 1', 1000000, 300000000, 0.02),
('tier-2', 'Tier 2', 300000001, 550000000, 0.025),
('tier-3', 'Tier 3', 550000001, 1500000000, 0.028),
('tier-4', 'Tier 4', 1500000001, NULL, 0.03);

-- ========== INDEKS UNTUK PERFORMA ==========

CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);

CREATE INDEX IF NOT EXISTS idx_agents_user_id ON nwh_agents(user_id);
CREATE INDEX IF NOT EXISTS idx_agents_referral ON nwh_agents(referral_code);

CREATE INDEX IF NOT EXISTS idx_jamaah_agen_id ON nwh_jamaah(agen_id);
CREATE INDEX IF NOT EXISTS idx_jamaah_email ON nwh_jamaah(email);
CREATE INDEX IF NOT EXISTS idx_jamaah_status ON nwh_jamaah(status);

CREATE INDEX IF NOT EXISTS idx_pembayaran_jamaah ON nwh_pembayaran(jamaah_id);
CREATE INDEX IF NOT EXISTS idx_pembayaran_agen ON nwh_pembayaran(agen_id);

CREATE INDEX IF NOT EXISTS idx_komisi_agen ON nwh_komisi(agen_id);
CREATE INDEX IF NOT EXISTS idx_komisi_jamaah ON nwh_komisi(jamaah_id);

CREATE INDEX IF NOT EXISTS idx_invoice_jamaah ON nwh_invoice(jamaah_id);

CREATE INDEX IF NOT EXISTS idx_prospek_agen ON prospek_akad(agen_id);
CREATE INDEX IF NOT EXISTS idx_prospek_status ON prospek_akad(status);

CREATE INDEX IF NOT EXISTS idx_penjualan_agen ON nwh_penjualan(agen_id);
CREATE INDEX IF NOT EXISTS idx_penjualan_jamaah ON nwh_penjualan(jamaah_id);

CREATE INDEX IF NOT EXISTS idx_audit_user ON nwh_audit_log(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_action ON nwh_audit_log(action);

-- Tabel Rewards
CREATE TABLE IF NOT EXISTS nwh_rewards (
    id TEXT PRIMARY KEY,
    nama TEXT NOT NULL,
    deskripsi TEXT,
    poin_dibutuhkan INTEGER NOT NULL,
    stok INTEGER DEFAULT 0,
    gambar TEXT,
    is_active BOOLEAN DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Reward Requests
CREATE TABLE IF NOT EXISTS nwh_reward_requests (
    id TEXT PRIMARY KEY,
    agen_id TEXT NOT NULL,
    reward_id TEXT NOT NULL,
    status TEXT DEFAULT 'Menunggu', -- Menunggu, Disetujui, Ditolak, Selesai
    catatan TEXT,
    tanggal_request DATETIME DEFAULT CURRENT_TIMESTAMP,
    tanggal_diproses DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agen_id) REFERENCES nwh_agents(id) ON DELETE CASCADE,
    FOREIGN KEY(reward_id) REFERENCES nwh_rewards(id) ON DELETE CASCADE
);

-- Master Dokumen
CREATE TABLE IF NOT EXISTS nwh_master_dokumen (
    id TEXT PRIMARY KEY,
    nama_dokumen TEXT NOT NULL,
    wajib BOOLEAN DEFAULT 1,
    deskripsi TEXT,
    file_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Surat Rekomendasi
CREATE TABLE IF NOT EXISTS nwh_surat_rekomendasi (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT NOT NULL,
    agen_id TEXT,
    nomor_surat TEXT,
    tanggal_terbit DATETIME DEFAULT CURRENT_TIMESTAMP,
    file_path TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(jamaah_id) REFERENCES nwh_jamaah(id) ON DELETE CASCADE
);


-- Tabel Kunjungan Site (Website Analytics)
CREATE TABLE IF NOT EXISTS nwh_site_visits (
    id TEXT PRIMARY KEY,
    ip_address TEXT,
    kota TEXT,
    negara TEXT,
    halaman TEXT,
    waktu DATETIME DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS nwh_email_logs (
    id TEXT PRIMARY KEY,
    recipient_email TEXT NOT NULL,
    subject TEXT NOT NULL,
    event_type TEXT,
    status TEXT DEFAULT 'sent',
    error_message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nwh_rekomendasi_paspor (
    id TEXT PRIMARY KEY,
    jamaah_id TEXT NOT NULL,
    agen_id TEXT,
    nama_lengkap TEXT NOT NULL,
    tempat_lahir TEXT NOT NULL,
    tanggal_lahir TEXT NOT NULL,
    alamat TEXT NOT NULL,
    kota_kabupaten TEXT NOT NULL,
    provinsi TEXT NOT NULL,
    kantor_imigrasi TEXT NOT NULL,
    status TEXT DEFAULT 'Tercetak',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (jamaah_id) REFERENCES nwh_jamaah(id),
    FOREIGN KEY (agen_id) REFERENCES nwh_agents(id)
);

