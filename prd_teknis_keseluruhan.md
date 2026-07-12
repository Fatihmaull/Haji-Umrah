# PRD Teknis — Sistem Manajemen Haji & Umrah
## PT Bahana Optimal Mandiri (Nur Wisata Haramain / Badar)

**Versi**: 2.1 | **Tanggal**: 13 Juli 2026 | **Status**: Final (Phase 1-4 Selesai) + Proposal Fase 5-7

---

## 1. Executive Summary

### 1.1 Tentang Project
Sistem manajemen end-to-end untuk penyelenggara umrah & haji yang mencakup:
- **Landing page** publik (multi-brand)
- **Dashboard agen** (CRM, penjualan, komisi)
- **Dashboard admin** (operasional, keuangan, monitoring)
- **Dashboard jamaah** (self-service, mandiri)
- **Mobile app** (tracking jamaah real-time)

### 1.2 Entitas Utama

| Entitas | Deskripsi |
|---------|-----------|
| **PT Bahana Optimal Mandiri** | Perusahaan induk, pemegang izin |
| **Nur Wisata Haramain (NWH)** | Brand murah (paket <30jt) |
| **Badar** | Brand eksklusif, kelas premium |
| **Partner** | White-label partnership |

### 1.3 User Roles

| Role | Akses | Status |
|------|-------|--------|
| `super_admin` | Full access semua modul | ✅ Selesai |
| `admin` | Manajemen operasional | ✅ Selesai |
| `finance` | Keuangan, pembayaran, komisi | ✅ Selesai |
| `operasional` | Jamaah, dokumen, logistik | ✅ Selesai |
| `agent` | CRM, penjualan, komisi pribadi | ✅ Selesai |
| `jamaah` | Self-service dashboard | ✅ Selesai (Fase 4) |

---

## 2. Current State Audit

### 2.1 Tech Stack

| Layer | Teknologi | Versi |
|-------|----------|-------|
| **Frontend** | React + Vite + TailwindCSS | React 18, Vite 7, TW 3 |
| **UI Components** | shadcn/ui (Radix) + Lucide Icons | Latest |
| **Animation** | Framer Motion | 11.x |
| **Charts** | Recharts | 2.x |
| **Backend** | Express.js + SQLite3 | Express 4.19, SQLite 5.1 |
| **Auth** | JWT + bcryptjs | JWT 9.x |
| **Email** | Nodemailer (SMTP) | 9.x |
| **File Upload** | Multer | 2.x |
| **Deployment** | Vercel (FE) + Railway (BE) | Production |
| **Domain** | bahanapartnership.com | Aktif |

### 2.2 Database Tables (37 Total)
```
MASTER DATA (5):        users, nwh_agents, nwh_paket, unit_types, clusters
JAMAAH DATA (8):        nwh_jamaah, nwh_jamaah_kesehatan, nwh_jamaah_dokumen,
                        perjalanan, milestone_perjalanan, foto_jamaah,
                        komunikasi, kesehatan
PENJUALAN (5):          nwh_penjualan, prospek_akad, kunjungan_site,
                        simulasi_angsuran, nwh_referrals
KEUANGAN (9):           nwh_pembayaran, nwh_invoice, nwh_komisi,
                        nwh_komisi_history, nwh_komisi_alerts,
                        nwh_komisi_pencairan_history, nwh_pengeluaran,
                        refund_requests, fee_transactions
DOKUMEN (4):            nwh_dokumen, nwh_documents, jamaah_documents,
                        nwh_messages
OPS & CONFIG (5):       nwh_audit_log, nwh_approvals, nwh_settings,
                        nwh_admin_settings, nwh_whatsapp_config
ANALYTICS (6):          nwh_ai_chat_history, nwh_predictions, nwh_feedback,
                        nwh_campaigns, nwh_campaign_analytics, nwh_help_articles
MISC (3):               nwh_gallery, nwh_journey_stages, agent_monthly_report,
                        audit_trails, nwh_bulk_pencairan, nwh_email_config
```

---

## 3. Progress Pengerjaan (Fase 1 - 4 Selesai)

Sistem saat ini telah melalui penyelesaian pada Fase 1 hingga Fase 4. Berikut rincian fungsionalitas yang telah berjalan:

### ✅ Phase 1 & 2: Agent & Admin Enhancement
- Sistem Autentikasi (JWT) & Role-Based Access Control (RBAC).
- Pencairan komisi *per-request* oleh Agen.
- Auto-generate Invoice PDF & sistem Kalkulasi Refund Revisi.
- Papan Peringkat & Reward System.
- Manajemen Master Dokumen & Surat Rekomendasi.

### ✅ Phase 3: Dashboard Admin Enhancement & Email
- Widget Validasi Pembayaran (Filter 1x24 Jam, 7 Hari, dll) untuk Finance.
- Website Analytics Admin (Tracker konversi pendaftaran, pengunjung website).
- Konfigurasi Nodemailer + Resend SMTP untuk Email Automation (`emailService.js`).

### ✅ Phase 4: Jamaah Mandiri & Role System
- Endpoint auth khusus pendaftaran mandiri jamaah (`/api/auth/register-jamaah`).
- Dashboard eksklusif Jamaah untuk melacak **Pembayaran, Dokumen, & Status Keberangkatan**.
- Pembaruan CTA landing page ke registrasi pendaftaran dengan form *Password* agar jamaah otomatis mendapatkan akun login.

---

## 4. Rencana Fase Berikutnya (Phase 5 - 7)

### Phase 5: QR Signature & Advanced Documents
- Sistem *Digital Signature* berbasis QR untuk surat rekomendasi paspor dan sertifikat.
- Templating engine untuk dokumen otomatis (sertifikat umrah/haji).
- Fitur auto-generate template ucapan selamat dan marketing CTA untuk disebarkan agen.

### Phase 6: Multi-Brand Architecture
- Landing page dinamis yang bisa mendeteksi URL asal, menyesuaikan warna dan paket.
- Struktur data *brand* (Bahana, NWH, Badar) pada database `nwh_paket`.
- Modul *White-label Partnership* untuk entitas eksternal.

### Phase 7: Mobile Application
- *Companion App* (React Native / Flutter) untuk Jamaah.
- Fitur *Real-time Tracking*, jadwal manasik, dan push notification (FCM).

---

## 5. Estimasi Biaya & Termin Pembayaran (Pricing)

Mengingat Fase 1 hingga 4 telah diselesaikan, estimasi biaya berikut ini merupakan pengajuan *pricing* untuk **Phase 5 hingga 7** sebagai pengerjaan tahap lanjutan:

| Fase Pengerjaan | Estimasi Waktu | Biaya Jasa (Rp) | Keterangan |
|-----------------|----------------|-----------------|------------|
| **Phase 5 (Advanced Docs & QR)** | 2 Minggu | Rp 15.000.000 | Sertifikat digital, QR Signature, Auto-Template. |
| **Phase 6 (Multi-Brand)** | 2-3 Minggu | Rp 25.000.000 | Arsitektur landing page dinamis & routing multi-brand. |
| **Phase 7 (Mobile App)** | 6-8 Minggu | Rp 50.000.000 | Aplikasi mobile cross-platform (iOS & Android). |
| **Maintenance Server & Bugs** | Ongoing | Rp 2.500.000/bln | SLA 24/7, perbaikan bug minor pasca rilis. |
| **TOTAL** | **10 - 13 Minggu** | **Rp 90.000.000** | Harga estimasi (*Negotiable*) |

**Termin Pembayaran:**
- **Termin 1 (DP 30%)**: Rp 27.000.000 (Sebelum pengerjaan Phase 5 dimulai)
- **Termin 2 (Progress 30%)**: Rp 27.000.000 (Setelah penyelesaian Phase 6)
- **Termin 3 (Pelunasan 40%)**: Rp 36.000.000 (Saat rilis Mobile App ke PlayStore/AppStore)

---

## 6. External Dependencies (Perlu dari Client)
Untuk kelancaran pengerjaan Fase selanjutnya, mohon disiapkan:
1. Format dokumen (Meningitis, Polio, Sertifikat Haji) - *Blokir Phase 5*
2. Konten Syarat & Ketentuan / Kebijakan Privasi
3. Logo & Branding *Badar* dan *NWH* resolusi tinggi - *Blokir Phase 6*
4. Akun Developer Google Play / Apple App Store - *Blokir Phase 7*
5. API Key SMTP (Resend / SendGrid) - *Dibutuhkan segera untuk mengaktifkan email notifikasi.*

---

*Disiapkan oleh Tim Developer | PT Bahana Optimal Mandiri*
