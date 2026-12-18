# Latihan 2.1

Bikin satu proyek Vite bernama **`proyek-latihan`** di dalam folder `latihan/` ini (bukan di tempat lain).

## Syarat
1. Dibuat dengan template **vanilla** (JavaScript).
2. `package.json` punya script `dev`, `build`, `preview`, **`lint`**, dan **`format`**.
3. `devDependencies` berisi `vite`, `eslint`, dan `prettier`.
4. `.gitignore` mengabaikan `node_modules` dan `dist`.
5. Ada file konfigurasi ESLint (`eslint.config.js`) dan Prettier (`.prettierrc`).
6. `index.html`: ganti `lang="en"` jadi `lang="id"`, dan ganti `<title>` jadi judul yang bermakna.
7. `src/main.js`: **hapus semua kode template** (counter, logo). Ganti dengan kode lu sendiri yang menulis sesuatu ke halaman lewat DOM, misalnya mengisi `<div id="app">` dengan teks.
8. `npm run lint` dan `npm run format` jalan tanpa error.

## Kerjain dengan alur Git
Lakukan semua di sebuah **branch** (misal `fitur/setup-tooling`), commit minimal 3 kali dengan pesan yang jelas, buka **Pull Request** di GitHub, baca diff-nya sendiri, lalu merge. (Bagian Git ini nggak dites otomatis. Tutor akan minta lu menempelkan hasil `git log --oneline`.)

## Tes
Pastikan `npm install` sudah dijalankan di folder `level-2-web-frontend`. Lalu dari folder `latihan`:
```
node test_2_1.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
