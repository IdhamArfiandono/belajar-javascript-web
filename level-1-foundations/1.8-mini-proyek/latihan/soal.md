# Latihan 1.8: Ujian Mini Proyek Level 1

Bikin satu file bernama `penjualan.js` di folder ini. Program dijalankan dari terminal dengan perintah:

```
node penjualan.js <perintah> [argumen...]
```

Data disimpan di file **`penjualan.json` di folder tempat program dijalankan** (bukan folder file `.js`-nya). Kalau file belum ada, dianggap data kosong.

## Perintah

### 1. `tambah <cabang> <jumlah>`
- Nama cabang dirapikan: `trim()` dan `toLowerCase()`.
- `jumlah` harus angka **lebih dari 0**.
- Kalau valid: simpan ke `penjualan.json` sebagai bagian dari array berbentuk `{ "cabang": "jakarta", "jumlah": 150 }` (jumlah bertipe **number**), lalu cetak `Tersimpan: <cabang> <jumlah>`.
  Contoh: `node penjualan.js tambah Jakarta 150` → `Tersimpan: jakarta 150`
- Kalau jumlah tidak valid (huruf, minus, nol, kosong, atau tidak diisi): cetak `Error: jumlah harus angka positif`, **jangan simpan apa pun**, dan keluar dengan `process.exit(1)`.

### 2. `ringkas`
- Cetak satu baris per cabang: `<cabang>: <total>`, diurutkan dari total terbesar. Kalau total sama, urutkan abjad nama cabang.
- Baris terakhir: `Total: <jumlah semua cabang>`
- Kalau belum ada data: cetak `Belum ada data`.

Contoh setelah menambah jakarta 100, bandung 50, jakarta 200, surabaya 50:
```
jakarta: 300
bandung: 50
surabaya: 50
Total: 400
```

### 3. `top`
- Cetak `Cabang terbaik: <cabang>` untuk cabang dengan total terbesar.
- Kalau belum ada data: cetak `Belum ada data`.

### Perintah lain / tanpa perintah
Cetak `Perintah tidak dikenal` dan keluar dengan `process.exit(1)`.

## Tes
Dari folder `latihan`:
```
node test_1_8.js
```
Tes bikin folder sementara sendiri, jadi `penjualan.json` lu yang asli nggak ikut kena. Pastikan semua tes ✔ sebelum lanjut ke modul Jembatan!
