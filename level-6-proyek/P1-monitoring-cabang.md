# P1: SiMonCab (Sistem Monitoring Cabang)

> Prasyarat: Level 4 (backend & database) dan Level 5 (React). Perkiraan 5-6 minggu.

## Latar belakang
Sebuah perusahaan punya 10 sampai 50 cabang. Kantor pusat ingin tahu **hari ini cabang mana yang sudah lapor, performanya dibanding target, dan cabang mana yang bermasalah**, tanpa telepon satu per satu. Lu bikin sistemnya.
Pakai perusahaan fiktif yang konkret (misal jaringan toko, klinik, atau bengkel). Jangan "perusahaan X".

## Pengguna dan peran
| Peran | Boleh apa |
|---|---|
| `ADMIN_PUSAT` | Semua: kelola cabang, user, target, ubah laporan lama, lihat audit log |
| `ANALIS_PUSAT` | Lihat dashboard dan semua cabang, export. Tidak boleh ubah data master |
| `KEPALA_CABANG` | Input dan lihat laporan **cabangnya sendiri saja** |

## Fitur wajib (MVP)
1. **Autentikasi + RBAC.** Login/logout, sesi aman. Kepala cabang A **tidak boleh** bisa baca atau ubah data cabang B, dibuktikan tes.
2. **Data master:** cabang (kode unik, nama, kota, alamat, koordinat, aktif/nonaktif), user, target omzet bulanan per cabang.
3. **Laporan harian cabang:** satu laporan per cabang per tanggal berisi omzet, jumlah transaksi, staf hadir, jumlah stok kritis, catatan. Validasi input. Edit hanya sampai akhir hari yang sama; revisi setelah itu hanya oleh `ADMIN_PUSAT` dan tercatat di audit log.
4. **Status cabang otomatis** (lihat aturan di bawah).
5. **Dashboard pusat:** kartu KPI (omzet hari ini dan bulan ini vs target, persen cabang sudah lapor, jumlah cabang merah), ranking cabang, grafik tren 7/30 hari, tabel cabang dengan status berwarna, **peta** cabang dengan marker berwarna.
6. **Alert real-time:** saat cabang jadi merah atau telat lapor, pusat dapat notifikasi di aplikasi tanpa refresh (SSE atau WebSocket), plus daftar riwayat notifikasi (belum/sudah dibaca).
7. **Filter dan export:** filter tanggal, cabang, status; export CSV atau Excel.
8. **Audit log:** siapa mengubah apa dan kapan (laporan, target, user).

## Fitur tambahan (pilih 1-2 kalau waktu sisa)
Tiket insiden cabang, upload foto bukti, komentar pusat di laporan, hierarki wilayah, ringkasan harian via email, export PDF, mode gelap, PWA untuk input dari HP.

## Aturan bisnis penting
**Status cabang pada satu hari** (ambang batas disimpan di konfigurasi, jangan hardcode di banyak tempat):
- `MERAH`: belum ada laporan setelah batas waktu (default 21:00 WIB) **atau** capaian < 70%.
- `KUNING`: laporan masuk terlambat **atau** capaian 70% sampai < 90%.
- `HIJAU`: laporan tepat waktu **dan** capaian ≥ 90%.
- `MENUNGGU`: batas waktu belum lewat dan belum ada laporan.
- Prioritas: merah > kuning > hijau.
- Capaian harian = omzet hari itu ÷ (target bulanan ÷ jumlah hari dalam bulan). Ini asumsi sederhana; boleh lu perhalus dan catat di README.

Tulis ini sebagai **fungsi murni** (input: laporan, target, waktu sekarang; output: status) supaya gampang dites. Ini kandidat terbaik buat tes unit lu.

**Uang:** simpan sebagai bilangan bulat rupiah atau tipe Decimal. **Jangan float.**
**Zona waktu:** simpan timestamp dalam UTC, tapi "tanggal laporan" dan batas waktu dihitung dalam WIB (`Asia/Jakarta`). Bug zona waktu itu klasik di sistem laporan harian.
**Alert idempotent:** pengecekan "belum lapor" dijalankan terjadwal (cron). Pastikan satu cabang satu hari hanya menghasilkan satu notifikasi per jenis, walau cron jalan berkali-kali (constraint unik).

## Stack yang disarankan
- **Frontend:** React (Vite) + TypeScript, TanStack Query, React Router, Tailwind + komponen UI, Recharts, Leaflet.
- **Backend:** Node.js + Express + TypeScript, PostgreSQL + Prisma, Zod, sesi cookie `httpOnly` (atau JWT access + refresh), SSE/Socket.io, node-cron.
- **Infra:** Docker Compose (app + database), deploy ke VPS kecil atau PaaS + Postgres managed.
- **Tes:** Vitest + Supertest; opsional Playwright untuk satu alur utama.

Kenapa SPA + API terpisah, bukan Next.js? Dashboard di balik login nggak butuh SEO, dan lu sekaligus melatih arsitektur front-end/back-end terpisah yang sering ditanyain interview. Next.js dipakai di P2.

## Sketsa model data
```
branches(id, code UNIQUE, name, city, address, lat, lng, is_active)
users(id, name, email UNIQUE, password_hash, role, branch_id NULL, is_active)
monthly_targets(id, branch_id, year, month, revenue_target)      UNIQUE(branch_id, year, month)
daily_reports(id, branch_id, report_date, revenue, transactions, staff_present,
              critical_stock, notes, submitted_by, submitted_at)  UNIQUE(branch_id, report_date)
notifications(id, user_id, type, branch_id, report_date, message, created_at, read_at)
                                                                  UNIQUE(user_id, type, branch_id, report_date)
audit_logs(id, actor_id, action, entity, entity_id, before, after, created_at)
```
Index penting: `daily_reports(report_date)` dan `daily_reports(branch_id, report_date)`. Gunakan agregasi SQL buat dashboard, jangan loop query per cabang (N+1).

## Sketsa endpoint
```
POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me
GET|POST|PATCH /api/branches        GET|POST|PATCH /api/users
PUT  /api/branches/:id/targets/:year/:month
POST /api/reports                   PATCH /api/reports/:id
GET  /api/reports?branchId&from&to&status
GET  /api/dashboard/summary?date=   GET /api/dashboard/trend?days=30   GET /api/dashboard/ranking?period=month
GET  /api/notifications             PATCH /api/notifications/:id/read   GET /api/notifications/stream (SSE)
GET  /api/reports/export?format=csv|xlsx&from&to
GET  /api/audit-logs
```
Cek hak akses di **server** di tiap endpoint, bukan cuma menyembunyikan tombol di UI.

## Rencana sprint
| Sprint | Isi | Selesai kalau |
|---|---|---|
| 0 (±3 hari) | Spec 1 halaman, ERD, wireframe kasar, repo, Docker Compose, lint + tes dasar | `docker compose up` menyalakan app + DB kosong |
| 1 | Auth + RBAC | Tes membuktikan kepala cabang A ditolak untuk data cabang B |
| 2 | Data master + UI CRUD (cabang, user, target) | Admin bisa kelola semua dari UI |
| 3 | Laporan harian + aturan edit + fungsi status cabang | Fungsi status punya tes untuk semua batas (69,9% / 70% / 89,9% / 90%, tepat/telat) |
| 4 | Dashboard: KPI, ranking, tren, peta + seed data realistis | Dashboard terisi dari seed (minimal 10 cabang × 60 hari) |
| 5 | Alert real-time, export, audit log | Notifikasi muncul tanpa refresh; cron tidak membuat duplikat |
| 6 | Polish (loading/error/kosong, responsif), dokumentasi, deploy, demo | Semua poin "Gerbang" terpenuhi |

## 🏆 Gerbang lulus P1
- Live demo + akun demo per peran di README.
- Seed data realistis (minimal 10 cabang × 60 hari).
- Minimal 15 tes otomatis hijau, termasuk: fungsi status cabang, validasi laporan, dan minimal 3 skenario hak akses lintas cabang.
- README sesuai standar di `README.md` level ini (arsitektur, ERD, keputusan desain).
- Lu bisa jelasin tanpa melihat kode: cara status dihitung, cara mencegah cabang A lihat data cabang B, kenapa SSE/WebSocket, dan index apa yang bikin dashboard cepat.

## Jebakan umum
- Mulai dari UI cantik sebelum model data jelas.
- Hak akses hanya di frontend.
- Query dashboard N+1 yang lambat begitu data bertambah.
- Uang pakai float, tanggal tanpa pikirin zona waktu.
- Tanpa seed data, demo jadi tampak kosong dan nggak meyakinkan.
