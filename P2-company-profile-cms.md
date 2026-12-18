# P2: Website Resmi Perusahaan + CMS

> Prasyarat: Level 5 (React & Next.js), dan Level 4 untuk database/auth. Perkiraan 4-5 minggu.

## Latar belakang
Perusahaan butuh website resmi yang enak dilihat, cepat, ramah SEO, **dan** bisa diurus orang non-teknis lewat panel admin: nulis artikel, ganti gambar, nambah layanan, tanpa minta developer deploy ulang.
Kalau bisa, pakai perusahaan **nyata** (UMKM teman, komunitas, kampus). Kalau nggak ada, bikin perusahaan fiktif dengan konten yang meyakinkan. **Jangan lorem ipsum.** Konten nyata ikut menguji desain lu.

## Situs publik
- **Beranda:** hero, layanan unggulan, angka/statistik, testimoni, berita terbaru, ajakan bertindak (CTA).
- **Tentang kami:** profil, visi-misi, tim.
- **Layanan/Produk:** daftar dan halaman detail.
- **Berita/Artikel:** daftar, detail, kategori, pencarian, pagination.
- **Galeri**, **Karier** (daftar lowongan), **Kontak** (form + peta + info), halaman kebijakan privasi.
- **SEO:** judul dan meta dinamis per halaman, Open Graph, `sitemap.xml`, `robots.txt`, data terstruktur (JSON-LD untuk organisasi dan artikel), URL slug bersih.
- **Kualitas:** responsif, gambar dioptimasi, aksesibel, cepat. Nilai tambah: dua bahasa (ID/EN).

## CMS (panel admin)
- Login dengan dua peran: `ADMIN` (semua, termasuk user dan pengaturan) dan `EDITOR` (konten saja).
- Kelola: halaman, layanan, **artikel** (editor teks kaya, slug otomatis, kategori/tag, gambar sampul, field SEO, status **draft / terjadwal / terbit**), tim, galeri, lowongan, testimoni, menu navigasi.
- **Media library:** upload gambar, alt text, validasi tipe dan ukuran file.
- **Pengaturan situs:** logo, kontak, sosial media, footer, banner pengumuman.
- **Inbox pesan kontak:** tandai dibaca; notifikasi email ke admin.
- **Pratinjau draft** sebelum terbit. Nilai tambah: riwayat revisi.
- **Publish → situs publik langsung ter-update** (revalidate/ISR) tanpa deploy ulang.

## Stack yang disarankan
- **Next.js (App Router) + TypeScript**, PostgreSQL + Prisma, Tailwind + komponen UI, Zod, Server Actions / Route Handlers.
- **Autentikasi:** Auth.js atau Better Auth. Cek mana yang direkomendasikan di dokumentasi Next.js saat lu ngerjain, soalnya ekosistem ini berubah.
- **Editor teks kaya:** Tiptap (atau sejenis). **Sanitasi HTML** hasilnya.
- **File:** disk lokal saat development; object storage S3-compatible atau layanan gambar (misal Cloudinary) saat produksi.
- **Email:** Resend atau Nodemailer.
- **Deploy:** Vercel + Postgres managed, atau VPS + Docker.
Catatan: di hosting serverless, file yang diupload ke disk lokal akan **hilang**. Makanya produksi butuh object storage.

## Sketsa model data
```
users(id, name, email UNIQUE, password_hash, role)
pages(id, slug UNIQUE, title, content, seo_title, seo_description, status, published_at)
posts(id, slug UNIQUE, title, excerpt, body, cover_media_id, category_id, author_id, status, published_at)
categories(id, slug UNIQUE, name)    tags(id, name)    post_tags(post_id, tag_id)
services(id, slug UNIQUE, title, summary, body, icon_media_id, sort_order, is_published)
team_members(id, name, position, photo_media_id, sort_order)
media(id, url, alt, mime, size, created_by)
messages(id, name, email, subject, body, created_at, read_at)
job_openings(id, title, description, location, is_open)
menu_items(id, label, href, parent_id, sort_order)
site_settings(key, value)
```

## Rencana sprint
| Sprint | Isi | Selesai kalau |
|---|---|---|
| 0 (±3 hari) | Konten nyata, sitemap halaman, wireframe, ERD | Daftar halaman + konten awal siap |
| 1 | Layout publik, auth, role, kerangka admin | Admin dan editor bisa login, menu admin sesuai peran |
| 2 | CMS artikel + kategori + media library | Editor bisa bikin draft, upload gambar, dan terbitkan artikel |
| 3 | Halaman publik dinamis (SSR/ISR) + SEO | Artikel terbit muncul di publik tanpa deploy ulang; draft **tidak** terlihat |
| 4 | Layanan, tim, galeri, karier, pengaturan situs, menu | Semua bagian situs bisa diubah dari admin |
| 5 | Form kontak + email + hardening keamanan + polish | Pesan masuk ke inbox + email; upload berbahaya ditolak |
| 6 | Deploy, uji ke orang non-teknis, dokumentasi | Semua poin "Gerbang" terpenuhi |

## 🏆 Gerbang lulus P2
- Live di URL publik (domain atau subdomain).
- Lighthouse: **SEO dan Accessibility ≥ 90**, Performance ≥ 80 di mobile (kalau kurang, tulis penyebab dan rencana perbaikannya di README).
- **Uji non-teknis:** satu orang non-developer berhasil menerbitkan artikel dan mengganti satu gambar **tanpa bantuan lu**. Catat hasilnya di README.
- Tes otomatis untuk: hak akses admin vs editor, dan alur publish (draft tidak bocor ke publik).
- Sitemap otomatis, metadata benar per halaman, upload menolak tipe/ukuran yang nggak diizinkan.
- README sesuai standar (arsitektur, ERD, keputusan desain).
- Lu bisa jelasin kenapa lu bikin CMS sendiri dan **kapan sebaiknya nggak**. Tulis satu bagian di README yang membandingkan dengan WordPress/Strapi/Payload.

## Jebakan umum
- **XSS lewat konten teks kaya.** Selalu sanitasi HTML dari editor sebelum ditampilkan.
- **Draft bocor** lewat URL langsung, sitemap, atau halaman pencarian.
- Upload file tanpa validasi tipe dan ukuran.
- Slug duplikat atau berubah saat judul diedit (link lama jadi 404).
- Lupa revalidasi cache setelah publish, jadi halaman publik "nyangkut" konten lama.
- Meta description kosong, gambar tanpa alt text.
