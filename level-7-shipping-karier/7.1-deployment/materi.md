# 7.1: Deployment

**Outcome:** lu bisa menaruh aplikasi di server/PaaS dengan konfigurasi yang aman, punya *health check*, HTTPS, database managed dengan backup, dan **runbook** (catatan langkah) yang bikin deploy dan rollback bisa diulang tanpa panik.

## 1. Pilihan tempat deploy
| Pilihan | Cocok untuk | Yang lu urus sendiri |
|---|---|---|
| **PaaS untuk frontend/Next.js** (misal Vercel, Netlify) | P2, portofolio | hampir nggak ada; tapi perhatikan batasan serverless (file lokal hilang, durasi fungsi) |
| **PaaS untuk container** (misal Render, Railway, Fly.io) | P1 (API + worker) | lebih sedikit; Docker image lu yang jalan |
| **VPS** (misal penyedia cloud lokal/internasional) + Docker Compose | belajar infrastruktur, biaya tetap | semuanya: update OS, firewall, HTTPS, backup |
| **Database managed** (Postgres dari penyedia cloud) | data produksi | hampir nggak ada; backup otomatis biasanya tersedia |

Harga dan paket gratis berubah-ubah. Cek halaman harga masing-masing sebelum memilih, dan pasang batas pengeluaran kalau tersedia.

## 2. Konfigurasi ala 12-factor
Aturan dari *The Twelve-Factor App* yang paling relevan:
- **Konfigurasi di environment**, bukan di kode (4.1). Kode yang sama dipakai di laptop, staging, dan produksi; yang beda cuma environment variable-nya.
- **Rahasia** (`SESSION_SECRET`, `DATABASE_URL`, API key) diisi di dashboard hosting/secret manager. Rahasia sesi harus **panjang dan acak**: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
- **Cek konfigurasi saat start**. Aplikasi yang langsung gagal dengan pesan jelas ("DATABASE_URL belum diisi") jauh lebih baik daripada error misterius jam 2 pagi.
- **Log ke stdout** (4.5). Platform yang mengumpulkan dan menyimpannya.
- **Stateless**: jangan simpan sesi/file di memori atau disk server kalau aplikasinya bisa jalan lebih dari satu instance. Taruh di database/object storage.

## 3. Health check
Endpoint ringan, misal `GET /api/kesehatan`, yang dipakai platform untuk tahu aplikasi sehat:
```json
{ "status": "ok", "versi": "1.4.2", "db": "ok" }
```
- Cek database dengan query sangat ringan (`SELECT 1`) **dengan batas waktu**. Health check yang ikut menggantung saat database lambat itu nggak berguna.
- Jangan tampilkan rahasia atau detail internal.
- Platform memakainya untuk restart otomatis, dan untuk *zero-downtime deploy* (versi baru baru menerima trafik setelah sehat).

## 4. Domain dan HTTPS
- Arahkan domain ke hosting lewat DNS (record `A`/`AAAA` ke IP server, atau `CNAME` ke alamat PaaS). Perubahan DNS bisa butuh waktu menyebar.
- **HTTPS wajib** (cookie `Secure` dari 4.6 hanya terkirim lewat HTTPS). PaaS biasanya otomatis. Di VPS, pakai reverse proxy (misal Caddy atau Nginx + Let's Encrypt) yang memperbarui sertifikat sendiri.

## 5. Database produksi
- Jalankan migrasi sebagai **langkah deploy** (`prisma migrate deploy`), bukan manual dari laptop.
- **Backup** otomatis harian + **uji restore** berkala. Backup yang belum pernah dicoba di-restore = belum tentu backup.
- Migrasi yang merusak (hapus kolom) dipecah jadi beberapa deploy: tambah kolom baru → pindahkan data → hapus yang lama setelah yakin. Supaya **rollback** kode masih aman.

## 6. Rollback
Deploy bisa gagal. Sebelum deploy, tahu jawabannya: "kalau rusak, gimana balik ke versi sebelumnya dalam 5 menit?" PaaS biasanya punya tombol *redeploy* versi lama. Di VPS: pakai tag image Docker per versi (`app:1.4.1`), bukan cuma `latest`.

## 7. Runbook
Tulis langkah deploy, rollback, backup/restore di satu dokumen (`DEPLOY.md`). Gunanya:
- deploy bisa diulang tanpa mengandalkan ingatan,
- orang lain (atau lu 6 bulan lagi) bisa melakukannya,
- di interview, ini bukti lu paham operasional, bukan cuma ngoding.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
