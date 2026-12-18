# 1.7: Async, JSON & File

**Outcome:** lu ngerti kenapa JavaScript butuh async, bisa pakai Promise dan `async`/`await`, ngolah JSON, dan baca/tulis file.

> Ini konsep paling khas JavaScript, dan fondasi semua web app: ambil data dari server, baca database, upload file. Semuanya async.

## 1. Kenapa ada async?
Beberapa pekerjaan itu **lambat**: baca file, request ke server, timer. Kalau JS nunggu di tempat, seluruh program (atau halaman web) bakal macet. Analoginya: lu pesan kopi, dikasih nomor antrean, lalu lu duduk. Lu nggak berdiri nungguin di depan kasir.
```js
console.log('1. mulai');
setTimeout(() => console.log('2. timer selesai'), 1000);
console.log('3. kode selesai ditulis');
// Urutan output: 1, 3, 2
```
`setTimeout` nyuruh JS: "jalanin ini 1 detik lagi, aku lanjut dulu". Hasilnya baru dijalankan setelah kode yang sedang jalan selesai.

## 2. Promise: "janji hasil nanti"
Promise adalah objek yang mewakili hasil yang belum ada. Statusnya: *pending* (menunggu), *fulfilled* (berhasil, ada nilai), atau *rejected* (gagal, ada error).
```js
function tunda(ms, nilai) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(nilai), ms);
  });
}
```
`resolve(nilai)` artinya "janjinya terpenuhi dengan nilai ini".

## 3. `async` / `await`
Cara baca Promise yang terasa seperti kode biasa:
```js
async function main() {
  const hasil = await tunda(500, 'data siap'); // nunggu di sini, tapi program lain tetap hidup
  console.log(hasil);
}
main();
```
Aturan:
- `await` cuma boleh di dalam fungsi `async`.
- Fungsi `async` **selalu mengembalikan Promise**, apa pun yang lu `return`.
- Lupa `await` itu bug klasik: `console.log(tunda(1, 'x'))` mencetak `Promise { <pending> }`, bukan `'x'`.
- Error ditangani pakai `try/catch` (dari modul 1.6):
```js
async function ambil() {
  try {
    return await tunda(100, 'ok');
  } catch (err) {
    return null;
  }
}
```
Buat jalanin beberapa pekerjaan **bersamaan**: `await Promise.all([tunda(100, 'a'), tunda(100, 'b')])` selesai dalam ±100ms, bukan 200ms.
Jebakan: `array.forEach(async (x) => { await ... })` **nggak menunggu**. Pakai `for (const x of array) { await ... }`.

## 4. JSON: bahasa tukar data
Hampir semua API web ngomong pakai JSON, format teks yang mirip object JS.
```js
const data = { nama: 'Budi', umur: 20 };
const teks = JSON.stringify(data, null, 2); // object → teks (angka 2 = rapi, indentasi 2 spasi)
const balik = JSON.parse(teks);              // teks → object
```
Aturan JSON lebih ketat dari JS: kunci **wajib kutip dobel** (`"nama"`), nggak boleh kutip tunggal, nggak boleh koma di ujung, nggak boleh komentar. `JSON.parse` melempar error kalau teksnya rusak, jadi bungkus pakai `try/catch`.

## 5. Baca & tulis file
```js
const fs = require('node:fs/promises');

async function main() {
  await fs.writeFile('data.json', JSON.stringify([{ a: 1 }], null, 2));
  const teks = await fs.readFile('data.json', 'utf8'); // 'utf8' supaya hasilnya teks
  const data = JSON.parse(teks);
  console.log(data);
}
main();
```
Kalau file nggak ada, `readFile` melempar error. Lagi-lagi: `try/catch`.

## 6. Sekilas ke depan: `fetch`
Node modern sudah punya `fetch` bawaan. Di Level 2 lu bakal pakai ini di browser buat ambil data dari API:
```js
const res = await fetch('https://contoh.com/api/data');
const data = await res.json();
```
Polanya sama: `await` + JSON.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
