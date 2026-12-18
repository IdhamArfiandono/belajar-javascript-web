# Level 5: React & Next.js

**Outcome:** lu bisa bikin UI modern dengan React yang terhubung ke API, dan website Next.js yang cepat, ramah SEO, dan bisa dikelola. Setelah level ini lu siap mengerjakan P1 (frontend SPA) dan P2 (Next.js + CMS).

> React itu lapisan di atas DOM, event, dan fetch yang lu pelajari di Level 2. Kalau ada yang terasa "ajaib", tanya: *ini di Level 2 versinya apa?* Hampir selalu ada jawabannya.

Prasyarat: Level 4 lulus.

## Persiapan
1. Node.js 22.18 ke atas.
2. Di folder `level-5-react-next` (folder ini): `npm install`. Ini memasang React, esbuild, Zod, dan TypeScript **untuk tes latihan**.
3. Untuk mencoba di browser, buat proyek terpisah (dijelaskan di 5.1 untuk Vite, 5.7 untuk Next.js).

## Cara tes bekerja
`node test_5_x.js` dari folder `latihan/` tiap modul, seperti biasa. Tes **membundel** file `.tsx` lu dengan esbuild, lalu me-*render* komponen jadi HTML tanpa browser (`renderToStaticMarkup`). Artinya tes mengecek **apa yang ditampilkan** untuk props/data tertentu, dan logika yang lu pisahkan ke fungsi murni.
Interaksi (klik, ketik) **nggak** dites otomatis di level ini. Lu wajib mencobanya sendiri di browser, dan tutor akan menanyakannya di checkpoint.

Beda kecil dengan Level 4: di sini kode dijalankan lewat *bundler* (esbuild, Vite, Next.js), jadi import file lokal biasanya **tanpa** akhiran: `import { persen } from './logika';`.

Pola yang dilatih di sini: **logika di fungsi murni, komponen tipis**. Pola ini bikin kode gampang dites dan gampang dijelaskan di interview.

## Catatan versi (penting)
Ekosistem React dan Next.js berubah cepat: nama file konvensi, default caching, cara membaca `params`, library autentikasi. Materi menjelaskan konsep yang stabil, tapi **perintah setup dan detail API cek di dokumentasi resmi** (react.dev, nextjs.org, tanstack.com) untuk versi yang lu install. Kalau materi dan dokumentasi beda, dokumentasi yang benar.

## Modul
- **5.1 React dasar**: komponen, JSX, props, state, event, list + key.
- **5.2 Hooks & efek**: `useState`, `useEffect` + cleanup, custom hook, kapan **nggak** perlu `useEffect`.
- **5.3 Form & validasi**: React Hook Form + Zod, form yang aksesibel.
- **5.4 Data fetching & cache**: TanStack Query (query key, loading/error, invalidate).
- **5.5 Routing, layout, state global**: rute, rute terproteksi, store global kecil.
- **5.6 UI & visualisasi**: Tailwind, tabel sortir, data untuk chart (Recharts) dan peta (Leaflet).
- **5.7 Next.js App Router**: server vs client component, layout, data fetching, caching/ISR.
- **5.8 Next.js lanjutan**: Route Handlers, Server Actions, auth, middleware/proxy, upload, metadata & SEO.
- **5.9 Mini proyek**: blog atau katalog dengan Next.js + database. **Gerbang Level 5.**

## 🏆 Gerbang Lulus Level 5
Mini proyek 5.9:
1. `node test_5_9.js` hijau.
2. Online (URL publik), halaman publik ter-render di server (SSR/ISR), form + validasi, login, metadata + sitemap.
3. Skor Lighthouse **SEO dan Accessibility ≥ 90** (screenshot di README).
4. Checkpoint tiap modul lolos.
