# 2.7: Mini Proyek: Dashboard Cabang (JavaScript murni)

**Outcome:** lu bikin satu aplikasi web kecil lengkap dari nol, tanpa framework dan **tanpa bantuan LLM buat nulis kodenya**, lulus semua tes otomatis, dan sudah online. Ini **gerbang JavaScript** sebelum TypeScript.

> Ini versi mungil dari dashboard Proyek 1 (SiMonCab): tabel cabang, status berwarna, ringkasan, cari, dan urut. Kalau lu bisa ini, pola dasbor-nya sudah lu pegang.

## Aturan main
- Tulis kodenya sendiri. Lu boleh tanya konsep ke tutor ("gimana cara kerja `localeCompare`?"), tapi jangan minta dibikinin fungsinya.
- Kerjain bertahap. Jalankan tes tiap selesai satu fitur, dan commit tiap fitur lewat branch + Pull Request (modul 2.1).
- Utamakan perilaku yang dites dulu. Desain visual belakangan, pakai ilmu dari 2.6 (responsif + aksesibel).

## Peta kerja (bukan jawaban)
1. **Setup:** di folder `latihan/`, `npm create vite@latest dashboard-cabang -- --template vanilla`. Bersihkan template, pasang ESLint dan Prettier seperti di 2.1.
2. **Data:** salin `data-contoh/cabang.json` ke `public/data/cabang.json`.
3. **HTML:** tulis kerangka persis sesuai "kontrak" di `soal.md` (id dan atribut harus sama).
4. **Pecah modul (2.5):** misal `src/logic/` untuk fungsi murni (rasio, status, format rupiah), `src/main.js` untuk merangkai.
5. **Ambil data + empat state (2.4).**
6. **Render tabel (2.2):** kosongkan `tbody` → loop → buat elemen → tempel. Pakai `textContent`.
7. **Ringkasan** (total omzet, jumlah cabang merah).
8. **Urut** (klik header), lalu **cari** (ketik di input), lalu pastikan keduanya jalan **bersamaan**.
9. **Rapikan:** ESLint, Prettier, responsif, aksesibilitas, Lighthouse.
10. **Deploy.**

## Tips desain
- Simpan **satu sumber kebenaran**: data mentah, kondisi urutan, dan isi kolom cari. Bikin **satu fungsi** `tampilkan()` yang menggambar ulang tabel dari kondisi itu. Jangan mengubah DOM dari banyak tempat.
- **Hitung status dari nilai asli, bulatkan hanya saat menampilkan.** Capaian 89,9999% itu `Kuning`, walau tampil sebagai `90%`. Tes sengaja menjebak bagian ini.
- Mulai dari data dan logika yang benar, baru dandanin.

## Deploy
Jalankan `npm run build`, hasilnya folder `dist/`. Pilih satu hosting statis (Netlify, Vercel, atau GitHub Pages; semuanya punya paket gratis, tapi langkahnya sering berubah, jadi ikuti dokumentasi terbaru masing-masing).
- **Netlify/Vercel:** hubungkan repo GitHub, perintah build `npm run build`, folder output `dist`.
- **GitHub Pages:** situs berada di sub-path (`/nama-repo/`), jadi atur `base: '/nama-repo/'` di `vite.config.js`. Karena itu kode ngambil data pakai path relatif `./data/cabang.json`.
Setelah online: buka di HP asli dan jalankan Lighthouse.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
