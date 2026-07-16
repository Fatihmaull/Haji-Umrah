# Panduan Penggunaan Aplikasi
## Sistem Manajemen Haji & Umrah — PT Bahana Optimal Mandiri (Nur Wisata Haramain / Badar)

> Dokumen ini berisi panduan lengkap cara memakai website, seluruh kredensial demo (username & password), serta checklist yang perlu disiapkan sebelum serah terima ke client. **Semua kredensial di bawah adalah data dummy** untuk keperluan demo — ganti dengan data asli sebelum dipakai produksi sungguhan.

---

## 1. Gambaran Umum

Aplikasi ini terdiri dari **4 area** dengan pintu masuk berbeda:

| Area | URL | Untuk siapa |
|------|-----|-------------|
| **Website Publik** | `/` | Calon jamaah & calon agen (lihat paket, daftar) |
| **Portal Admin** | `/admin-login` | Super Admin, Admin, Finance, Operasional |
| **Portal Agen** | `/login` | Agen kemitraan |
| **Portal Jamaah** | `/jamaah-login` | Jamaah (self-service) |

Ada **6 peran (role)** dengan hak akses berbeda:

| Role | Akses |
|------|-------|
| `super_admin` | Akses penuh semua modul, bisa lihat password agen & jamaah |
| `admin` | Manajemen operasional + bisa lihat password agen & jamaah |
| `finance` | Keuangan, pembayaran, komisi (tidak bisa lihat password) |
| `operasional` | Jamaah, dokumen, kesehatan, logistik |
| `agent` | CRM, penjualan, komisi pribadi (hanya data miliknya) |
| `jamaah` | Dashboard pribadi (pembayaran, dokumen, status keberangkatan) |

---

## 2. Daftar Kredensial Demo (Username & Password)

### Portal Admin — buka `/admin-login`

| Role | Email | Password |
|------|-------|----------|
| **Super Admin** | `admin@haji-umrah.com` | `admin123` |
| **Finance** | `finance@haji-umrah.com` | `finance123` |
| **Operasional** | `ops@haji-umrah.com` | `ops123` |

> Catatan: Finance & Operasional login lewat **`/admin-login`** yang sama dengan Super Admin. Menu yang muncul di sidebar otomatis menyesuaikan role.

### Portal Agen — buka `/login`

| Nama | Email | Password | Kode Referral |
|------|-------|----------|---------------|
| **John Smith** | `john@email.com` | `password123` | `REF-ECA132` |
| **Jane Doe** | `jane@email.com` | `password123` | `REF-EB6BA5` |
| **Aisyah Santoso** | `agen1@nwh.com` | `agen6703` | `REF-0133C9` |

### Portal Jamaah — buka `/jamaah-login`

Akun jamaah dibuat lewat **pendaftaran** (bukan di-seed default). Ada 2 cara membuat akun jamaah untuk didemokan:
1. **Self-register** di `/daftar` (buat email + password sendiri) → langsung bisa login di `/jamaah-login`.
2. **Dibuat oleh agen/admin**: saat agen menambah jamaah di `/manajemen-jamaah` dengan mengisi **email**, sistem otomatis membuatkan akun login + password. Admin bisa melihat email & password tersebut di `/admin/jamaah` (klik ikon 👁 mata).

> Untuk demo cepat: daftar satu jamaah baru di `/daftar`, catat email & password-nya, lalu login di `/jamaah-login`.

---

## 3. Cara Memakai Tiap Portal

### 3.1 Website Publik (`/`)

- **Lihat Paket Umrah** → tombol di hero, atau menu **Paket**. Menampilkan paket Badar (premium) & NWH (reguler).
- **Daftar Jamaah** → tombol hero "Daftar Jamaah" atau menu, mengarah ke `/daftar`.
- **Daftar Agen** → tombol hero "Daftar Agen" → `/kemitraan-agen`.
- **Login Jamaah / Login Agen** → link di kanan atas navbar.
- **Syarat & Ketentuan** → `/syarat-ketentuan` (juga menampilkan daftar dokumen wajib yang diatur admin).

**Alur pendaftaran jamaah (`/daftar`):**
1. Isi Nama, No. Telepon, Email, Password, Paket. (KTP & Kode Referral opsional.)
2. **Wajib** mencentang 3 persetujuan: Syarat & Ketentuan, Kebijakan Privasi, Kebenaran Data. Tombol "Daftar Sekarang" baru bisa diklik setelah semua dicentang.
3. Klik "Daftar Sekarang" → akun otomatis terbuat → bisa langsung login di `/jamaah-login`.

### 3.2 Portal Admin (`/admin-login`)

Setelah login, sidebar kiri menampilkan menu sesuai role. Modul utama:

- **Dashboard Admin** — ringkasan jumlah agen, jamaah, dan item yang butuh review.
- **Manajemen Agen** (`/admin/agen`) — approve/tolak agen, **lihat & ubah password agen** (klik ikon mata → dialog detail menampilkan password; ikon pensil untuk ubah password).
- **Manajemen Jamaah** (`/admin/jamaah`) — daftar semua jamaah, **lihat username & password jamaah** (ikon 👁 mata), edit, hapus.
- **Manajemen Reward** (`/admin/reward`) — tambah reward (nama, poin, stok) → langsung muncul di **Katalog Reward**; kelola klaim reward agen.
- **Review Dokumen** (`/admin/review-dokumen`) — verifikasi dokumen yang diunggah jamaah/agen; klik "Cek" untuk membuka & approve/reject.
- **Review Kesehatan** (`/admin/review-kesehatan`) — verifikasi data kesehatan jamaah.
- **Keuangan / Laporan Komisi / Refund** — modul finansial.
- **Settings Admin** (`/admin/settings`) — konfigurasi sistem + **Master Dokumen** (atur daftar dokumen wajib yang tampil di website & portal jamaah) + konfigurasi email + Laporan SMTP.

### 3.3 Portal Agen (`/login`)

- **Dashboard Agen** — KPI pribadi (total jamaah, komisi, prospek) + jamaah terbaru.
- **Manajemen Jamaah** (`/manajemen-jamaah`) — tambah jamaah baru (dengan checklist consent), lihat status jamaah miliknya.
- **Manajemen Pembayaran** (`/manajemen-pembayaran`) — **catat pembayaran baru**: klik "Tambah Pembayaran", pilih jamaah, isi nominal, metode, upload bukti transfer, simpan. Komisi otomatis terhitung dari pembayaran masuk.
- **Komisi & Finance** (`/komisi-finance`) — lihat komisi, **ajukan pencairan dengan nominal bebas**: klik "Ajukan" → masukkan nominal yang ingin dicairkan (maksimal sebesar saldo tersedia) → konfirmasi. Admin/Finance yang menyetujui.
- **Dokumen** (`/dokumen`) — unggah dokumen persyaratan jamaah, lihat status verifikasi.
- **Pipeline Penjualan, Papan Peringkat, Klaim Reward, Simulasi Angsuran** — fitur pendukung.

**Referral:** setiap agen punya kode referral (lihat tabel di atas). Link pendaftaran ber-referral: `https://<domain>/daftar?ref=<KODE>`. Jamaah yang daftar via link ini otomatis terhubung ke agen tsb.

### 3.4 Portal Jamaah (`/jamaah-login`)

Dashboard jamaah (tanpa navbar/footer publik, tampilan fokus) menampilkan:
- Status pembayaran & nilai paket
- Progress kelengkapan dokumen & logistik
- Status keberangkatan & medis
- **Status Persetujuan** (S&K, Kebijakan Privasi, Kebenaran Data)
- **Dokumen Anda** — dokumen yang sudah diunggah
- Tombol **Hubungi Customer Service** (WhatsApp) & **Keluar**

**Lupa Password:** di semua halaman login ada link "Lupa Password?" → membuka WhatsApp admin dengan pesan otomatis (tidak ada reset via email, sesuai permintaan — reset dilakukan admin secara manual).

---

## 4. Yang Perlu Disiapkan Sebelum Serah Terima / Produksi

### 4.1 Variabel Environment di Railway (Backend)

Pastikan variabel berikut sudah di-set di Railway (Service Backend → Variables):

| Variabel | Wajib? | Keterangan |
|----------|--------|------------|
| `JWT_SECRET` | ✅ Wajib | String acak panjang & unik. Server menolak start bila kosong. |
| `ENCRYPTION_KEY` | ✅ Wajib | Untuk enkripsi NIK. **Harus sama** dengan nilai saat data lama dienkripsi, atau NIK lama tidak terbaca. Min. 32 karakter. |
| `NODE_ENV` | ✅ | Set ke `production`. |
| `DATABASE_PATH` | ✅ | Harus menunjuk ke **Persistent Volume** Railway (mis. `/app/backend/src/haji_umrah.db`), agar data tidak hilang saat re-deploy. |
| `FRONTEND_URL` | ✅ | Domain frontend produksi (untuk CORS), mis. `https://bahanapartnership.com`. |
| `SEED_ADMIN_EMAIL` | Disarankan | Email super admin awal di produksi. |
| `SEED_ADMIN_PASSWORD` | Disarankan | Password super admin awal (pilih yang kuat). |
| `SEED_DEMO_DATA` | Opsional | `true` **hanya** saat ingin mengisi data dummy (agen/jamaah/pembayaran) untuk testing. **Lepas / set `false`** sebelum client memakai data sungguhan. |
| `SMTP_HOST` / `SMTP_PORT` / `SMTP_USER` / `SMTP_PASS` / `SMTP_FROM` | ⚠️ Untuk email | API key Resend sudah ada & sudah teruji aktif (lihat 4.3) — tinggal isi ke Railway + verifikasi domain sebelum kirim dari `noreply@bahanapartnership.com`. |

> ⚠️ **Persistent Volume adalah yang paling penting.** Jika `DATABASE_PATH` tidak berada di volume yang di-mount, database (termasuk akun & paket) akan terhapus setiap kali re-deploy.

### 4.2 Reset ke Data Demo yang Bersih (opsional, disarankan sebelum demo)

Database lokal/produksi saat ini mungkin berisi sisa data uji coba (akun bernama "QA ...", pembayaran test, dll). Untuk tampilan demo yang rapi:
1. Hapus file database (`haji_umrah.db`) di environment terkait.
2. Set `SEED_DEMO_DATA=true` (+ `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`).
3. Restart server → data demo bersih (paket, agen, jamaah, pembayaran) akan dibuat ulang.
4. Setelah puas, kembalikan `SEED_DEMO_DATA=false` dan ganti data dengan data asli.

### 4.3 SMTP / Email — Status: API key aktif, tinggal 1 langkah lagi (verifikasi domain)

Sudah disiapkan & diuji end-to-end secara lokal:
- Akun Resend + API key sudah aktif (dites langsung, email benar-benar terkirim — cek "Riwayat Pengiriman Email" di Admin Settings).
- Ditemukan & diperbaiki bug: notifikasi "Jamaah Baru Mendaftar" sebelumnya tidak pernah terkirim sama sekali karena kodenya nyasar di endpoint yang tidak dipakai halaman `/daftar` — sudah dipindah ke endpoint yang benar.
- Sudah ditambahkan **1 penerima notifikasi default** (`nurrwisataharamain@gmail.com`, subscribe ke ketiga event: Jamaah Baru, Komisi Cair, Agen Baru) via Admin Settings → Pengaturan Penerima Notifikasi Email. Tambah/ubah penerima lain dari halaman yang sama.

**Yang masih perlu dilakukan sebelum email terkirim dari alamat resmi (`noreply@bahanapartnership.com`) di produksi:**

1. **Verifikasi domain di Resend** (baru API key saja belum cukup — Resend menolak kirim dari domain yang belum diverifikasi):
   - Login ke [resend.com](https://resend.com) → menu **Domains** → **Add Domain** → masukkan `bahanapartnership.com`.
   - Resend akan memberi beberapa DNS record (SPF, DKIM, dst.) → tambahkan record tersebut di pengaturan DNS domain (Cloudflare/Niagahoster/Hostinger, dst — tempat domain didaftarkan).
   - Kembali ke Resend, klik **Verify**. Biasanya aktif dalam beberapa menit hingga beberapa jam tergantung propagasi DNS.
2. **Set variabel di Railway** (Service Backend → Variables):
   ```
   SMTP_HOST=smtp.resend.com
   SMTP_PORT=587
   SMTP_SECURE=false
   SMTP_USER=resend
   SMTP_PASS=<API key Resend>
   SMTP_FROM=Noreply PT Bahana <noreply@bahanapartnership.com>
   ```
3. Setelah domain terverifikasi, `SMTP_FROM` bisa langsung pakai `noreply@bahanapartnership.com`. **Sebelum** domain terverifikasi, kalau ingin email tetap terkirim untuk sementara (misal demo), set `SMTP_FROM` ke `Noreply PT Bahana <onboarding@resend.dev>` — sandbox sender bawaan Resend yang tidak butuh verifikasi domain, tapi kurang profesional untuk produksi jangka panjang.

Fitur "Lupa Password" **tidak** bergantung pada email sama sekali (memakai WhatsApp), jadi tetap berfungsi normal kapan pun status SMTP di atas.

---

## 5. Catatan & Rekomendasi Kecil (tidak menghalangi rilis)

Beberapa hal minor yang ditemukan saat audit, aman untuk diperbaiki kapan saja setelah rilis:

1. **Dua link "Lupa Password" di halaman login agen** — ada link lama ("Lupa Kata Sandi?" → FAQ) yang belum dihapus, berdampingan dengan link baru ("Lupa Password?" → WhatsApp). Sebaiknya hapus yang lama.
2. **Footer "Privacy Policy" & "Terms of Service"** masih mengarah ke `/daftar`; sebaiknya diarahkan ke `/syarat-ketentuan`.
3. **`consent_timestamp` tidak terisi** saat pendaftaran (kolom status consent lain terisi benar). Kosmetik.
4. **Label status komisi "Sebagian Dicairkan"** — komisi yang dicairkan sebagian masih berlabel "Belum Dicairkan" walau nominalnya sudah berkurang benar. Perhitungan saldo tetap akurat; hanya labelnya yang bisa diperjelas.
5. **Data demo** berisi beberapa akun uji ("QA ...") — bersihkan dengan langkah di bagian 4.2 sebelum demo resmi.

---

## 6. Ringkasan Cepat Kredensial (untuk contekan saat demo)

```
ADMIN  (/admin-login)
  Super Admin : admin@haji-umrah.com   / admin123
  Finance     : finance@haji-umrah.com / finance123
  Operasional : ops@haji-umrah.com     / ops123

AGEN   (/login)
  John Smith  : john@email.com  / password123   (ref REF-ECA132)
  Jane Doe    : jane@email.com  / password123   (ref REF-EB6BA5)
  Aisyah S.   : agen1@nwh.com   / agen6703       (ref REF-0133C9)

JAMAAH (/jamaah-login)
  Buat lewat /daftar (email + password sendiri),
  atau dibuat agen/admin dengan mengisi email di /manajemen-jamaah.
```

---

*Dokumen ini disiapkan untuk keperluan demo & serah terima. Seluruh kredensial di atas adalah data dummy dan harus diganti sebelum penggunaan produksi sesungguhnya.*
