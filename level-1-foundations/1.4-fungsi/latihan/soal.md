# Latihan 1.4

Bikin dua file di folder ini. Kali ini file lu **nge-export fungsi** (nggak baca `process.argv`). Tes akan memanggil fungsi lu langsung.

## Soal 1: `jawaban_1.js`
Tulis fungsi `celsiusKeFahrenheit(c)` pakai **function declaration** (`function celsiusKeFahrenheit(c) { ... }`) yang **me-return** suhu dalam Fahrenheit.
Rumus: `(c * 9/5) + 32`

Di akhir file, export fungsinya:
```js
module.exports = { celsiusKeFahrenheit };
```
Contoh: `celsiusKeFahrenheit(0)` mengembalikan `32`, `celsiusKeFahrenheit(100)` mengembalikan `212`.

## Soal 2: `jawaban_2.js`
Tulis fungsi `hitungParkir(jam)` pakai **arrow function** (`const hitungParkir = (jam) => ...`) yang me-return total biaya parkir:
- 2 jam pertama flat Rp 5.000 (parkir 1 jam atau 2 jam sama-sama 5000).
- Jam ke-3 dan seterusnya: tambah Rp 2.000 per jam.

Contoh: `hitungParkir(1)` → `5000`, `hitungParkir(3)` → `7000`, `hitungParkir(5)` → `11000`.
Jangan lupa `module.exports = { hitungParkir };`

## Tes
Dari folder `latihan`:
```
node test_1_4.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
