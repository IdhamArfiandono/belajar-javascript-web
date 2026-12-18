# Latihan 5.7

Buat proyek Next.js di **`latihan/web/`** (`npx create-next-app@latest web`, pilih TypeScript + App Router). Tema: bagian **Berita** website perusahaan (bahan P2).
Tes **nggak** menjalankan Next.js. Tes mengecek struktur file, aturan server/client component, dan menjalankan fungsi murni di `lib/artikel.ts`. Menjalankan `npm run dev` dan `npm run build` adalah tugas lu (Soal 4).

## Soal 1: `web/lib/artikel.ts` (fungsi murni, tanpa import Next.js)
```ts
export interface Artikel {
  slug: string; judul: string; ringkasan: string; isi: string; kategori: string;
  status: 'DRAFT' | 'TERBIT';
  terbitPada: string | null;          // ISO, misal '2026-11-05T02:00:00.000Z'
}
export function artikelTerbit(semua: Artikel[], sekarang: Date): Artikel[]
// hanya status TERBIT dengan terbitPada ≠ null dan ≤ sekarang (yang terjadwal di masa depan belum tampil),
// urut terbitPada terbaru dulu
export function cariArtikel(slug: string, semua: Artikel[], sekarang: Date): Artikel | null
// artikel dengan slug itu HANYA kalau terlihat publik (aturan di atas); selain itu null
export function buatSlug(judul: string): string
// huruf kecil, aksen dihapus (é → e), selain huruf/angka jadi '-', tanpa '-' dobel/di ujung
// 'Promo Akhir Tahun 2026!' → 'promo-akhir-tahun-2026', 'Café & Kopi' → 'cafe-kopi'
```
Petunjuk aksen: `judul.normalize('NFD').replace(/[̀-ͯ]/g, '')`.

## Soal 2: data di server
- `web/lib/data.ts`: baris pertama `import 'server-only';` (install paketnya). Export `async function ambilSemuaArtikel(): Promise<Artikel[]>` yang mengembalikan minimal 4 artikel contoh (array dulu; di 5.9 diganti database), termasuk **1 draft** dan **1 terjadwal di masa depan**.

## Soal 3: halaman
| File | Syarat |
|---|---|
| `web/app/layout.tsx` | `<html lang="id">`, `export const metadata` (minimal `title`) |
| `web/app/page.tsx` | server component (tanpa `'use client'`), menampilkan 3 artikel terbaru pakai `artikelTerbit`, dengan `<Link>` ke detailnya |
| `web/app/artikel/[slug]/page.tsx` | server component, `export async function generateStaticParams()`, pakai `cariArtikel`, panggil `notFound()` kalau `null` |
| `web/app/not-found.tsx` | halaman 404 |
| `loading.tsx` | minimal satu, di `app/` atau `app/artikel/[slug]/` |
| ISR | salah satu file di `app/` punya `export const revalidate = <angka>` |
| `web/components/TombolBagikan.tsx` | client component (`'use client'` di baris pertama) yang menyalin URL artikel ke clipboard (`navigator.clipboard.writeText`) dan menampilkan "Tersalin!" (pakai `useState`). Dipakai di halaman detail |

**Aturan yang dicek di semua file `.tsx`/`.ts` di `web/app`, `web/components`, `web/lib`:**
- File dengan `'use client'` **nggak boleh** meng-import `lib/data` atau `server-only`.
- File **tanpa** `'use client'` **nggak boleh** memakai `useState`, `useEffect`, atau `onClick`.

## Soal 4 (manual)
1. `npm run dev`, buka beranda dan detail artikel. Coba slug draft dan slug ngawur → 404.
2. `npm run build`. Baca output: rute mana yang statis, mana yang dinamis? Screenshot ke tutor.
3. Klik kanan → View Page Source di halaman detail: isi artikel ada di HTML? Bandingkan dengan proyek Vite lu.

## Tes
Dari folder `latihan` (sudah `npm install` di `level-5-react-next`):
```
node test_5_7.js
```
