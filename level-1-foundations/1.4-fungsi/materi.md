# 1.4: Fungsi

**Outcome:** lu bisa bungkus logika ke dalam fungsi (declaration dan arrow), paham beda `return` vs `console.log`, ngerti scope, dan bisa nge-export fungsi ke file lain.

## Kenapa butuh fungsi?
Bayangin rumus diskon yang rumit dipakai di halaman kasir, keranjang, dan struk. Lu nggak mau copy-paste rumus itu 3 kali. Kalau rumusnya berubah, lu harus ubah di 3 tempat. Fungsi membungkus logika ke satu nama. Tinggal panggil kapan pun lu butuh.

## 1. Function declaration
```js
function sapa(nama) {
  return `Halo, ${nama}!`;
}
```
- `function`: kata kunci buat mendefinisikan fungsi.
- `sapa`: nama fungsi.
- `(nama)`: **parameter**, penampung data yang dikirim ke dalam fungsi.
- `return`: mengembalikan nilai ke pemanggil.

Cara manggil, dengan **argumen** (nilai aslinya):
```js
const pesan = sapa('Budi'); // 'Budi' adalah argumen
console.log(pesan);          // Halo, Budi!
```

## 2. Arrow function
Cara penulisan yang lebih ringkas:
```js
const sapa = (nama) => `Halo, ${nama}!`;           // satu ekspresi: return otomatis
const kali = (a, b) => {                            // pakai kurung kurawal: wajib tulis return
  return a * b;
};
```
Dua-duanya valid. Arrow function bakal lu temui terus di JavaScript modern, terutama sebagai "callback" (kita pakai di modul 1.5).

## 3. Paling krusial: `return` vs `console.log`
- `console.log(...)` **hanya menampilkan** di layar. Hasilnya menguap, nggak bisa dipakai lagi.
- `return` **mengirim nilai balik** supaya bisa disimpan atau dihitung lebih lanjut.
```js
// SALAH
function tambahSalah(a, b) {
  console.log(a + b);
}
const hasil = tambahSalah(3, 4); // layar: 7, tapi hasil = undefined
console.log(hasil * 2);          // NaN

// BENAR
function tambah(a, b) {
  return a + b;
}
console.log(tambah(3, 4) * 2);   // 14
```
Fungsi tanpa `return` otomatis mengembalikan `undefined`.

## 4. Parameter default
```js
function sapa(nama = 'teman') {
  return `Halo, ${nama}!`;
}
sapa();       // Halo, teman!
sapa('Budi'); // Halo, Budi!
```

## 5. Scope: variabel hidup di dalam kurung kurawalnya
Variabel yang dibuat pakai `let`/`const` di dalam fungsi (atau blok `{ }`) cuma hidup di situ.
```js
function hitung() {
  const rahasia = 99;
  return rahasia;
}
hitung();
console.log(rahasia); // ReferenceError: rahasia is not defined
```

## 6. Memakai fungsi di file lain: `module.exports`
```js
// matematika.js
function tambah(a, b) { return a + b; }
module.exports = { tambah };

// main.js
const { tambah } = require('./matematika.js');
console.log(tambah(2, 3)); // 5
```
Begini juga cara file tes memanggil fungsi buatan lu. Nanti di Level 2 lu ketemu versi modern `import`/`export` (ES Modules). Konsepnya sama, sintaksnya beda.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
