# Latihan 2.8

Tiga bagian. Semuanya ditulis dalam TypeScript dan dites dengan `tsc --strict` (tanpa `any`, tanpa `@ts-ignore`).
Tes juga mengecek tipe lu **cukup ketat**: ada baris kode yang **seharusnya error**, dan tes memastikan lu nggak membiarkannya lolos.

## Soal 1: `jawaban_1.ts`
Export semua ini:
- `type StatusCabang = 'hijau' | 'kuning' | 'merah'`
- `interface Cabang` dengan properti `kode`, `nama`, `kota` (string) serta `omzet`, `target` (number), **semuanya wajib**.
- `hitungCapaian(c: Cabang): number` mengembalikan rasio `omzet / target` (misal `0.9`, bukan `90`).
- `hitungStatus(c: Cabang): StatusCabang`: rasio ≥ 0,9 → `'hijau'`, ≥ 0,7 → `'kuning'`, selain itu `'merah'`.
- `cariCabang(daftar: Cabang[], kode: string): Cabang | undefined` mengembalikan cabang dengan `kode` itu, atau `undefined` kalau nggak ada.

## Soal 2: `jawaban_2.ts`
Export semua ini:
- `type Hasil<T>` berupa **union**: `{ ok: true; data: T }` atau `{ ok: false; error: string }`.
- `bungkus<T>(fn: () => T): Hasil<T>`: menjalankan `fn`. Sukses → `{ ok: true, data: ... }`. Kalau `fn` melempar error → `{ ok: false, error: <pesan error> }`. (Kalau yang dilempar bukan `Error`, ubah ke string.)
- `ambilPesan(h: Hasil<unknown>): string` mengembalikan `'OK'` kalau sukses, atau `'Error: <pesan>'` kalau gagal.
- `kelompokkan<T>(daftar: T[], kunci: (item: T) => string): Record<string, T[]>` mengelompokkan item berdasarkan kunci hasil fungsi `kunci`. Contoh: `kelompokkan([1,2,3], (n) => n % 2 ? 'ganjil' : 'genap')` menghasilkan `{ ganjil: [1, 3], genap: [2] }`.

## Soal 3: migrasi `dashboard-cabang-ts/`
Salin proyek 2.7 jadi **`dashboard-cabang-ts/`** di folder `latihan/`, lalu migrasikan ke TypeScript (langkah ada di materi poin 11). Syaratnya:
1. `tsconfig.json` ada dan `"strict": true`.
2. `index.html` memuat entry `.ts` (misal `/src/main.ts`).
3. Minimal 2 file `.ts` di `src/` (misal `main.ts` dan `hitung.ts`).
4. Tanpa `any` dan tanpa `@ts-ignore`.
5. Lolos `tsc --strict`.
6. **Semua tes perilaku dashboard 2.7 tetap lulus** pada versi TypeScript-nya (di output tes ditandai `[TS]`).

## Tes
Dari folder `latihan` (tes ini menjalankan compiler TypeScript, jadi butuh beberapa detik):
```
node test_2_8.js
```
Kalau ada pesan `Unused '@ts-expect-error' directive`, artinya tipe lu terlalu longgar. Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
