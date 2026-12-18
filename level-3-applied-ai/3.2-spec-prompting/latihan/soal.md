# Latihan 3.2

Semua soal memakai spec yang sama di bawah ini. Kerjakan **berurutan**: prompt → tes → kode.

## Spec: `formatRupiah(nominal, opsi)`
- `nominal` harus **bilangan bulat** bertipe `number`. Selain itu (desimal, `NaN`, `Infinity`, string, `null`) → lempar `TypeError` dengan pesan `'Nominal harus bilangan bulat'`.
- Format normal: `'Rp '` + angka dengan **titik** sebagai pemisah ribuan.
  - `1500000` → `'Rp 1.500.000'`, `0` → `'Rp 0'`, `999` → `'Rp 999'`.
  - Negatif: tanda minus **di depan** `Rp`: `-25000` → `'-Rp 25.000'`.
- Kalau `opsi.singkat` bernilai `true`, pakai singkatan untuk nilai mutlak:
  - ≥ 1.000.000.000 → `M`, ≥ 1.000.000 → `jt`, ≥ 1.000 → `rb`, di bawah 1.000 → format normal.
  - Satu angka di belakang koma, **dipotong (bukan dibulatkan)**, dan `,0` dihilangkan.
  - `1590000` → `'Rp 1,5 jt'`, `2000000000` → `'Rp 2 M'`, `25000` → `'Rp 25 rb'`, `999999` → `'Rp 999,9 rb'`, `-1500000` → `'-Rp 1,5 jt'`, `500` → `'Rp 500'`.
  - Angka di depan koma ditulis tanpa pemisah ribuan (`1500000000000` → `'Rp 1500 M'`).
- Tanpa library tambahan. ES Module, export bernama `formatRupiah`.

## Soal 1: `prompt_1.md` (tulis prompt R-C-I-E)
Tulis prompt yang bakal lu kasih ke AI buat bikin fungsi ini. Wajib punya empat judul persis:
```
## Role
## Context
## Instruction
## Example
```
Tiap bagian minimal 10 kata. Bagian Example wajib punya blok kode (```` ``` ````) berisi contoh input → output, **termasuk** minimal satu contoh error dan satu contoh `singkat`.
Jangan copy-paste spec mentah-mentah. Tulis ulang sebagai instruksi yang jelas.

## Soal 2: `tes_format_rupiah.js` (tes dulu!)
Tulis tes `node:test` dari spec di atas, **sebelum** nulis kodenya. Minimal **6** `test(...)`.
Supaya tes lu bisa dipakai ke kode lain, baris import-nya **wajib** seperti ini:
```js
import test from 'node:test';
import assert from 'node:assert/strict';

const { formatRupiah } = await import(process.env.IMPL_RUPIAH ?? './format_rupiah.js');
```
`test_3_2.js` akan menjalankan tes lu ke:
1. Kode yang **benar** → semua tes lu harus **lulus**.
2. Tujuh **mutan** (kode yang sengaja salah sedikit) → tiap mutan harus bikin minimal satu tes lu **gagal**.

Kalau ada mutan yang "selamat", pesan tes ngasih petunjuk aturan mana yang belum lu tes dengan teliti.

## Soal 3: `format_rupiah.js`
Sekarang tulis fungsinya sendiri. Harus lolos tes lu **dan** tes tersembunyi di `test_3_2.js`.
Cek tes lu sendiri dulu: `node --test tes_format_rupiah.js`.

## Eksperimen (opsional, tidak dites, tapi seru)
Kasih `prompt_1.md` lu ke AI sungguhan. Simpan kodenya di `format_rupiah_ai.js`, lalu ukur pakai tes lu:
```bash
# macOS/Linux/Git Bash:
IMPL_RUPIAH=./format_rupiah_ai.js node --test tes_format_rupiah.js
# PowerShell:
$env:IMPL_RUPIAH="./format_rupiah_ai.js"; node --test tes_format_rupiah.js; Remove-Item Env:IMPL_RUPIAH
```
Lolos semua? Kalau ada yang gagal, apakah prompt lu yang kurang jelas, atau AI-nya yang salah? Ceritain ke tutor.

## Tes
Dari folder `latihan`:
```
node test_3_2.js
```
