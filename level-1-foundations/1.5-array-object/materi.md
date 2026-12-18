# 1.5: Array, Object & String

**Outcome:** lu bisa ngolah kumpulan data pakai array dan object, pakai `map`/`filter`/`find`/`reduce`, rapiin string, dan paham kenapa array bisa "berubah sendiri" (referensi).

> Ini modul yang paling sering kepakai di web. Data dari API, isi tabel, daftar produk: semuanya array dan object.

## 1. Array
```js
const buah = ['apel', 'jeruk', 'mangga'];
console.log(buah[0]);      // 'apel' (index mulai dari 0)
console.log(buah.length);  // 3
buah.push('pisang');       // tambah di belakang
buah.pop();                // buang yang paling belakang
```
`const` nggak membuat isi array jadi terkunci. Yang dikunci cuma variabelnya: lu nggak bisa bikin `buah = ...` lagi, tapi `buah.push(...)` boleh.

## 2. Lima method yang bakal lu pakai tiap hari
```js
const angka = [1, 2, 3, 4];

angka.map((x) => x * 2);                    // [2, 4, 6, 8]   ubah tiap elemen → array BARU
angka.filter((x) => x % 2 === 0);           // [2, 4]         saring yang cocok
angka.find((x) => x > 2);                   // 3              elemen pertama yang cocok (atau undefined)
angka.reduce((jumlah, x) => jumlah + x, 0); // 10             kumpulin jadi satu nilai
angka.includes(3);                          // true
```
Fungsi yang lu kasih ke `map`/`filter`/dst namanya **callback** (itu arrow function dari modul 1.4). Di `reduce`, angka `0` di akhir adalah nilai awal akumulator.
`map` dan `filter` **nggak mengubah** array asli. Tapi hati-hati sama `sort`:
```js
[10, 9, 1].sort();                 // [1, 10, 9]  ← diurutkan sebagai TEKS!
[...angka].sort((a, b) => a - b);  // urut angka, dan aman karena disalin dulu
```
`sort` **mengubah array aslinya**. Biasakan salin dulu pakai `[...array]`.

## 3. Object
Kumpulan pasangan `kunci: nilai`:
```js
const user = { nama: 'Budi', umur: 20, aktif: true };
console.log(user.nama);        // 'Budi'
console.log(user['umur']);     // 20
user.kota = 'Bandung';         // tambah properti
Object.keys(user);             // ['nama', 'umur', 'aktif', 'kota']
Object.entries(user);          // [['nama','Budi'], ['umur',20], ...]
```
Bentuk data paling umum di web adalah **array berisi object**:
```js
const produk = [
  { nama: 'Kopi', harga: 15000 },
  { nama: 'Teh', harga: 8000 },
];
const murah = produk.filter((p) => p.harga < 10000).map((p) => p.nama); // ['Teh']
```

## 4. Destructuring dan spread
```js
const { nama, umur } = user;          // ambil properti jadi variabel
const [pertama, kedua] = buah;        // ambil elemen array
const salinan = [...buah];            // salin array
const userBaru = { ...user, umur: 21 }; // salin object, ubah satu properti
```

## 5. String
```js
'  Halo  '.trim();        // 'Halo'
'ABC'.toLowerCase();      // 'abc'
'a,b,c'.split(',');       // ['a', 'b', 'c']
'Budi'.includes('ud');    // true
'Budi'.slice(0, 2);       // 'Bu'
'5'.padStart(3, '0');     // '005'
```
String itu **immutable**: semua method di atas mengembalikan string baru, string aslinya nggak berubah.

## 6. Referensi vs salinan
```js
const a = [1, 2];
const b = a;       // b BUKAN salinan, b nunjuk ke array yang sama
b.push(3);
console.log(a);    // [1, 2, 3]  ← a ikut berubah!
const c = [...a];  // ini baru salinan
```
Array dan object disalin **lewat referensi**. Ini sumber bug yang sering banget muncul di aplikasi web (state yang berubah diam-diam).

## 7. Pola "grouping": total per kategori
```js
const hasil = {};
for (const t of transaksi) {
  hasil[t.kategori] = (hasil[t.kategori] ?? 0) + t.jumlah;
}
```
`??` artinya "pakai nilai kanan kalau kiri `null`/`undefined`". Jadi kalau kategori belum ada, mulai dari `0`. Pola ini bakal lu pakai persis di dashboard monitoring cabang nanti.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
