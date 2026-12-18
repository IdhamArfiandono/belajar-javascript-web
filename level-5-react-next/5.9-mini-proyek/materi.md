# 5.9: Mini Proyek Next.js + Database (Gerbang Level 5)

**Outcome:** satu website Next.js yang **online**, dengan halaman publik yang ter-render di server, database, panel admin kecil dengan login, form + validasi, dan SEO yang rapi. Ini "latihan kecil" P2 dan bisa langsung lu pamerkan.

> **Aturan AI:** sama seperti Level 4. Boilerplate, konfigurasi, dan styling boleh dibantu AI (dengan spec + tes + paham tiap baris). **Aturan konten** (apa yang terlihat publik), **hak akses admin**, dan **validasi** lu tulis sendiri.

## Pilih satu tema
1. **Blog perusahaan**: artikel dengan kategori, status draft/terbit, jadwal terbit.
2. **Katalog produk UMKM**: produk dengan kategori, harga, foto, status tampil/sembunyi, tombol "Pesan via WhatsApp".
Pakai konten **nyata** (UMKM teman, komunitas, kampus) kalau bisa. Jangan lorem ipsum.

## Fitur wajib
**Publik**
- Beranda, halaman daftar (dengan **pagination** atau filter kategori), halaman detail `/<sesuatu>/[slug]`.
- Hanya konten yang **terbit/tampil** yang bisa dilihat publik. Draft → 404.
- Metadata per halaman (title, description, canonical, Open Graph), `sitemap.xml`, `robots.txt`, JSON-LD (5.8).
- Halaman 404, loading state.
- Form kontak (atau form pemesanan) dengan validasi Zod di server dan pesan error yang aksesibel.

**Admin**
- Login (library autentikasi yang direkomendasikan dokumentasi Next.js, atau sesi buatan sendiri dari 4.6). Halaman `/admin` terlindungi.
- Tambah/ubah konten (minimal: judul, slug otomatis, isi/deskripsi, status). Setelah simpan, halaman publik ter-update **tanpa deploy ulang** (`revalidatePath`).
- Setiap Server Action / Route Handler admin mengecek sesi di dalam fungsinya.

**Data**
- PostgreSQL + Prisma (4.4). `slug` unik. Seed data realistis.

## Arsitektur yang disarankan
```
proyek/
  app/                 rute (server component secara default)
  components/          komponen UI ('use client' hanya yang perlu interaksi)
  lib/
    konten.ts          aturan murni: apa yang terlihat publik, slug, urutan   ← dites
    seo.ts             metadata, sitemap, robots, JSON-LD                      ← dites
    validasi.ts        skema Zod form                                          ← dites
    data.ts            akses database (import 'server-only')
  prisma/schema.prisma
  tes/*.test.ts        tes lu (node:test)
```
Logika di `lib/` sebagai fungsi murni → bisa dites tanpa menjalankan Next.js. Ini yang membedakan proyek portofolio yang "jalan" dengan yang bisa **dijelaskan dan dibuktikan**.

## Deploy
Pilih salah satu:
- **Vercel** + PostgreSQL managed (banyak penyedia punya paket gratis/murah; cek syaratnya).
- **VPS + Docker** (4.10) kalau lu mau latihan infrastruktur.
Ingat: environment variable di dashboard hosting, jangan di repo. Jalankan migrasi produksi (`prisma migrate deploy`). Di serverless, upload ke disk lokal hilang: kalau ada upload foto, pakai object storage.

## Ukur kualitasnya
Jalankan **Lighthouse** (Chrome DevTools) di halaman beranda dan detail versi online, mode mobile. Target **SEO ≥ 90** dan **Accessibility ≥ 90**. Catat skornya di README beserta screenshot.

## Detail syarat
Lihat `latihan/soal.md` dan `checkpoint.md`.
