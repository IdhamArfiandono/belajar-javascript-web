# Latihan 2.2

Di folder ini ada `halaman_1.html` dan `halaman_2.html`. Keduanya sudah memanggil skrip jawaban lu di akhir `<body>`. Bikin file skripnya, buka HTML-nya di browser buat melihat hasilnya, lalu jalankan tes.
Skrip ini berjalan **di browser**, jadi jangan dijalankan dengan `node`.

## Soal 1: `jawaban_1.js`
Dengan `halaman_1.html` (ada `<h1 id="judul">` dan `<ul id="daftar">`), skrip lu harus:
1. Mengubah teks `#judul` menjadi `Daftar Cabang`.
2. Menambahkan class `aktif` ke `#judul` (pakai `classList`).
3. Memasang atribut `data-versi="1"` di `#judul` (pakai `setAttribute`).
4. Mengisi `#daftar` dengan satu `<li>` untuk tiap kota di array `['Jakarta', 'Bandung', 'Surabaya']`. Tiap `<li>` punya class `kota`.

## Soal 2: `jawaban_2.js`
Dengan `halaman_2.html` (ada `<div id="kartu-container">`), bikin fungsi **`tampilkanProduk(daftar)`**. `daftar` adalah array `{ nama, harga, stok }`. Fungsi ini mengosongkan `#kartu-container`, lalu membuat satu kartu per produk:
```html
<article class="kartu">
  <h2>Kopi Susu</h2>
  <p class="harga">Rp 15.000</p>
  <p class="stok">Stok: 8</p>
</article>
```
- Harga diformat `Rp ` + angka dengan titik ribuan (`toLocaleString('id-ID')`).
- Kalau `stok` nol, teksnya `Stok habis`.
- Dipanggil berkali-kali nggak boleh menggandakan kartu.
- **Data dari luar nggak boleh dieksekusi sebagai HTML.** (Tes ngecek ini dengan nama produk berisi tag `<img>`.)

Biar kelihatan di browser, panggil `tampilkanProduk([...])` dengan data contoh di akhir skrip lu.

## Tes
Dari folder `latihan` (pastikan `npm install` sudah dijalankan di folder level-2):
```
node test_2_2.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
