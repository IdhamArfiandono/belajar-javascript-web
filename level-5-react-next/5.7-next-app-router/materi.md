# 5.7: Next.js App Router

**Outcome:** lu paham cara Next.js merender halaman di server, kapan memakai server component vs client component, cara membuat rute dinamis, dan cara mengatur kapan halaman diperbarui (caching/ISR). Ini fondasi P2 (Company Profile + CMS).

> ⚠️ **Next.js berubah cepat**, terutama soal *caching* dan beberapa nama/konvensi file. Materi ini fokus ke konsep yang stabil. Untuk detail API (opsi caching, bentuk `params`, nama file middleware/proxy), **ikuti dokumentasi resmi nextjs.org untuk versi yang lu install** (cek versi: `npm ls next`).

## 1. Kenapa Next.js untuk P2?
SPA Vite (P1) mengirim HTML kosong lalu JavaScript yang mengisi halaman. Untuk website publik itu kurang ideal:
- **SEO**: mesin pencari dan preview link (WhatsApp, LinkedIn) butuh isi halaman di HTML.
- **Kecepatan tampil pertama**: user melihat konten sebelum JavaScript selesai.
Next.js merender React **di server** (SSR) atau saat build (SSG), lalu mengirim HTML lengkap. Plus routing berbasis folder, optimasi gambar, dan metadata SEO.

Mulai proyek (di luar folder latihan, atau langsung di `latihan/web` untuk soal):
```bash
npx create-next-app@latest web      # pilih TypeScript, App Router, ESLint, Tailwind
cd web && npm run dev
```

## 2. Routing berbasis folder
```
app/
  layout.tsx              layout akar: <html>, <body>, header/footer bersama
  page.tsx                → /
  loading.tsx             tampilan sementara saat halaman di bawahnya memuat
  not-found.tsx           halaman 404
  artikel/
    page.tsx              → /artikel
    [slug]/
      page.tsx            → /artikel/promo-akhir-tahun   (rute dinamis)
```
- `page.tsx` = halaman, `layout.tsx` = pembungkus yang tetap ada saat pindah halaman di dalamnya.
- Folder `[slug]` = parameter. Di Next.js versi terbaru, `params` diberikan sebagai **Promise**:
  ```tsx
  export default async function HalamanArtikel({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    ...
  }
  ```
  (Di versi lama `params` berupa objek biasa. Cek dokumentasi versi lu.)
- `notFound()` dari `next/navigation` menampilkan `not-found.tsx` dengan status 404.

## 3. Server component vs client component
Di App Router, komponen **default-nya server component**:
| | Server component (default) | Client component (`'use client'`) |
|---|---|---|
| Jalan di | server (saat request / build) | server untuk HTML awal, lalu browser |
| Boleh `async` + ambil data langsung (DB, file, API rahasia) | ✅ | ❌ |
| `useState`, `useEffect`, `onClick`, `window` | ❌ | ✅ |
| Kodenya dikirim ke browser | tidak | ya |

Aturan praktis: **semuanya server component**, kecuali bagian kecil yang butuh interaksi (tombol bagikan, form, peta Leaflet). Tandai file itu dengan baris pertama `'use client';`.
- Server component boleh merender client component dan mengirim props, asalkan props-nya **bisa diserialisasi** (data biasa: string, angka, objek, array; bukan fungsi atau instance kelas).
- **Rahasia aman di server.** Kode akses database dan API key ditaruh di modul server. Tambahkan `import 'server-only';` di modul itu: kalau ada client component yang tanpa sengaja meng-import-nya, build langsung gagal. (Paket `server-only` perlu di-install: `npm install server-only`.)

## 4. Mengambil data
Server component bisa `async` dan langsung mengambil data:
```tsx
import { ambilSemuaArtikel } from '@/lib/data';      // modul server-only: Prisma, fetch ke CMS, dll
import { artikelTerbit } from '@/lib/artikel';       // fungsi murni: filter, urutkan

export default async function Beranda() {
  const semua = await ambilSemuaArtikel();
  const tampil = artikelTerbit(semua, new Date());
  return <ul>{tampil.map((a) => <li key={a.slug}>{a.judul}</li>)}</ul>;
}
```
Pisahkan **pengambilan data** (`lib/data.ts`) dari **aturan** (`lib/artikel.ts`: artikel mana yang boleh tampil). Aturan itu fungsi murni, gampang dites, dan dipakai di banyak halaman (beranda, daftar, detail, sitemap). Contoh aturan penting di P2: **draft dan artikel terjadwal nggak boleh terlihat publik.**

## 5. Statis, dinamis, dan revalidasi (ISR)
Halaman bisa:
- **Statis**: dibuat saat build, disajikan cepat dari cache. `generateStaticParams()` memberi tahu Next.js daftar `slug` yang dibuat saat build.
- **Dinamis**: dibuat ulang tiap request (misal halaman yang bergantung cookie user).
- **Statis yang diperbarui berkala/sesuai kebutuhan (ISR)**: misal `export const revalidate = 60;` di `page.tsx` = halaman boleh dibuat ulang paling sering tiap 60 detik. Atau, saat admin menerbitkan artikel, panggil `revalidatePath('/artikel')` supaya langsung ter-update tanpa deploy ulang (5.8).

Default caching Next.js **pernah berubah** antar versi mayor, dan versi baru punya mekanisme caching tambahan. Jangan menebak: cek bagian *Caching* dan *Revalidating* di dokumentasi versi lu, lalu verifikasi dengan `npm run build` (output build menandai rute statis vs dinamis).

## 6. `loading.tsx`, `error.tsx`, `not-found.tsx`
Empat state dari 2.4 punya tempat resmi: `loading.tsx` (memuat, ditampilkan otomatis lewat *streaming*), `error.tsx` (harus client component), `not-found.tsx`, dan halaman itu sendiri.

## 7. `Link` dan `Image`
- `<Link href="/artikel">` dari `next/link`: pindah halaman tanpa reload penuh, plus prefetch.
- `<Image>` dari `next/image`: ukuran gambar otomatis disesuaikan, *lazy loading*, mencegah layout bergeser. Wajib isi `alt` yang bermakna.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
