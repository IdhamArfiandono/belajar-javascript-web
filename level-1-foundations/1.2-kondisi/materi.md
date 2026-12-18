# 1.2: Kondisi & Logika

**Outcome:** lu bisa bikin program yang memilih jalur berdasarkan kondisi, pakai perbandingan yang benar (`===`), dan paham truthy/falsy.

## Kenapa butuh kondisi?
Program yang cuma jalan lurus dari atas ke bawah itu membosankan. Kondisi bikin program bisa mutusin: "kalau stok habis, tampilkan *Habis*; kalau nggak, tampilkan harga."

## 1. `if` / `else if` / `else`
```js
const nilai = 78;
if (nilai >= 85) {
  console.log('A');
} else if (nilai >= 70) {
  console.log('B');
} else {
  console.log('C');
}
```
JavaScript ngecek dari atas ke bawah dan **berhenti di kondisi pertama yang benar**. Jadi urutan itu penting. Kalau lu nulis `nilai >= 70` duluan, nilai 90 bakal dapat B.

## 2. Perbandingan: selalu pakai `===`
```js
5 === 5     // true
5 === '5'   // false  (tipe beda)
5 !== 6     // true
5 > 3, 5 >= 5, 3 < 5, 3 <= 3
```
Ada juga `==` (dua sama dengan) yang diam-diam ngubah tipe dulu: `0 == ''` itu `true`, `'5' == 5` itu `true`. Hasilnya sering bikin kaget. **Aturan lu: selalu `===` dan `!==`.**

## 3. Operator logika
- `&&` (dan): dua-duanya harus benar.
- `||` (atau): salah satu benar sudah cukup.
- `!` (bukan): membalik true/false.
```js
const umur = 25;
if (umur >= 17 && umur <= 60) { console.log('Usia kerja'); }
```
Pakai tanda kurung biar jelas urutannya: `(a && b) || c`.

## 4. Truthy dan falsy
Di dalam `if (...)`, nilai non-boolean diubah jadi true/false. Nilai yang dianggap **falsy** cuma ini:
`false`, `0`, `''` (string kosong), `null`, `undefined`, `NaN` (plus `-0` dan `0n`).
Selain itu **truthy**, termasuk yang sering mengejutkan: `'0'`, `'false'`, `[]` (array kosong), `{}` (objek kosong).
```js
const nama = '';
if (nama) { console.log('ada nama'); } else { console.log('nama kosong'); }
```

## 5. Ternary: if versi satu baris
```js
const status = stok > 0 ? 'Tersedia' : 'Habis';
```
Bagus buat pilihan sederhana. Jangan ditumpuk-tumpuk (ternary di dalam ternary) karena susah dibaca.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
