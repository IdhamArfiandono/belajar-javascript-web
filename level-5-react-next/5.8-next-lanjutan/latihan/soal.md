# Latihan 5.8

Lanjutkan proyek 5.7: **salin** folder `web` dari `5.7-next-app-router/latihan/` ke folder `latihan` modul ini (`5.8-next-lanjutan/latihan/web/`), lalu tambahkan bagian di bawah.
Fungsi di `web/lib/` dites langsung (tanpa Next.js). File di `web/app/` dicek strukturnya.

## Soal 1: `web/lib/kontak.ts` + `web/app/api/kontak/route.ts`
```ts
export interface PesanKontak { nama: string; email: string; pesan: string }
export function buatHandlerKontak(simpan: (data: PesanKontak) => Promise<void>): (request: Request) => Promise<Response>
```
Handler:
1. Body bukan JSON valid → `400` `{ "error": { "kode": "JSON_RUSAK", "pesan": "Body bukan JSON valid" } }`.
2. Validasi Zod: `nama` (trim, 2-100), `email` (trim, format email), `pesan` (trim, 10-2000), `website` opsional. Gagal → `400` `{ "error": { "kode": "VALIDASI_GAGAL", "pesan": "Data tidak valid", "detail": [{ "field", "pesan" }] } }`.
3. **Honeypot anti-spam**: field `website` disembunyikan di form (manusia nggak mengisinya). Kalau terisi → balas `200` `{ "ok": true }` **tanpa** menyimpan (bot nggak tahu dia ketahuan).
4. Sukses → panggil `simpan({ nama, email, pesan })` (data yang sudah di-trim, **tanpa** `website`), balas `201` `{ "ok": true }`.
5. `simpan` melempar error → `500` `{ "error": { "kode": "KESALAHAN_SERVER", "pesan": "Terjadi kesalahan di server" } }` (detail error asli jangan dikirim).
Pakai `Response.json(...)` standar. `route.ts` cukup: `export const POST = buatHandlerKontak(...)`.

## Soal 2: `web/lib/seo.ts`
```ts
export function metadataArtikel(a: Artikel, base: string)
// → { title: a.judul, description: a.ringkasan, alternates: { canonical: `${base}/artikel/${a.slug}` },
//     openGraph: { title: a.judul, description: a.ringkasan, url: <canonical>, type: 'article', publishedTime: a.terbitPada } }
export function jsonLdArtikel(a: Artikel, base: string)
// → { '@context': 'https://schema.org', '@type': 'Article', headline: a.judul, description: a.ringkasan,
//     datePublished: a.terbitPada, url: <canonical> }
export function amankanJsonLd(data: unknown): string
// JSON.stringify(data) dengan setiap '<' diganti '<' (6 karakter: backslash, u, 0, 0, 3, c)
export function buatSitemap(semua: Artikel[], base: string, sekarang: Date): { url: string; lastModified: string }[]
// halaman tetap dulu: base, `${base}/artikel` (lastModified = sekarang.toISOString()),
// lalu artikel yang TERLIHAT PUBLIK saja (pakai artikelTerbit dari 5.7), lastModified = terbitPada
export function buatRobots(base: string)
// → { rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }], sitemap: `${base}/sitemap.xml` }
```
`base` tanpa garis miring di akhir (kalau dikirim dengan `/` di akhir, buang dulu).

## Soal 3: `web/lib/upload.ts`
```ts
export const UKURAN_MAKS = 2 * 1024 * 1024;
export function validasiUpload(file: { nama: string; tipe: string; ukuran: number; awal: Uint8Array }):
  | { ok: true; namaAman: string }        // `${crypto.randomUUID()}.jpg|png|webp`
  | { ok: false; alasan: 'TIPE_DITOLAK' | 'TERLALU_BESAR' | 'ISI_TIDAK_COCOK' }
```
Urutan cek: tipe (`image/jpeg`, `image/png`, `image/webp`; selain itu `TIPE_DITOLAK`) → ukuran (> `UKURAN_MAKS` → `TERLALU_BESAR`) → **byte awal** `awal` harus cocok dengan tipe (tabel di materi; nggak cocok → `ISI_TIDAK_COCOK`). Nama dari user **diabaikan**; ekstensi dari tipe (`jpeg` → `.jpg`).

## Soal 4: pasang di halaman (dicek strukturnya)
| File | Syarat |
|---|---|
| `web/app/artikel/[slug]/page.tsx` | `export async function generateMetadata` yang memakai `metadataArtikel`; menyisipkan `<script type="application/ld+json">` berisi `amankanJsonLd(jsonLdArtikel(...))` |
| `web/app/sitemap.ts` | `export default` fungsi yang memakai `buatSitemap` |
| `web/app/robots.ts` | `export default` fungsi yang memakai `buatRobots` |
| `web/middleware.ts` **atau** `web/proxy.ts` | melindungi `/admin`: tanpa cookie sesi → redirect ke `/login` |
| `web/app/admin/artikel/actions.ts` | baris pertama `'use server'`; ada pengecekan sesi/peran, validasi `safeParse`, dan `revalidatePath` |

## Soal 5 (manual)
Jalankan `npm run dev`. Buka `/sitemap.xml` dan `/robots.txt`. Kirim form kontak (bikin halaman sederhana). Cek halaman artikel dengan Lighthouse (SEO) dan bagikan link-nya ke diri sendiri lewat aplikasi chat untuk melihat Open Graph (perlu URL publik, bisa setelah deploy di 5.9).

## Tes
```
node test_5_8.js
```
