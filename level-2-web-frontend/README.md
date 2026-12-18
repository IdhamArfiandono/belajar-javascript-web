# Level 2: Web Frontend (JavaScript di browser, tanpa framework)

**Outcome:** lu bisa bikin halaman web interaktif yang ngambil data dari API, rapi, aksesibel, dan sudah online, **tanpa framework**. Setelah itu lu naik ke TypeScript dengan dasar JavaScript yang sudah kokoh.

> Kenapa tanpa framework dulu? React dan Next.js (Level 5) itu lapisan di atas DOM, event, dan fetch. Kalau fondasinya paham, framework jadi gampang dan error-nya nggak terasa misterius.

Prasyarat: Level 1 lulus, plus HTML/CSS dasar (struktur halaman, box model, flexbox, grid).

## Persiapan (sekali saja)
Di folder `level-2-web-frontend` (folder ini), jalankan:
```bash
npm install
```
Ini memasang alat bantu tes: jsdom ("browser palsu"), esbuild, dan TypeScript. Modul 2.1 menjelaskan apa yang baru saja lu lakukan.

## Cara tes bekerja
Sama seperti Level 1: jalankan `node test_2_x.js` dari folder `latihan/` tiap modul. Bedanya, kode lu dijalankan di **browser palsu (jsdom)**, jadi tes nggak butuh browser asli.
**Tapi lu tetap wajib melihat hasilnya di browser asli.** Tiap modul menyediakan file `halaman_x.html` yang bisa lu buka langsung (dan modul 2.4 punya server mini buat simulasi API).

## Modul
- **2.1 Tooling & Git workflow**: npm, `package.json`, Vite, ESLint, Prettier, branch + Pull Request.
- **2.2 DOM**: seleksi elemen, ubah teks/class/atribut, bikin elemen, dan kenapa `innerHTML` itu berbahaya.
- **2.3 Event & Form**: `addEventListener`, event delegation, validasi form, `localStorage`.
- **2.4 HTTP & fetch**: request/response, status code, `fetch`, state loading/error/kosong, CORS.
- **2.5 ES Modules**: `import`/`export`, memecah kode, struktur proyek.
- **2.6 CSS & Aksesibilitas**: custom properties, responsif mobile-first, HTML semantik, label, fokus keyboard.
- **2.7 Mini Proyek**: Dashboard Cabang (JavaScript murni) + deploy. **Ini gerbang JavaScript.**
- **2.8 TypeScript dasar**: tipe, union, generics ringan, lalu memigrasi dashboard 2.7 ke TypeScript.

## ✅ Syarat siap TypeScript (cek sebelum mulai 2.8)
TypeScript itu JavaScript plus lapisan tipe. Kalau JS belum kokoh, pesan error TS terasa seperti bahasa asing. Mulai 2.8 hanya kalau semua ini benar:
- [ ] Lu lancar pakai `map`/`filter`/`reduce` dan destructuring tanpa buka contekan.
- [ ] Lu paham Promise, `async`/`await`, dan `try/catch`.
- [ ] Lu bisa baca error dan stack trace sendiri sebelum nanya.
- [ ] Lu nyaman dengan `import`/`export` dan memecah kode ke beberapa file.
- [ ] Mini proyek 2.7 lulus semua tes **dan** sudah online.

Kalau ada yang belum, ulang modul terkait dulu. Itu bukan mundur, itu bikin 2.8 jauh lebih ringan.

## 🏆 Gerbang Lulus Level 2
1. Mini proyek 2.7 lulus semua tes **tanpa bantuan LLM buat nulis kodenya**, dan sudah online (URL publik).
2. Migrasi TypeScript di 2.8 lulus semua tes (`tsc --strict`, tanpa `any`).
3. Checkpoint tiap modul lolos.
