# 7.3: Performa & Observability

**Outcome:** lu bisa mengukur kecepatan halaman (Core Web Vitals, Lighthouse), membaca latensi API dengan benar (p95, bukan rata-rata), dan memakai log serta error tracking untuk menemukan masalah di produksi sebelum user mengeluh.

## 1. Ukur dulu, baru optimasi
Optimasi tanpa angka = menebak. Siklusnya: **ukur → temukan bagian terlambat → perbaiki satu hal → ukur lagi**.

## 2. Core Web Vitals (frontend)
Tiga metrik yang dipakai Google untuk menilai pengalaman halaman:
| Metrik | Mengukur | Baik | Perlu perbaikan | Buruk |
|---|---|---|---|---|
| **LCP** (*Largest Contentful Paint*) | kapan konten utama terlihat | ≤ 2,5 s | ≤ 4 s | > 4 s |
| **INP** (*Interaction to Next Paint*) | seberapa cepat halaman merespons klik/ketik | ≤ 200 ms | ≤ 500 ms | > 500 ms |
| **CLS** (*Cumulative Layout Shift*) | seberapa banyak tampilan "loncat" | ≤ 0,1 | ≤ 0,25 | > 0,25 |
(Ambang ini dari web.dev; cek di sana kalau ada perubahan.)

Perbaikan umum:
- **LCP**: gambar hero dioptimasi (`next/image`, ukuran pas, format modern), data penting di-render di server, hindari font/skrip berat yang menghalangi.
- **INP**: kurangi JavaScript di client (server component!), pecah pekerjaan berat, hindari render ulang besar tiap ketikan (debounce, 5.2).
- **CLS**: beri ukuran (`width`/`height`) untuk gambar dan embed, jangan sisipkan banner di atas konten setelah halaman tampil.

Alat: **Lighthouse** (DevTools, data "lab" dari satu percobaan) dan data lapangan dari user sungguhan (misal laporan Core Web Vitals di Search Console untuk situs yang sudah ramai). Selalu uji mode **mobile** dengan throttling: kebanyakan user lu pakai HP.

## 3. Latensi API: kenapa rata-rata menipu
100 request: 95 selesai 50 ms, 5 selesai 3000 ms. Rata-rata ≈ 197 ms, kelihatan "oke". Padahal 1 dari 20 user menunggu 3 detik.
Pakai **persentil**:
- **p50** (median): pengalaman user "biasa".
- **p95 / p99**: pengalaman user yang paling sial. Inilah yang sering dikeluhkan.
Cara hitung sederhana (*nearest-rank*): urutkan, lalu ambil elemen ke-`ceil(p/100 × n)` (hitung mulai 1).

## 4. Log yang bisa dibaca mesin
Di 4.5 lu menulis log JSON per request (`metode`, `path`, `status`, `durasiMs`, `id`). Dari log itu lu bisa menjawab:
- berapa persen request error `5xx` hari ini?
- endpoint mana yang p95-nya paling lambat?
- request id sekian kenapa gagal?
Platform hosting biasanya menyediakan pencarian log. Untuk proyek portofolio, kemampuan **menjawab pertanyaan dari log** sudah nilai plus besar di interview.

**Normalisasi path** sebelum dikelompokkan: `/api/cabang/12` dan `/api/cabang/57` itu endpoint yang sama → `/api/cabang/:id`. Kalau nggak, statistik lu terpecah jadi ribuan baris.

## 5. Error tracking
Layanan error tracking (misal Sentry; cek dokumentasi dan paket gratisnya) mengumpulkan error dari server **dan** browser: pesan, stack trace, browser user, request id. Error yang sama dikelompokkan, dan lu dapat notifikasi saat ada error baru.
Tetap ingat 4.5: **jangan kirim data sensitif** (password, token, data pribadi lengkap) ke layanan pihak ketiga.

## 6. Penyebab lambat yang paling sering di proyek seperti P1
1. **N+1 query** (4.4). Cek log query/jumlah query per request.
2. **Index hilang** (4.3). `EXPLAIN ANALYZE` query dashboard.
3. Mengambil terlalu banyak data (tanpa pagination, kolom yang nggak perlu).
4. Gambar besar yang belum dioptimasi.
5. JavaScript client yang terlalu besar.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
