# 2.5: ES Modules & Struktur Proyek

**Outcome:** lu bisa memecah kode ke beberapa file pakai `import`/`export`, tahu kapan pakai named atau default export, dan menyusun folder proyek yang rapi.

## 1. Kenapa modul?
Satu file 500 baris itu susah dibaca, susah dites, dan penuh variabel yang saling bentrok. **Modul** = satu file dengan satu tanggung jawab. Variabel di dalam modul **nggak bocor ke global**; yang mau dipakai file lain harus di-`export`.

## 2. `export` dan `import`
```js
// hitung.js
export function hitungTotal(daftar) { /* ... */ }   // named export
export const PAJAK = 0.11;                          // named export
export default function formatRupiah(angka) { /* ... */ } // default export (maks. satu per file)

// main.js
import formatRupiah, { hitungTotal, PAJAK } from './hitung.js';
import { hitungTotal as total } from './hitung.js';  // ganti nama (alias)
import * as hitung from './hitung.js';               // semuanya jadi satu objek: hitung.hitungTotal(...)
```
- **Named export:** boleh banyak per file; saat import namanya harus sama (bagus buat autocomplete dan refactor).
- **Default export:** satu per file; saat import namanya bebas.
- Saran: **utamakan named export.** Default cocok buat file yang "isinya satu hal utama".

## 3. Aturan path
- Path ke file sendiri harus diawali `./` atau `../`, dan **sertakan ekstensi** `.js` (`'./hitung.js'`).
- Nama tanpa `./` (misal `import dayjs from 'dayjs'`) artinya **paket dari `node_modules`**. Vite yang mengurus resolusinya.

## 4. Di browser dan di Node
- **Browser:** `<script type="module" src="/src/main.js"></script>`. Modul otomatis ditunda (seperti `defer`), berjalan dalam strict mode, dan **hanya dieksekusi sekali** walau diimpor banyak file.
- **Node:** butuh `"type": "module"` di `package.json` (folder Level 2 sudah punya, makanya tes bisa mengimpor file jawaban lu).

| | CommonJS (Level 1) | ES Modules (sekarang) |
|---|---|---|
| Export | `module.exports = { a }` | `export { a }` / `export default` |
| Import | `const { a } = require('./f.js')` | `import { a } from './f.js'` |
| Standar | khusus Node (lama) | standar bahasa, jalan di browser juga |

## 5. Struktur proyek yang rapi
```
src/
  main.js        ← pintu masuk: merangkai bagian lain
  data/          ← mengambil data (fetch, localStorage)
  ui/            ← menggambar DOM
  logic/         ← fungsi murni (hitung status, filter, urut)
```
Prinsip terpenting: **pisahkan logika murni dari DOM.** Fungsi murni (input → output, tanpa menyentuh halaman) gampang dites dan dipakai ulang. Soal 1 modul ini persis seperti itu.

## 6. Hati-hati
- **Circular import** (A mengimpor B, B mengimpor A) bikin nilai `undefined` yang membingungkan. Pindahkan bagian bersama ke modul ketiga.
- Jangan bikin satu `utils.js` serba ada yang isinya seribu baris. Beri nama sesuai tanggung jawab.
- `import()` dinamis (`const m = await import('./berat.js')`) buat memuat modul hanya saat dibutuhkan (lazy loading). Cukup tahu ini ada.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
