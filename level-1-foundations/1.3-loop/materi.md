# 1.3: Loop (Perulangan)

**Outcome:** lu bisa ngulang pekerjaan pakai `for`, `while`, dan `for...of`, ngumpulin hasil dengan akumulator, dan ngindarin jebakan off-by-one dan infinite loop.

## Kenapa butuh loop?
Mau nampilin angka 1 sampai 1000? Lu nggak mau nulis `console.log` seribu kali. Loop bilang ke komputer: "ulangi ini sampai kondisi tertentu".

## 1. `for`
```js
for (let i = 1; i <= 5; i++) {
  console.log(i);
}
```
Tiga bagian di dalam kurung:
1. `let i = 1`: dijalankan **sekali** di awal (nilai awal).
2. `i <= 5`: dicek **sebelum tiap putaran**. Kalau `false`, loop berhenti.
3. `i++`: dijalankan **setelah tiap putaran** (`i++` artinya `i = i + 1`).

## 2. Pola akumulator
Ngumpulin hasil selama loop berjalan:
```js
let total = 0;
for (let i = 1; i <= 4; i++) {
  total += i; // sama dengan total = total + i
}
console.log(total); // 10
```
Pola ini bakal lu pakai terus: jumlah, hitungan, daftar hasil.

## 3. `while`
Ulangi selama kondisinya benar. Cocok kalau lu nggak tahu berapa kali harus mengulang.
```js
let sisa = 3;
while (sisa > 0) {
  console.log(`Sisa: ${sisa}`);
  sisa--;
}
```
⚠️ **Infinite loop:** kalau lu lupa mengubah `sisa`, kondisinya selamanya benar dan program nggak pernah berhenti. Tekan `Ctrl + C` di terminal buat menghentikannya.

## 4. `for...of`
Cara paling enak buat jalan di semua isi array atau string:
```js
const buah = ['apel', 'jeruk', 'mangga'];
for (const b of buah) {
  console.log(b);
}
```

## 5. `break` dan `continue`
- `break`: keluar dari loop sekarang juga.
- `continue`: lompati sisa putaran ini, lanjut ke putaran berikutnya.
```js
for (let i = 1; i <= 10; i++) {
  if (i % 2 === 0) continue; // lewati angka genap
  if (i > 7) break;          // berhenti kalau sudah lewat 7
  console.log(i);            // 1, 3, 5, 7
}
```

## 6. Jebakan umum
- **Off-by-one:** `i < 5` berjalan 4 kali (1 sampai 4), `i <= 5` berjalan 5 kali. Selalu tanya: "perlu berhenti di angka itu atau sebelum angka itu?"
- **Infinite loop:** lupa update variabel di `while`.
- `%` (modulus) itu sisa bagi: `10 % 3` = `1`. `i % 2 === 0` artinya `i` genap.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
