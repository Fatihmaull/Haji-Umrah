# Panduan Deployment & Konfigurasi Infrastruktur
## PT Bahana Optimal Mandiri (Sistem Manajemen Haji & Umrah)

Dokumen ini menjelaskan langkah-langkah deployment untuk mempublikasikan platform ke production, konfigurasi subdomain multi-brand, serta cara mendapatkan kredensial infrastruktur yang dibutuhkan.

---

## 1. Topologi Infrastruktur Produksi (Rekomendasi)

Untuk sistem yang berjalan optimal, aman, dan production-ready, berikut topologi infrastruktur yang disarankan:

- **Frontend (Vite / React App)**: Host di **Vercel** (Gratis/Pro).
- **Backend (Express.js API)**: Host di **Railway** atau **Render** (menggunakan Persistent Volume untuk file `.db`).
- **Database (SQLite / PostgreSQL)**:
  - SQLite (Default): Menggunakan Railway volume storage (murah, mudah).
  - PostgreSQL (Saran Skalabilitas): Menggunakan managed DB di Railway atau Neon.tech untuk menghindari resiko concurrency lock.
- **File Storage ( uploads / )**: Host di **Cloudflare R2** atau **AWS S3** untuk penyimpanan dokumen/bukti transfer jamaah yang aman.
- **Layanan Email (SMTP)**: Host di **Resend** (Gratis 3.000 email/bulan, pengiriman sangat cepat).

---

## 2. Cara Mendapatkan Kredensial & Konfigurasi Setiap Provider

### A. Resend (Layanan Email SMTP)
Nodemailer membutuhkan kredensial SMTP untuk mengirimkan link *forgot-password* dan notifikasi sistem ke email operasional.

1. Buka [resend.com](https://resend.com) dan buat akun baru.
2. Navigasi ke **API Keys** di sidebar kiri.
3. Klik **Create API Key**:
   - Beri nama: `Haji-Umrah-Prod`
   - Role: `Full Access`
   - Klik **Add**.
4. Salin API Key yang tampil (Format: `re_xxxxxxxxxxxxxxxxxxxx`). Key ini akan menjadi `SMTP_PASS` Anda.
5. Navigasi ke **Domains** di sidebar kiri untuk memverifikasi domain Anda agar pengiriman email tidak masuk ke folder SPAM:
   - Klik **Add Domain**.
   - Masukkan domain Anda (misal: `bahanapartnership.com`).
   - Masukkan DNS Records (MX, TXT, SPF) yang disediakan oleh Resend ke dashboard registrar domain Anda (misal: Niagahoster, Hostinger, Cloudflare).
   - Klik **Verify**.
6. Gunakan variabel berikut di Environment backend Anda:
   ```env
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=resend
   SMTP_PASS=re_xxxxxxxxx  # API Key Anda
   SMTP_FROM=Noreply PT Bahana <noreply@bahanapartnership.com>
   ```

---

### B. Railway (Deployment Backend & Database)
Railway dipilih karena mendukung deployment Express.js dengan cepat dan menyediakan volume persistent disk untuk file SQLite.

1. Buka [railway.app](https://railway.app) dan login dengan akun GitHub Anda.
2. Buat project baru: Klik **New Project** -> **Deploy from GitHub repo** -> Pilih repo `Haji-Umrah`.
3. Tambahkan **Persistent Volume** agar database SQLite (`.db`) tidak terhapus saat server restart:
   - Klik pada service backend Anda di Railway dashboard.
   - Buka tab **Settings** -> **Volumes**.
   - Klik **Add Volume**, beri nama `db-data` dengan size minimal 5GB.
   - Set **Mount Path** ke `/app/backend/src` (atau sesuaikan dengan letak database path di production).
4. Navigasi ke tab **Variables** di panel service backend Anda, tambahkan:
   ```env
   PORT=5000
   NODE_ENV=production
   JWT_SECRET=BuatStringAcakPanjangDanUnikDisini  # Contoh: 98a3b8cd9aef29810
   ENCRYPTION_KEY=BuatString32KarakterUntukKunciKTP # Harus tepat 32 karakter
   DATABASE_PATH=/app/backend/src/haji_umrah.db
   FRONTEND_URL=https://bahanapartnership.com     # URL Frontend Vercel Anda
   
   # Masukkan juga kredensial SMTP Resend di sini
   ```
5. Railway akan melakukan build dan memberikan URL public backend (misal: `https://haji-umrah-production.up.railway.app`). Salin URL ini untuk konfigurasi Frontend.

---

### C. Vercel (Deployment Frontend)
Vercel adalah pilihan terbaik untuk melayani aset statis React dengan CDN global dan SSL otomatis.

1. Buka [vercel.com](https://vercel.com) dan masuk menggunakan akun GitHub Anda.
2. Klik **Add New** -> **Project** -> Impor repositori `Haji-Umrah`.
3. Pada konfigurasi build:
   - **Framework Preset**: Pilih `Vite`.
   - **Root Directory**: Ubah ke `frontend`.
   - **Build Command**: `npm run build`.
   - **Output Directory**: `dist`.
4. Buka bagian **Environment Variables** dan tambahkan:
   ```env
   VITE_API_URL=https://haji-umrah-production.up.railway.app # URL backend Railway
   VITE_PB_URL=https://haji-umrah-production.up.railway.app  # Samakan dengan di atas
   ```
5. Klik **Deploy**. Vercel akan otomatis menerbitkan SSL (HTTPS) dan memberikan domain gratis `xxxx.vercel.app`.

---

## 3. Konfigurasi Subdomain untuk Multi-Brand (Fase 6)

Platform dirancang untuk mendukung dinamika multi-brand berdasarkan subdomain (misal: `badar.bahanapartnership.com` untuk brand Badar).

### Cara Setup di Cloudflare / Domain Registrar:
1. Buka dashboard DNS registrar domain Anda (misalnya Cloudflare).
2. Tambahkan **CNAME Record** untuk mengarahkan traffic subdomain ke Vercel:
   - **Type**: `CNAME`
   - **Name**: `*` (Wildcard) atau tambahkan satu-persatu: `badar`, `nwh`, `admin`, `agen`, `jamaah`.
   - **Target**: Domain utama Vercel Anda (misal: `bahanapartnership.com` atau `yourproject.vercel.app`).
   - **TTL**: Auto / 3600.
3. Di dashboard Vercel Anda:
   - Navigasi ke **Settings** -> **Domains**.
   - Klik **Add Domain**.
   - Masukkan wildcard domain: `*.bahanapartnership.com` atau domain spesifik per brand.
4. Kode frontend akan mendeteksi subdomain asal (`window.location.hostname`) untuk menentukan layout warna, paket, dan branding yang harus dirender secara dinamis.

---

## 4. Checklist Pra-Rilis Production

Sebelum platform resmi digunakan oleh client/publik, pastikan:

- [x] **JWT Secret tanpa fallback**: Fallback hardcoded sudah dihapus. `JWT_SECRET` kini WAJIB di-set — server menolak start bila kosong (`server.js` fail-fast). Pastikan `JWT_SECRET` produksi di-set di dashboard hosting.
- [x] **ENCRYPTION_KEY tanpa fallback**: Fallback hardcoded dihapus; `ENCRYPTION_KEY` WAJIB (min. 16 karakter). Pastikan nilainya **sama** dengan yang dipakai saat data NIK lama dienkripsi, atau jalankan skrip re-enkripsi.
- [x] **Seed demo diguard NODE_ENV**: Akun `admin123`/`finance123`/`ops123`/`jane@email.com` TIDAK lagi di-seed saat `NODE_ENV=production`. Untuk membuat super admin awal di production, set `SEED_ADMIN_EMAIL` & `SEED_ADMIN_PASSWORD`.
- [ ] **CORS Diaktifkan**: `FRONTEND_URL` di env backend diisi dengan domain frontend produksi Anda secara tepat.
- [ ] **Local Upload Dir Terproteksi**: Folder `/uploads/` di backend diberi hak akses read-only untuk publik.
- [ ] **Verifikasi DB production tidak terkena bug constraint role**: Pastikan tabel `users` di DB production sudah memuat `'jamaah'` pada CHECK constraint (migrasi otomatis dijalankan saat boot — cek log).
