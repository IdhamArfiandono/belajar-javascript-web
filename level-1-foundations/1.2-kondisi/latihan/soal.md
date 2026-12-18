# Latihan 1.2

Bikin dua file di folder ini. Input dari `process.argv` (ingat: itu string).

## Soal 1: `jawaban_1.js`
Program menerima satu nilai (0 sampai 100) dan mencetak grade:
- 85 ke atas: `A`
- 70 sampai 84: `B`
- 55 sampai 69: `C`
- di bawah 55: `D`

Format output: `Grade: <huruf>`

Contoh:
```
node jawaban_1.js 85
Grade: A
```
```
node jawaban_1.js 54
Grade: D
```

## Soal 2: `jawaban_2.js`
Program menerima satu tahun dan mencetak apakah itu tahun kabisat.
Aturan: habis dibagi 4, **kecuali** habis dibagi 100, **kecuali lagi** habis dibagi 400.
(2000 kabisat, 1900 bukan, 2024 kabisat, 2023 bukan.)

Format output: `Kabisat` atau `Bukan kabisat`

## Tes
Dari folder `latihan`:
```
node test_1_2.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
