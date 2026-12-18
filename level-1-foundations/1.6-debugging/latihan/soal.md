# Latihan 1.6

Lu jadi "Detektif Kode". Di folder ini sudah ada dua file yang ada bug-nya: `bug_1.js` dan `bug_2.js`.
**Salin** masing-masing jadi `jawaban_1.js` dan `jawaban_2.js`, lalu perbaiki di file salinannya.

## Soal 1: `jawaban_1.js` (dari `bug_1.js`)
Fungsi `hitungRataRata(daftar)` punya beberapa bug sekaligus. Hasil yang benar:
- `hitungRataRata([10, 20, 30])` → `20`
- Elemen boleh berupa string angka: `hitungRataRata(['10', '20'])` → `15`
- List kosong: `hitungRataRata([])` → `0` (bukan `NaN`)

Jalankan dulu kode buggy-nya dengan beberapa input, lihat hasil aneh yang keluar, lalu cari penyebabnya. Jangan langsung menebak.

## Soal 2: `jawaban_2.js` (dari `bug_2.js`)
Fungsi `ringkasUser(user)` crash kalau data user nggak lengkap. Perbaiki supaya:
- `{ nama: 'Budi Santoso', alamat: { kota: 'Bandung' } }` → `'Budi dari Bandung'`
- `{ nama: 'Sari Dewi' }` (tanpa alamat) → `'Sari dari kota tidak diketahui'`
- `{ alamat: { kota: 'Medan' } }` (tanpa nama) → `'Anonim dari Medan'`
- `{ nama: 'Budi', alamat: null }` → `'Budi dari kota tidak diketahui'`
- `{}` → `'Anonim dari kota tidak diketahui'`

Petunjuk: modul ini ngenalin dua operator yang cocok banget buat soal ini.

## Tes
Dari folder `latihan`:
```
node test_1_6.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
