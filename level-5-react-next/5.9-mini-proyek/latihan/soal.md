# Syarat Mini Proyek 5.9

Kerjakan di **`latihan/proyek/`** (proyek Next.js, sebaiknya repo Git sendiri dan di-push ke GitHub).

## Yang dicek `test_5_9.js`
1. **Struktur Next.js**
   - `package.json` dengan dependensi `next`, `react`, `zod`, dan `prisma`/`@prisma/client` (atau library database lain, catat alasannya di README).
   - `app/layout.tsx` (`<html lang="id">`), `app/page.tsx`, `app/not-found.tsx`, minimal satu `loading.tsx`.
   - Satu halaman detail dinamis `app/**/[slug]/page.tsx` dengan `generateMetadata` dan `notFound()`.
   - `app/sitemap.ts`, `app/robots.ts`.
   - Halaman login di `app/login/page.tsx` dan area admin di `app/admin/` (minimal satu `page.tsx`).
   - `middleware.ts` atau `proxy.ts` yang menyebut `/admin`.
   - Minimal satu file `'use server'` (Server Action) yang memakai `safeParse` dan `revalidatePath`.
2. **Batas server/client** sama seperti 5.7: file `'use client'` nggak boleh import modul `data`/`server-only`/`prisma`; file tanpa `'use client'` nggak boleh pakai `useState`/`useEffect`/`onClick`. Tanpa `any`.
3. **Database**: `prisma/schema.prisma` dengan `provider = "postgresql"`, minimal satu model yang punya field `slug String @unique`. `.env.example` berisi `DATABASE_URL=`. `.gitignore` berisi `.env` dan `node_modules`.
4. **Tes lu sendiri**: folder `tes/` berisi `*.test.ts` memakai `node:test` + `node:assert`, total **minimal 8** tes, dan semuanya lulus. Yang dites: fungsi murni di `lib/` (aturan konten terlihat publik, slug, sitemap, validasi form, dll). Jalankan sendiri:
   ```
   node ../../_alat/jalankan-tes.js proyek
   ```
   (Skrip itu membundel tes lu dengan esbuild, jadi import tanpa akhiran dan alias `@/` tetap jalan.)
5. **README.md** dengan judul bagian (`##`) yang memuat: **Demo**, **Fitur**, **Cara menjalankan**, **Keputusan desain**, **Lighthouse**.
   - Bagian Demo berisi URL publik `https://...`.
   - Bagian Lighthouse berisi baris `SEO: <angka>` dan `Accessibility: <angka>` (keduanya ≥ 90).

## Yang dicek tutor (manual)
- URL online bisa dibuka, halaman detail ter-render di server (View Page Source berisi kontennya).
- Login admin, tambah konten, lalu konten muncul di halaman publik **tanpa deploy ulang**.
- Draft → 404 di publik, dan nggak ada di sitemap.
- Screenshot Lighthouse di README cocok dengan angka yang ditulis.
- Checkpoint 5.9 lolos.

## Tes
```
node test_5_9.js
```
