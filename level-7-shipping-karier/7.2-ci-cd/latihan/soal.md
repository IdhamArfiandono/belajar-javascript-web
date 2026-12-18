# Latihan 7.2

Tulis file berikut di folder `latihan` (dengan struktur folder yang sama seperti di repo), lalu **salin ke repo P1/P2 lu** dan buktikan jalan di GitHub.

## Soal 1: `.github/workflows/ci.yml`
1. Jalan saat `push` ke `main` **dan** saat `pull_request`.
2. `permissions` di level atas: `contents: read`.
3. Satu job CI (nama bebas) dengan `runs-on`, `timeout-minutes`, dan langkah berurutan:
   `actions/checkout` → `actions/setup-node` (dengan `node-version` dan `cache: npm`) → `npm ci` → perintah yang memuat `lint` → perintah yang memuat `test` → perintah yang memuat `build`.
4. Job `deploy`:
   - `needs` ke job CI,
   - `if` yang memastikan hanya `push` ke `refs/heads/main`,
   - memakai minimal satu rahasia lewat `${{ secrets.NAMA }}`,
   - `concurrency` (supaya dua deploy nggak jalan barengan).
5. Tanpa token/kunci yang ditulis langsung.

## Soal 2: `.github/pull_request_template.md`
Minimal 4 checklist (`- [ ]`), salah satunya tentang **tes**, salah satunya tentang **rahasia/secret**.

## Soal 3 (manual)
1. Tambahkan script `lint`, `test`, `build` di `package.json` proyek lu kalau belum ada.
2. Push, buka tab **Actions** di GitHub, pastikan hijau.
3. Buat PR yang sengaja bikin tes gagal. Pastikan CI merah dan job deploy **nggak** jalan. Tutup PR-nya.
4. Aktifkan proteksi branch `main` (wajib PR + wajib CI hijau).
5. Pasang badge status CI di README.
Tunjukkan ke tutor: link run Actions yang hijau dan yang merah.

## Tes
Dari folder `latihan` (sudah `npm install` di `level-7-shipping-karier`):
```
node test_7_2.js
```
