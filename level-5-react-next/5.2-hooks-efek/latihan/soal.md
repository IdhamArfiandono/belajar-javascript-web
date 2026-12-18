# Latihan 5.2

TypeScript, tanpa `any`.

## Soal 1: `debounce.ts` (tanpa React)
```ts
export function buatDebounce<A extends unknown[]>(fn: (...args: A) => void, ms: number): {
  panggil(...args: A): void;   // tunda pemanggilan fn; kalau dipanggil lagi sebelum ms lewat, timer diulang dari awal
  batal(): void;               // batalkan pemanggilan yang masih menunggu
}
```
`fn` dipanggil **sekali** dengan argumen **terakhir**, `ms` milidetik setelah `panggil` terakhir.

## Soal 2: `useDebounce.ts`
`export function useDebounce<T>(nilai: T, ms: number): T` seperti materi poin 5: `useState` + `useEffect` dengan **cleanup** `clearTimeout`, dependency `[nilai, ms]`.

## Soal 3: `muatJson.ts`
```ts
export async function muatJson<T>(url: string, signal?: AbortSignal): Promise<T>
// fetch(url, { signal }); status bukan 2xx → lempar Error(`HTTP ${status}`); sukses → JSON
export function apakahDibatalkan(err: unknown): boolean
// true kalau err adalah error dengan name 'AbortError'
```

## Soal 4: `CariCabang.tsx` (tanpa efek!)
`export function CariCabang({ daftar, kata }: { daftar: { kode: string; nama: string }[]; kata: string })`
Hitung hasil filter **saat render** (nama mengandung `kata`, nggak peka huruf besar/kecil, `kata` di-trim; kata kosong = semua):
```html
<div class="cari-cabang">
  <p class="jumlah">2 dari 5 cabang</p>
  <ul><li>Cabang Pusat</li><li>Cabang Kemang</li></ul>
</div>
```
Kalau hasilnya kosong, ganti `<ul>` dengan `<p class="kosong">Tidak ada cabang yang cocok</p>`.
**Nggak boleh** memakai `useEffect` atau `useState` (ini data turunan).

## Soal 5: `PanelCabang.tsx` (efek + AbortController)
`export function PanelCabang({ kota }: { kota: string })`:
- State `status`: `'memuat' | 'sukses' | 'error'` (awal `'memuat'`), dan `data`.
- `useEffect` dengan dependency `[kota]` yang memanggil `muatJson('/api/cabang?kota=' + encodeURIComponent(kota), signal)` memakai `new AbortController()`, dan cleanup-nya memanggil `.abort()`. Error karena dibatalkan diabaikan (pakai `apakahDibatalkan`).
- Tampilan:
  - memuat → `<p role="status">Memuat...</p>`
  - error → `<p role="alert">Gagal memuat cabang</p>`
  - sukses → `<ul>` berisi `<li>{nama}</li>` per cabang (key = kode).

Tes merender komponen di server, di mana efek **nggak** jalan, jadi yang terlihat adalah kondisi awal (`Memuat...`). Perilaku sesudahnya lu cek sendiri di browser (Network tab: ganti kota cepat-cepat, request lama harus berstatus *canceled*).

## Tes
```
node test_5_2.js
```
