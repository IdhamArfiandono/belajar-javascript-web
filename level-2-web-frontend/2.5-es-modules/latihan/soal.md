# Latihan 2.5

Bikin dua file modul (ES Modules) di folder ini. Folder Level 2 sudah punya `"type": "module"`, jadi `export`/`import` langsung jalan di Node.

## Soal 1: `jawaban_1.js`
- **Named export** `hitungTotal(daftar)`: jumlah semua `omzet` di array `{ nama, omzet }`. Array kosong → `0`.
- **Named export** `urutkanOmzet(daftar, arah = 'desc')`: mengembalikan array **baru** yang diurutkan berdasarkan `omzet`. Default menurun (terbesar dulu); `'asc'` berarti menaik. **Jangan mengubah array aslinya.**
- **Default export** `formatRupiah(angka)`: `'Rp ' + angka` dengan titik ribuan. Contoh `formatRupiah(1250000)` menghasilkan `'Rp 1.250.000'`.

## Soal 2: `jawaban_2.js`
**Meng-import** dari `./jawaban_1.js` (jangan menyalin kodenya) lalu **export** fungsi `ringkasan(daftar)` yang mengembalikan teks:
```
3 cabang, total Rp 600.000
```
(jumlah item, lalu total omzet yang diformat). Array kosong → `0 cabang, total Rp 0`.

## Tes
Dari folder `latihan`:
```
node test_2_5.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
