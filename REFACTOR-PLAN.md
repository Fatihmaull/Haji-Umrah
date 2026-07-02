# Refactor Plan — Menyamakan `haji-umrah` dengan `website-awal`

Dokumen ini memetakan struktur & struktur data dua aplikasi, lalu menetapkan
rencana bertahap agar repo `haji-umrah` mengikuti flow/struktur `website-awal`
(PT Nur Wisata Haramain / NWH) **dengan tetap memakai backend Express + SQLite**.

Keputusan yang sudah disepakati:
- Arsitektur backend: **pertahankan Express + SQLite** (diperluas).
- Cakupan: **semua halaman** (target 1:1 dengan referensi, ~90 halaman).

---

## 1. Pemetaan Arsitektur

| Aspek | `website-awal` (referensi) | `haji-umrah` (sekarang) | Rencana |
|---|---|---|---|
| Struktur | Monorepo `apps/{web,api,pocketbase}` | `frontend/` + `backend/` | Tetap `frontend/` + `backend/` |
| Frontend | React 18 + Vite + Tailwind + shadcn/ui + sonner + recharts + framer-motion | React 19 + Vite, CSS biasa | Port frontend referensi ke `frontend/` |
| UI plugins | Horizons visual-editor/selection-mode | — | Dibuang saat port |
| Backend | PocketBase (auth+DB) + Express (AI, health) | Express + sqlite3 + JWT | Express+SQLite **berbicara REST ala PocketBase** |
| Akses data FE | `pb.collection().getFullList/create/...` via `/hcgi/platform` | `fetch('/api/...')` | Pertahankan PB SDK, arahkan ke Express |
| Auth | PocketBase authStore, field `role` | JWT+bcrypt | Emulasi `auth-with-password` + token |
| Bahasa field | Indonesia (`nama`, `tagihan`, `komisi`) | Inggris (`full_name`, `amount`) | Ikuti referensi (Indonesia, `nwh_*`) |

### Strategi kunci: PocketBase-compatible shim
Express mengekspos endpoint yang ditiru dari REST PocketBase supaya frontend
referensi jalan hampir tanpa perubahan:
- `POST /api/collections/users/auth-with-password`
- `POST /api/collections/users/auth-refresh`
- `GET  /api/collections/:col/records` (query: `page`, `perPage`, `sort`, `filter`, `expand`)
- `GET  /api/collections/:col/records/:id`
- `POST /api/collections/:col/records`
- `PATCH /api/collections/:col/records/:id`
- `DELETE /api/collections/:col/records/:id`
- `GET  /api/files/:col/:id/:file` (untuk upload/dokumen)

Response record memakai bentuk PB: `{ id, created, updated, collectionId, collectionName, ...fields, expand }`.
`pocketbaseClient.js` diarahkan ke base URL Express (dev proxy Vite `/hcgi/platform` -> Express).

---

## 2. Pemetaan Halaman (routing referensi)

### Publik
`/` Home · `/paket` · `/paket-katalog` · `/tentang-kami` · `/hubungi-kami` ·
`/faq` · `/kemitraan-agen` · `/login` · `/admin-login`

### Agen (ProtectedRoute)
`/dashboard` DashboardAgen · `/manajemen-jamaah` · `/manajemen-penjualan` (ProspekAkad) ·
`/manajemen-pembayaran` · `/komisi-finance` · `/dokumen` · `/profil-agen` ·
`/pipeline-penjualan` · `/papan-peringkat` · `/tracker-perjalanan` · `/monitoring-jamaah` ·
`/capaian-sales` · `/prospek-akad` · `/kunjungan-site` · `/simulasi-angsuran` ·
`/stok-unit` · `/request-refund` · `/monitoring-kesiapan-jamaah`

### Admin (ProtectedAdminRoute)
`/admin-dashboard` · `/admin/agen` · `/admin/jamaah` · `/admin/prospek` ·
`/admin/komisi-laporan` · `/admin/review` · `/admin/settings` · `/admin/agents` ·
`/admin/agents/:agentId` · `/admin/financial` · `/admin/fee-management` ·
`/admin/jamaah-completeness` · `/admin/agent-performance`

> Halaman lain yang ada di `src/pages` tapi belum dirutekan di `App.jsx` referensi
> (mis. Analytics, Forecast, Compliance, Invoice*, Marketing*, dst.) akan diport
> sebagai file tapi hanya dirutekan jika/ketika referensi merutekannya.

---

## 3. Pemetaan Struktur Data (koleksi → tabel SQLite)

Koleksi inti PocketBase (dari `pb_migrations`) yang akan dijadikan tabel SQLite
(mempertahankan nama & field agar frontend cocok):

**Master & auth:** `users` (role, nama, profil, agen_id), `nwh_agents`, `nwh_paket`,
`unit_types`, `clusters`, `contacts`, `nwh_settings`, `nwh_admin_settings`,
`nwh_whatsapp_config`.

**Jamaah & perjalanan:** `nwh_jamaah`, `nwh_jamaah_kesehatan`, `nwh_jamaah_dokumen`,
`jamaah_documents`, `perjalanan`, `milestone_perjalanan`, `foto_jamaah`,
`komunikasi`, `kesehatan`, `nwh_journey_stages`.

**Penjualan & pipeline:** `nwh_penjualan`, `prospek_akad`, `kunjungan_site`,
`simulasi_angsuran`, `nwh_referrals`.

**Keuangan:** `nwh_pembayaran`, `nwh_invoice`, `nwh_pengeluaran`, `nwh_komisi`,
`nwh_komisi_history`, `nwh_komisi_alerts`, `nwh_komisi_pencairan_history`,
`fee_transactions`, `refund_requests`.

**Ops/insight:** `nwh_documents`, `nwh_messages`, `nwh_audit_log`, `nwh_approvals`,
`nwh_predictions`, `nwh_feedback`, `nwh_campaigns`, `nwh_campaign_analytics`,
`nwh_help_articles`, `nwh_ai_chat_history`, `agent_monthly_report`, `nwh_dokumen`.

Skema field detail diambil dari file migrasi `create` + seluruh migrasi `add/rename/update`
yang mengikutinya (state final), diringkas ke `backend/schema.sql`.

---

## 4. Rencana Eksekusi Bertahap

- **Fase 0 — Dokumen & keputusan** ✅ (dokumen ini)
- **Fase 1 — Scaffold frontend**: port `apps/web/src` → `frontend/src`, salin config
  (tailwind, postcss, components.json, jsconfig), pasang dependency, buang plugin editor,
  arahkan `pocketbaseClient` ke Express, pastikan `npm run dev` render.
- **Fase 2 — Skema data**: turunkan skema final tiap koleksi dari migrasi → `backend/schema.sql`
  (tabel + kolom sesuai field PB, `id/created/updated`).
- **Fase 3 — Shim REST PocketBase** di Express: CRUD generik atas SQLite +
  parser `filter/sort/expand/page`, auth `auth-with-password`/`auth-refresh`, files.
- **Fase 4 — Seed data**: port data seed dari migrasi `seed_*` ke SQLite (paket, agen,
  jamaah, pembayaran, komisi, dll.) + user admin/agen default.
- **Fase 5 — Verifikasi flow per halaman**: jalankan, telusuri tiap rute publik/agen/admin,
  perbaiki ketidakcocokan query/field.
- **Fase 6 — AI & pelengkap**: port `apps/api` (Bahana assistant, health) ke Express bila dipakai.

---

## 5. Catatan Risiko
- Parser `filter` PocketBase perlu subset yang cukup (operator `=`, `!=`, `~`, `&&`, `||`, `>`, `<`).
- `expand` relasi perlu resolusi manual per query.
- Upload file (dokumen/foto) perlu penyimpanan lokal + endpoint `/api/files`.
- Realtime PB (`subscribe`) tidak didukung; halaman yang memakainya di-fallback ke polling.
