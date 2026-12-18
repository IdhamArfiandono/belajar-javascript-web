# Latihan 5.6

## Soal 1: `data-grafik.ts`
```ts
export type Status = 'hijau' | 'kuning' | 'merah';
export const WARNA_STATUS: Record<Status, string> = { hijau: '#16a34a', kuning: '#ca8a04', merah: '#dc2626' };

export function isiTanggalKosong(
  laporan: { tanggal: string; omzet: number }[], dari: string, sampai: string,
): { tanggal: string; omzet: number }[]
```
Satu item per hari dari `dari` sampai `sampai` (inklusif, urut naik). Hari tanpa laporan → `omzet: 0`. Laporan di tanggal yang sama dijumlahkan. Laporan di luar rentang diabaikan. Hitung tanggal pakai UTC (`Date.UTC`) supaya nggak kena zona waktu.

```ts
export function ringkasStatus(daftar: { status: Status }[]): { status: Status; jumlah: number; warna: string }[]
```
Selalu 3 item berurutan `hijau`, `kuning`, `merah` (jumlah 0 juga tetap ada), warna dari `WARNA_STATUS`.

```ts
export function keMarker(daftar: { kode: string; nama: string; lat: number | null; lng: number | null; status: Status }[]):
  { id: string; posisi: [number, number]; warna: string; label: string }[]
```
`label` = `"Cabang Pusat (merah)"`. **Lewati** cabang yang `lat`/`lng`-nya `null`, bukan angka valid, atau di luar rentang (lat −90..90, lng −180..180).

## Soal 2: `tabel.ts`
```ts
export type Arah = 'naik' | 'turun';
export function urutkan<T>(daftar: T[], kolom: keyof T, arah: Arah): T[]
export function arahBerikut(kolomAktif: string | null, arahAktif: Arah, kolomDiklik: string): Arah
```
**`urutkan`**: mengembalikan array **baru** (jangan ubah aslinya). Angka dibanding sebagai angka, teks pakai `localeCompare('id')`. Nilai `null`/`undefined` **selalu di akhir** (naik maupun turun). Yang nilainya sama tetap dalam urutan asal (*stable*).
**`arahBerikut`**: klik kolom yang sama → balik arah. Klik kolom lain → `'naik'`.

## Soal 3: `TabelCabang.tsx`
```ts
export function TabelCabang({ daftar, urut }: {
  daftar: { kode: string; nama: string; kota: string; omzet: number | null; status: Status }[];
  urut: { kolom: 'nama' | 'kota' | 'omzet'; arah: Arah } | null;
})
```
```html
<table>
  <caption>Daftar cabang</caption>
  <thead><tr>
    <th scope="col" aria-sort="ascending"><button type="button">Nama</button></th>
    <th scope="col" aria-sort="none"><button type="button">Kota</button></th>
    <th scope="col" aria-sort="none"><button type="button">Omzet</button></th>
    <th scope="col">Status</th>
  </tr></thead>
  <tbody>
    <tr><td>Cabang Pusat</td><td>Jakarta</td><td>2.500.000</td><td><span class="status status-hijau">hijau</span></td></tr>
  </tbody>
</table>
```
- `aria-sort`: `ascending` (naik), `descending` (turun), `none` (kolom lain / `urut` null).
- Baris diurutkan dengan `urutkan` (kalau `urut` null, urutan asli). key = kode.
- Omzet diformat `new Intl.NumberFormat('id-ID').format(...)`; `null` → `-`.
- Status ditulis sebagai **teks** (bukan cuma warna).

## Soal 4 (manual)
Di proyek Vite lu: pasang Tailwind, Recharts, dan react-leaflet. Buat halaman dashboard kecil: tabel (klik header untuk sortir pakai `arahBerikut`), chart garis 14 hari dari `isiTanggalKosong`, chart batang dari `ringkasStatus`, dan peta dari `keMarker`. Cek Lighthouse Accessibility.

## Tes
```
node test_5_6.js
```
