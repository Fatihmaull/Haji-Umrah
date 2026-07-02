-- Schema Database SQLite untuk Sistem Manajemen Haji & Umrah (Phase 1)

-- Tabel Pengguna (Users)
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, -- UUID
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    role TEXT CHECK(role IN ('super_admin', 'finance', 'operasional', 'agent')) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabel Detail Agen (Agents) - Relasi 1-to-1 dengan Users (role='agent')
CREATE TABLE IF NOT EXISTS agents (
    id TEXT PRIMARY KEY, -- UUID
    user_id TEXT UNIQUE NOT NULL,
    referral_code TEXT UNIQUE NOT NULL,
    kyc_status TEXT CHECK(kyc_status IN ('pending', 'verified', 'rejected')) DEFAULT 'pending',
    identity_number TEXT, -- No KTP/Passport (bisa dienkripsi jika sensitif)
    commission_rate REAL DEFAULT 0.05, -- Persentase komisi default (misal 5%)
    commission_flat INTEGER DEFAULT 1500000, -- Nominal komisi flat default (misal Rp 1.500.000)
    commission_type TEXT CHECK(commission_type IN ('percentage', 'flat')) DEFAULT 'flat',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Tabel Jamaah (Customer)
CREATE TABLE IF NOT EXISTS jamaah (
    id TEXT PRIMARY KEY, -- UUID
    full_name TEXT NOT NULL,
    phone_number TEXT NOT NULL,
    email TEXT,
    identity_number TEXT, -- Encrypted KTP/Passport PII
    referred_by_agent_id TEXT, -- FK ke Agents (Null jika daftar langsung)
    status TEXT CHECK(status IN ('new', 'contacted', 'doc_review', 'payment', 'closed', 'canceled')) DEFAULT 'new',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(referred_by_agent_id) REFERENCES agents(id) ON DELETE SET NULL
);

-- Tabel Komisi Agen (Commissions)
CREATE TABLE IF NOT EXISTS commissions (
    id TEXT PRIMARY KEY, -- UUID
    agent_id TEXT NOT NULL,
    jamaah_id TEXT NOT NULL,
    amount REAL NOT NULL,
    payout_status TEXT CHECK(payout_status IN ('unpaid', 'paid')) DEFAULT 'unpaid',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(agent_id) REFERENCES agents(id) ON DELETE CASCADE,
    FOREIGN KEY(jamaah_id) REFERENCES jamaah(id) ON DELETE CASCADE
);

-- Tabel Jejak Audit (Audit Trails) - Immutability dipaksakan di level aplikasi
CREATE TABLE IF NOT EXISTS audit_trails (
    id TEXT PRIMARY KEY, -- UUID
    user_id TEXT, -- FK ke Users (Null jika aksi dilakukan oleh guest/non-login)
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    ip_address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indeks untuk optimasi query
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_agents_referral ON agents(referral_code);
CREATE INDEX IF NOT EXISTS idx_jamaah_referred_by ON jamaah(referred_by_agent_id);
CREATE INDEX IF NOT EXISTS idx_commissions_agent ON commissions(agent_id);
