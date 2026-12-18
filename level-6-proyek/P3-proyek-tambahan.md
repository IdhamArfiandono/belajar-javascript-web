# P3: Proyek Tambahan (pilih)

Standar "siap dipamerkan" sama seperti P1 dan P2 (live, seed, tes, README), tapi skalanya lebih kecil.
**Saran urutan:** kerjain **P3-D** dulu sebagai etalase, lalu pilih **satu** dari A, B, atau C sesuai arah karier lu. Jangan ngerjain semuanya.

## P3-D: Website portofolio pribadi (disarankan, ±1 minggu)
- **Isi:** profil singkat, daftar proyek (P1, P2, dll) dengan screenshot, link live + repo, ringkasan keputusan desain tiap proyek, kontak, CV bisa diunduh. Opsional: blog teknis pendek pakai MDX.
- **Stack:** Next.js (atau Astro), deploy statis.
- **Kenapa:** recruiter sering buka ini duluan. Satu link yang merangkum semuanya.
- **Selesai kalau:** online, cepat, Lighthouse ≥ 90 di semua kategori, dan setiap proyek punya halaman "kasus" (masalah, solusi, stack, tantangan).

## P3-A: Sistem pengadaan (PR → persetujuan → PO), ±3 minggu
- **Isi:** karyawan bikin *Purchase Request*; atasan menyetujui bertingkat (misal berdasar nominal); bagian pengadaan bikin *Purchase Order* ke vendor; pencatatan penerimaan barang; PO bisa diunduh sebagai PDF; audit trail.
- **Yang dibuktikan:** logika bisnis dan **alur status** (state machine), otorisasi bertingkat, dokumen PDF, konsistensi data.
- **Fitur inti:** master vendor dan barang; aturan persetujuan (misal < Rp 5 juta: 1 level, ≥ Rp 5 juta: 2 level); status yang nggak bisa mundur seenaknya; riwayat persetujuan.
- **Stack:** sama seperti P1 (React + Express + Postgres) atau Next.js full-stack.
- **Tes wajib:** transisi status yang valid dan yang ditolak, aturan persetujuan per nominal.

## P3-B: Helpdesk / ticketing, ±2-3 minggu
- **Isi:** user bikin tiket, tiket punya prioritas dan penanggung jawab, status (baru, diproses, menunggu, selesai), komentar, riwayat, **SLA timer** (batas waktu respons/penyelesaian), notifikasi email.
- **Yang dibuktikan:** workflow, perhitungan waktu (jam kerja!), notifikasi, dashboard SLA.
- **Nyambung ke P1:** cabang bisa lapor insiden lewat tiket.
- **Tes wajib:** perhitungan SLA, hak akses (user hanya lihat tiketnya sendiri).

## P3-C: Booking / reservasi + pembayaran sandbox, ±3 minggu
- **Isi:** pilih layanan dan slot waktu, booking, bayar lewat **payment gateway mode sandbox** (misal Midtrans atau Xendit; cek dokumentasi terbaru mereka), status pesanan berubah lewat **webhook**.
- **Yang dibuktikan:** integrasi pihak ketiga, **anti double-booking** (transaksi database / constraint), webhook yang aman dan idempotent.
- **Tes wajib:** dua booking di slot yang sama (yang kedua harus gagal), webhook dikirim dua kali (hasilnya tetap satu).
- **Catatan:** jangan pernah pakai kunci produksi di repo. Sandbox saja.

## Cara memilih
| Kalau lu mengincar | Pilih |
|---|---|
| Perusahaan yang butuh sistem internal (ERP, procurement, back-office) | P3-A |
| Tim support / IT / operasional | P3-B |
| Startup, e-commerce, layanan ke konsumen | P3-C |
