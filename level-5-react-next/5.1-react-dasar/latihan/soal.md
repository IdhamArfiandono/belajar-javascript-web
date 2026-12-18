# Latihan 5.1

Semua file di folder `latihan`. TypeScript, tanpa `any`, tanpa `dangerouslySetInnerHTML`. Atribut dan class di bawah harus **persis** (tes membaca HTML hasil render).

## Soal 1: `logika.ts` (fungsi murni)
```ts
export interface Cabang { kode: string; nama: string; kota: string; omzet: number; target: number; aktif: boolean }
export type Status = 'hijau' | 'kuning' | 'merah';

export function hitungStatus(c: Cabang): Status      // rasio omzet/target: ≥ 0,9 hijau, ≥ 0,7 kuning, sisanya merah
export function persen(c: Cabang): number             // Math.round(omzet / target * 100)
export function langkah(n: number, aksi: 'tambah' | 'kurangi', batas: { min: number; max: number }): number
// tambah/kurangi 1, tapi nggak boleh keluar dari [min, max]
```

## Soal 2: `KartuCabang.tsx`
`export function KartuCabang({ cabang }: { cabang: Cabang })` menghasilkan:
```html
<article class="kartu-cabang status-hijau">
  <h3>Cabang Pusat</h3>
  <p>Jakarta</p>
  <p class="capaian">95%</p>
  <span class="badge">Nonaktif</span>      ← hanya kalau aktif === false
</article>
```
`status-...` dari `hitungStatus`, angka dari `persen`.

## Soal 3: `DaftarCabang.tsx`
`export function DaftarCabang({ daftar, judul }: { daftar: Cabang[]; judul?: string })`:
```html
<section>
  <h2>Daftar Cabang</h2>                     ← pakai judul kalau dikirim
  <ul class="daftar-cabang">
    <li><article class="kartu-cabang ...">...</article></li>   ← satu per cabang, key = kode
  </ul>
  <p class="ringkasan">3 cabang, 1 merah</p>
</section>
```
Kalau `daftar` kosong: ganti `<ul>` dan ringkasan dengan `<p class="kosong">Belum ada cabang</p>`.
Nggak boleh ada peringatan React soal `key`.

## Soal 4: `Penghitung.tsx`
`export function Penghitung({ awal = 0, min = 0, max = 10 }: { awal?: number; min?: number; max?: number })` memakai `useState` dan `langkah`:
```html
<div class="penghitung">
  <button type="button" aria-label="Kurangi">-</button>
  <output>3</output>
  <button type="button" aria-label="Tambah">+</button>
</div>
```
Tombol **Kurangi** `disabled` kalau nilai ≤ `min`, **Tambah** `disabled` kalau nilai ≥ `max`.

## Coba di browser (wajib, dibahas di checkpoint)
Pakai proyek Vite (materi poin 9). Tampilkan `DaftarCabang` dengan 3-4 cabang dan dua `Penghitung`. Klik-klik, buka React DevTools, lihat state berubah.

## Tes
```
node test_5_1.js
```
