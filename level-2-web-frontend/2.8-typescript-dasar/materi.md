# 2.8: TypeScript Dasar

**Outcome:** lu ngerti apa yang dikerjain TypeScript (dan yang **nggak**), bisa menulis tipe dasar, union, dan generics ringan, lalu memigrasi dashboard 2.7 ke TypeScript dengan `strict` tanpa `any`.

> ⚠️ Cek dulu **"Syarat siap TypeScript"** di `README.md` Level 2. Kalau JS lu belum kokoh, ulang dulu modul yang kurang. Itu bukan mundur, itu bikin modul ini jauh lebih ringan.

## 1. Apa itu TypeScript, dan batasnya
TypeScript = JavaScript + **tipe**. Tipe itu dokumentasi yang dicek komputer, plus pagar pengaman yang menangkap salah ketik, salah tipe data, dan lupa menangani `undefined` **sebelum** kode dijalankan. Editor lu juga jadi jauh lebih pintar (autocomplete, rename aman).

Yang harus lu pahami dari awal:
- Tipe **dihapus** sebelum kode jalan. Browser dan Node tetap menjalankan JavaScript biasa.
- Jadi TypeScript **nggak menjamin** data dari luar (API, input user) benar-benar sesuai tipe. Itu cuma "janji" yang harus divalidasi saat runtime (nanti di Level 4 pakai Zod).

## 2. Setup
```bash
npm install -D typescript
npx tsc --version
```
Bikin `tsconfig.json` (versi minimal untuk proyek Vite ini):
```json
{
  "compilerOptions": {
    "target": "es2022",
    "module": "esnext",
    "moduleResolution": "bundler",
    "lib": ["es2022", "dom", "dom.iterable"],
    "strict": true,
    "noEmit": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```
- **`"strict": true` selalu nyala.** Itu inti manfaat TypeScript.
- `noEmit`: hanya mengecek, nggak menghasilkan file JS (Vite yang mengurus build).
- Cek tipe: `npx tsc --noEmit` (tanpa nama file, jadi memakai `tsconfig.json`). Tambahkan script `"typecheck": "tsc --noEmit"` di `package.json`.
- **Vite hanya menghapus tipe, dia nggak mengecek.** Cek tipe-nya lewat `npm run typecheck` dan editor lu.

Catatan versi: contoh dan tes di modul ini diuji dengan TypeScript 7.0. Perintah `tsc` tetap sama, tapi ada perbedaan kecil di versi baru (misal `tsc namafile.ts` di folder yang punya `tsconfig.json` ditolak kecuali pakai `--ignoreConfig`). Kalau ada yang beda dari contoh, cek typescriptlang.org.

## 3. Tipe dasar dan inferensi
```ts
const nama: string = 'Budi';
let umur: number = 20;
const aktif: boolean = true;
const angka: number[] = [1, 2, 3];

function kali(a: number, b: number): number {
  return a * b;
}
```
Biarkan TS menebak kalau sudah jelas (`const x = 5` otomatis `number`). **Tulis tipe eksplisit di batas fungsi**: parameter dan nilai kembalian.
- **`any`** mematikan pengecekan tipe. Jangan pakai (tes menolaknya).
- **`unknown`** artinya "belum tahu isinya, cek dulu sebelum dipakai". Itu pengganti `any` yang aman.

## 4. Bentuk objek
```ts
interface Cabang {
  kode: string;
  nama: string;
  omzet: number;
  target: number;
  catatan?: string;      // ? = opsional
}
type StatusCabang = 'hijau' | 'kuning' | 'merah';
```
`interface` dan `type` untuk bentuk objek hampir sama. `type` wajib untuk union dan alias. Pilih satu gaya dan konsisten (saran: `interface` untuk objek, `type` untuk union dan alias).

## 5. Union, literal, dan narrowing
```ts
function cetak(x: string | number) {
  if (typeof x === 'string') return x.toUpperCase(); // di sini x: string
  return x.toFixed(2);                                // di sini x: number
}
```
TS mempersempit (narrow) tipe berdasarkan pengecekan lu. **Discriminated union** memakai satu properti penanda:
```ts
type Hasil<T> = { ok: true; data: T } | { ok: false; error: string };

function pesan(h: Hasil<number>): string {
  if (h.ok) return `Data: ${h.data}`;  // TS tahu ini cabang ok: true
  return `Error: ${h.error}`;          // dan ini cabang ok: false
}
```
Mengakses `h.data` **di luar** pengecekan itu error. Itulah pagar pengamannya.

## 6. `null` dan `undefined` di mode strict
`daftar.find(...)` mengembalikan `Cabang | undefined`, dan TS **memaksa** lu menangani kemungkinan `undefined`: pakai `if (x)`, `?.`, atau `??`.
Tanda seru `x!` ("percaya gue, ini nggak null") cuma membungkam TS. Kalau ternyata null, crash di runtime. Hindari.

## 7. Generics ringan
```ts
function pertama<T>(daftar: T[]): T | undefined {
  return daftar[0];
}
const a = pertama([1, 2, 3]);  // number | undefined
const b = pertama(['x']);      // string | undefined
```
`T` adalah "tipe yang ditentukan pemanggil". Lu sebenarnya sudah memakainya: `Array<T>`, `Promise<T>`, `Record<K, V>`.

## 8. DOM dan fetch
```ts
const cari = document.querySelector<HTMLInputElement>('#cari'); // HTMLInputElement | null
if (!cari) throw new Error('#cari tidak ada');                  // setelah ini: HTMLInputElement
console.log(cari.value);
```
`res.json()` mengembalikan `any`. Tandai tipenya di **batas** aplikasi lu: `const data = (await res.json()) as Cabang[];`. Itu janji, bukan jaminan (lihat poin 1).

## 9. `import type`
```ts
import { hitungStatus, type Cabang } from './hitung';
```
Tipe hilang saat runtime. Modifier `type` menegaskan itu (beberapa konfigurasi malah mewajibkannya).

## 10. Membaca error TypeScript
Pesannya bisa bertingkat. Baca **baris pertama** (apa yang salah) dan **baris terakhir** (penyebab sebenarnya). Contoh:
```
Type '"biru"' is not assignable to type 'StatusCabang'.
```
Artinya: nilai `'biru'` nggak termasuk pilihan yang diizinkan `StatusCabang`.

## 11. Migrasi JS → TS secara bertahap
1. **Salin** proyek 2.7: `dashboard-cabang` → `dashboard-cabang-ts`.
2. `npm install -D typescript`, buat `tsconfig.json` di atas.
3. Ganti ekstensi `.js` → `.ts`, **mulai dari file "daun"** (yang nggak mengimpor file lain, misal fungsi hitung), lalu naik ke file yang memakainya.
4. Ubah `index.html`: `<script type="module" src="/src/main.ts">`.
5. Jalankan `npx tsc --noEmit`, perbaiki error satu per satu. **Tanpa `any`, tanpa `@ts-ignore`.**
6. Jalankan tes.
Kalau `tsc` mengeluh soal `import` file `.css` atau gambar bawaan template, hapus import itu (atau hapus kode template-nya).

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
