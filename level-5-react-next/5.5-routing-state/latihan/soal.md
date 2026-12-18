# Latihan 5.5

`daftar-rute.ts` berisi data rute SiMonCab (jangan diedit). Import dari situ: `import { RUTE, type Rute, type Peran } from './daftar-rute';`.

## Soal 1: `rute.ts`
```ts
export interface User { id: number; nama: string; peran: Peran }

export function cocokkanRute(path: string, daftar: Rute[]): { rute: Rute; params: Record<string, string> } | null
export function cekAkses(user: User | null, rute: Rute): 'boleh' | 'ke-login' | 'dilarang'
export function menuUntuk(user: User | null, daftar: Rute[]): Rute[]
```
**`cocokkanRute`**:
- Bandingkan per segmen (`/cabang/7` → `['cabang', '7']`). Segmen pola yang diawali `:` cocok dengan segmen apa pun (nggak kosong) dan masuk `params`.
- Abaikan query string (`?page=2`) dan garis miring di akhir (`/cabang/` = `/cabang`).
- Jumlah segmen harus sama (`/cabang/7/edit` nggak cocok dengan `/cabang/:id`).
- Nilai params di-*decode* (`decodeURIComponent`).
- Ambil rute pertama yang cocok. Nggak ada → `null`.

**`cekAkses`**: rute `publik` → `'boleh'`. Belum login → `'ke-login'`. Ada `peran` dan peran user nggak termasuk → `'dilarang'`. Selain itu `'boleh'`.

**`menuUntuk`**: rute dengan `diMenu: true` yang `cekAkses`-nya `'boleh'`, urutan sesuai daftar. Belum login → array kosong.

## Soal 2: `store.ts`
```ts
export interface Store<T> {
  getState(): T;
  setState(ubah: Partial<T> | ((s: T) => Partial<T>)): void;
  subscribe(dengar: () => void): () => void;      // mengembalikan fungsi untuk berhenti
}
export function buatStore<T extends object>(awal: T): Store<T>
export function useStore<T, P>(store: Store<T>, pilih: (s: T) => P): P   // pakai useSyncExternalStore (3 argumen, lihat materi)
```
- `setState` menggabungkan (*shallow merge*) ke **objek baru** (objek lama nggak diubah).
- Pendengar dipanggil setelah state berubah. Kalau semua nilai yang dikirim **sama** dengan sebelumnya (`Object.is`), state **nggak** diganti dan pendengar **nggak** dipanggil.
- Pendengar yang sudah berhenti nggak dipanggil lagi.

## Soal 3: `Navigasi.tsx`
`export function Navigasi({ user, path }: { user: User | null; path: string })`
- Belum login: `<nav aria-label="Utama"><a href="/login">Masuk</a></nav>`
- Sudah login: `<nav aria-label="Utama"><ul>` + satu `<li><a href="{pola}">{judul}</a></li>` per item dari `menuUntuk(user, RUTE)` + `</ul></nav>`.
- Item aktif diberi `aria-current="page"`. Aktif artinya: rute hasil `cocokkanRute(path)` **sama dengan** item itu, **atau** `path` diawali `pola + '/'` (jadi `/cabang/7` membuat menu Cabang aktif). Dashboard (`/`) hanya aktif kalau rutenya memang `/`.

## Soal 4 (manual)
Di proyek Vite lu, pasang React Router. Buat layout dengan `Navigasi`, rute dari `RUTE`, dan komponen penjaga memakai `cekAkses`. Simpan filter halaman laporan di query string (`?page=2`) dan buktikan bisa di-refresh/bookmark.

## Tes
```
node test_5_5.js
```
