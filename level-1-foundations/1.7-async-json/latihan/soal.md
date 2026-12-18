# Latihan 1.7

Bikin dua file di folder ini, nge-export fungsi lewat `module.exports`.

## Soal 1: `jawaban_1.js`
Dua fungsi:
1. `tunda(ms, nilai)` mengembalikan **Promise** yang selesai (resolve) dengan `nilai` setelah `ms` milidetik.
   Contoh: `await tunda(100, 'halo')` menghasilkan `'halo'` setelah ±100ms.
2. `simpanJson(pathFile, data)` adalah fungsi **async** yang menulis `data` ke file `pathFile` sebagai JSON yang rapi (`JSON.stringify(data, null, 2)`).

## Soal 2: `jawaban_2.js`
Fungsi async `bacaTotalOmzet(pathFile)`:
- Membaca file JSON yang isinya array object `{ cabang, omzet }`, lalu me-return **jumlah semua omzet**.
- Array kosong → `0`.
- Kalau file **nggak ada** atau isinya **bukan JSON valid** → me-return `null` (jangan sampai error mentah keluar).

Contoh isi file: `[{ "cabang": "a", "omzet": 100 }, { "cabang": "b", "omzet": 200 }]` → hasil `300`.

## Tes
Dari folder `latihan`:
```
node test_1_7.js
```
Tes bikin file sementara sendiri, jadi lu nggak perlu nyiapin file data. Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
