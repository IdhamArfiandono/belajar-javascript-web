# Latihan 1.5

Bikin dua file di folder ini. Seperti 1.4: nge-export fungsi lewat `module.exports`.

## Soal 1: `jawaban_1.js`
Tulis fungsi `hitungStatistik(angka)` yang menerima array angka dan me-return object:
```js
{ min: <terkecil>, max: <terbesar>, rata: <rata-rata> }
```
Aturan:
- `hitungStatistik([3, 1, 2])` → `{ min: 1, max: 3, rata: 2 }`
- Array kosong `[]` → `{ min: null, max: null, rata: 0 }`
- **Jangan mengubah array yang dikirim ke fungsi.** (Tes ngecek ini.)

## Soal 2: `jawaban_2.js`
Tulis fungsi `totalPerCabang(transaksi)`. Inputnya array object `{ cabang, jumlah }`, tapi nama cabangnya "kotor" (ada spasi liar dan huruf besar-kecil nggak konsisten). Output: object berisi total per cabang, dengan nama cabang yang sudah di-`trim()` dan di-`toLowerCase()`.

Contoh:
```js
totalPerCabang([
  { cabang: ' Jakarta', jumlah: 100 },
  { cabang: 'bandung', jumlah: 50 },
  { cabang: 'JAKARTA ', jumlah: 200 },
]);
// { jakarta: 300, bandung: 50 }
```
Array kosong → `{}`.

## Tes
Dari folder `latihan`:
```
node test_1_5.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
