# 2.1: Tooling & Git Workflow

**Outcome:** lu bisa bikin proyek web modern dengan Vite, memakai npm, merapikan kode otomatis dengan ESLint dan Prettier, dan bekerja pakai alur Git ala tim (branch → commit → Pull Request).

## 1. npm dan `package.json`
**npm** adalah pengelola paket JavaScript. `package.json` adalah "KTP proyek" lu: nama proyek, script yang bisa dijalankan, dan daftar paket yang dibutuhkan.
- `dependencies`: paket yang dibutuhkan aplikasi saat jalan.
- `devDependencies`: paket yang cuma dibutuhkan saat ngembangin (Vite, ESLint, Prettier, TypeScript, alat tes).

```bash
npm install            # pasang semua paket di package.json → folder node_modules/
npm install -D nama    # tambah paket ke devDependencies
npm run dev            # jalankan script bernama "dev" dari package.json
```
- `node_modules/` isinya ribuan file hasil unduhan. **Jangan di-commit.** Siapa pun bisa membuatnya ulang dengan `npm install`.
- `package-lock.json` mengunci versi persis yang terpasang. **Ini di-commit**, biar semua orang dapat versi yang sama.

## 2. Vite: server dev + build
Vite memberi lu server pengembangan yang cepat (halaman otomatis refresh saat file disimpan) dan perintah `build` buat menghasilkan file siap online.
```bash
npm create vite@latest proyek-latihan -- --template vanilla
cd proyek-latihan
npm install
npm run dev
```
Pilih template **vanilla** (JavaScript biasa). Pertanyaan tambahan bisa beda antar versi; pilih opsi default dan jangan pilih TypeScript dulu. Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`).

Struktur penting:
- `index.html`: pintu masuk. Ada `<script type="module" src="/src/main.js">`.
- `src/`: kode lu.
- `public/`: file statis yang disajikan apa adanya (misal `public/data/cabang.json` bisa diakses di `/data/cabang.json`).
- `npm run build` menghasilkan folder `dist/` (inilah yang di-upload ke hosting). `npm run preview` buat mencobanya.

Template bawaan Vite berisi contoh (counter, logo). **Hapus semuanya** dan ganti dengan kode lu sendiri.
Catatan versi: Vite butuh Node 20.19+ atau 22.12+. Kalau ada error aneh, cek dokumentasi di vite.dev.

## 3. ESLint dan Prettier: dua alat, dua tugas
- **ESLint** mencari **bug dan kebiasaan buruk** (variabel nggak terpakai, variabel belum didefinisikan, dll).
- **Prettier** merapikan **format** (spasi, kutip, titik koma) secara otomatis, jadi nggak ada debat gaya.

```bash
npm install -D eslint @eslint/js globals prettier
```
Bikin `eslint.config.js`:
```js
import js from '@eslint/js';
import globals from 'globals';

export default [
  { ignores: ['dist'] },
  js.configs.recommended,
  { languageOptions: { globals: globals.browser } },
];
```
Bikin `.prettierrc`:
```json
{ "singleQuote": true }
```
Tambahkan script di `package.json` (bagian `scripts`):
```json
"lint": "eslint .",
"format": "prettier --write ."
```
Pakai: `npm run lint` dan `npm run format`. Di VS Code, pasang ekstensi ESLint dan Prettier biar jalan otomatis saat menyimpan.
Catatan versi: konfigurasi ESLint berubah dari waktu ke waktu. Kalau contoh di atas error, cek eslint.org.

## 4. Git workflow ala tim
Walau proyek ini cuma lu sendiri, biasakan alur tim. Ini juga yang ditanyain interviewer.
```bash
git switch -c fitur/setup-tooling      # bikin branch baru untuk satu pekerjaan
git add .
git commit -m "chore: setup vite, eslint, prettier"
git push -u origin fitur/setup-tooling
# di GitHub: buka Pull Request → baca diff-nya seperti reviewer → Merge
git switch main
git pull                                # ambil hasil merge
```
Aturan emas:
- **Satu branch = satu pekerjaan.** Satu commit = satu perubahan logis.
- Pesan commit jelas, pakai awalan: `feat:` (fitur), `fix:` (perbaikan bug), `docs:`, `refactor:`, `test:`, `chore:` (urusan perkakas). Bagus: `fix: tolak jumlah negatif`. Jelek: `update` atau `asdf`.
- Jangan commit: `node_modules`, `dist`, `.env`. Taruh di `.gitignore`.

## 5. Pasang alat tes Level 2
Di folder `level-2-web-frontend`: `npm install`. Itu membaca `package.json` di situ dan memasang jsdom, esbuild, dan TypeScript. Itu latihan npm pertama lu.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
