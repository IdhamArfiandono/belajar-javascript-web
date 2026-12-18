# 1.1: Variabel & Tipe Data

**Outcome:** lu bisa nyimpen data di variabel, ngerti tipe data dasar, baca input dari terminal, dan nggak kejebak `'5' + 3`.

## Kenapa butuh variabel?
Variabel itu kotak berlabel buat nyimpen data. Daripada nulis `20` di mana-mana, lu simpan ke kotak bernama `umur`, lalu pakai namanya.

## 1. `const` dan `let`
```js
const nama = 'Budi'; // nilainya nggak akan diganti
let skor = 0;        // nilainya bakal berubah
skor = skor + 10;
```
Aturan lu: **pakai `const` dulu. Ganti ke `let` hanya kalau memang perlu diubah.** Jangan pakai `var` (peninggalan lama, perilakunya bikin bingung). Nama variabel pakai `camelCase`: `namaLengkap`, `totalHarga`.

## 2. Tipe data dasar
```js
const a = 42;        // number (bulat dan desimal sama-sama number)
const b = 3.14;      // number
const c = 'halo';    // string
const d = true;      // boolean
let e;               // undefined (belum diisi)
const f = null;      // null (sengaja dikosongkan)
console.log(typeof a); // 'number'
```
Catatan aneh yang perlu lu tahu: `typeof null` hasilnya `'object'`. Itu bug sejarah JavaScript yang nggak bisa dibenerin.

## 3. Template literal
Pakai backtick `` ` `` dan `${...}` buat nyisipin nilai ke teks:
```js
const nama = 'Budi';
console.log(`Halo, ${nama}! 1 + 1 = ${1 + 1}`);
```

## 4. Input dari terminal: `process.argv`
Kalau lu jalanin `node program.js Budi 20`, nilai `Budi` dan `20` masuk ke `process.argv`:
```js
console.log(process.argv[2]); // 'Budi'
console.log(process.argv[3]); // '20'
```
`[0]` dan `[1]` isinya path Node dan path file lu, jadi input lu mulai dari `[2]`.
Kalau ada spasi di input, apit pakai kutip: `node program.js "Budi Santoso" 20`.

## 5. Jebakan terbesar: semua input itu STRING
```js
const umur = process.argv[3];
console.log(typeof umur); // 'string'  (walau lu ngetik angka!)
console.log(umur + 1);    // '201'  ← digabung jadi teks, bukan dihitung!
console.log(Number(umur) + 1); // 21
```
Aturan `+`: kalau salah satu sisinya string, hasilnya **menggabung**. Tapi `-`, `*`, `/` selalu menghitung:
```js
console.log('5' + 3);  // '53'
console.log('5' - 3);  // 2
```
`Number('abc')` hasilnya `NaN` (Not a Number). Cek dengan `Number.isNaN(x)`.
Dan jangan kaget: `0.1 + 0.2` hasilnya `0.30000000000000004`. Itu bukan bug JS, semua bahasa pemrograman begitu (floating point).

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
