# Latihan 3.1

File di level ini pakai **ES Module** (`import`/`export`), sama seperti modul 2.5.

## Soal 1: `jawaban_1.js` (bedah kode AI)
Buka `kode_ai_1.js`. Kodenya kelihatan rapi, tapi **semua** fungsinya memakai method atau fungsi yang nggak ada.

1. Sebelum nulis apa pun, cek tiap method yang mencurigakan pakai `node -e "console.log(typeof ...)"` atau MDN/dokumentasi Node.js. Catat hasilnya (tutor akan nanya di checkpoint).
2. Bikin `jawaban_1.js` yang **meng-export enam fungsi dengan nama dan perilaku yang sama**, tapi hanya pakai fitur JavaScript/Node.js yang benar-benar ada:
   - `totalOmzet(daftar)`: jumlah semua `omzet`. Array kosong → `0`.
   - `kapital(teks)`: huruf pertama jadi kapital, sisanya apa adanya. `''` → `''`.
   - `itemTerakhir(arr)`: elemen terakhir. Array kosong → `undefined`.
   - `bacaJson(lokasiFile)`: **async**, baca file lalu kembalikan hasil `JSON.parse`-nya.
   - `jedaDetik(n)`: **async**, tunggu `n` detik (Promise yang selesai setelah `n * 1000` ms).
   - `formatTanggal(tanggal)`: objek `Date` → string `'YYYY-MM-DD'` berdasarkan **UTC**.
3. Jangan memakai lagi nama khayalan dari kode AI (`.sum(`, `.capitalize(`, `.last(`, `readJson`, `sleep`, `.format(`). Tes ngecek ini.

## Soal 2: `cek_paket.js` (detektor paket mencurigakan)
Export fungsi `periksaPaket(info, sekarang)`.
- `info` adalah data paket dari npm, atau `null` kalau paketnya **nggak ada**:
  ```js
  { nama: 'expresss', dibuat: '2026-11-20T00:00:00Z', unduhanMingguan: 12,
    repository: null, skripInstall: true }
  ```
- `sekarang` adalah objek `Date`.
- Kembalikan **array kode tanda bahaya**, urut seperti tabel ini (array kosong kalau aman):

| Kode | Kapan |
|---|---|
| `TIDAK_ADA` | `info` bernilai `null`. Kalau ini, kembalikan **hanya** `['TIDAK_ADA']`. |
| `PAKET_BARU` | umur paket (dari `dibuat` sampai `sekarang`) **kurang dari 30 hari** |
| `UNDUHAN_RENDAH` | `unduhanMingguan` **kurang dari 1000** |
| `TANPA_REPO` | `repository` kosong (`null`, `undefined`, atau `''`) |
| `SKRIP_INSTALL` | `skripInstall` bernilai `true` |
| `NAMA_MIRIP` | nama **beda 1 atau 2 huruf** dari salah satu paket populer: `express`, `react`, `lodash`, `axios`, `zod`, `prisma`, `next`, `dotenv` (tapi **bukan** nama yang sama persis) |

"Beda 1 atau 2 huruf" maksudnya *edit distance* (jarak Levenshtein) 1 atau 2: jumlah minimal sisip/hapus/ganti satu huruf untuk mengubah satu kata jadi kata lain. Contoh: `expres` → `express` jaraknya 1, `raect` → `react` jaraknya 2, `lodash` → `lodash` jaraknya 0 (bukan mirip, itu paket aslinya).
Petunjuk: cari "Levenshtein distance" di Wikipedia, pahami tabelnya, lalu tulis sendiri pakai dua loop bersarang (latihan loop dari 1.3!).

## Tes
Dari folder `latihan`:
```
node test_3_1.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
