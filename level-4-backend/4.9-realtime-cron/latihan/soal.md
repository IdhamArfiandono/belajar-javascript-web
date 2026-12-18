# Latihan 4.9

## Soal 1: `status.ts` (fungsi murni, kandidat tes terbaik di P1)
Export:
```ts
export type StatusCabang = 'MERAH' | 'KUNING' | 'HIJAU' | 'MENUNGGU';
export function tanggalWib(d: Date): string                 // 'YYYY-MM-DD' menurut WIB
export function batasWaktu(tanggal: string, jam?: number): Date   // default jam 21 WIB, hasil dalam Date (UTC)
export function hitungStatusCabang(input: {
  laporan: { omzet: number; dikirimPada: Date } | null;
  targetBulanan: number;
  tanggal: string;          // tanggal laporan (WIB), 'YYYY-MM-DD'
  sekarang: Date;
  batasJam?: number;        // default 21
}): StatusCabang
```
Aturan status di materi poin 7. Detail:
- Belum lapor: `MERAH` kalau `sekarang` **lewat** batas (`sekarang > batas`), selain itu `MENUNGGU`.
- Terlambat = `dikirimPada > batas` (tepat jam 21:00:00 masih tepat waktu).
- Capaian dihitung dari rasio asli (jangan dibulatkan dulu). Batas: `< 0,7` merah, `< 0,9` kuning.

## Soal 2: `sistem.ts` (SSE + job idempoten)
```ts
export function buatSistem(opsi: {
  cabang: { id: number; kode: string }[];
  sekarang?: () => Date;       // default () => new Date()
}): { app: Express; cekTerlambat(): number }
```
Semua data di memori.

- `POST /api/laporan` body `{ cabangId }` → catat bahwa cabang itu sudah lapor untuk **tanggal WIB hari ini** (`tanggalWib(sekarang())`). `201`.
- **`cekTerlambat()`**: kalau `sekarang()` sudah lewat batas 21:00 WIB untuk tanggal WIB hari ini, buat notifikasi untuk tiap cabang yang **belum** lapor hari itu, lalu kirim ke semua klien SSE. Urutan pembuatan notifikasi mengikuti urutan `opsi.cabang`. Kembalikan **jumlah notifikasi baru**. Sebelum batas → `0`. **Idempoten**: dipanggil lagi nggak membuat notifikasi dobel.
- Bentuk notifikasi:
  ```json
  { "id": 1, "jenis": "TELAT_LAPOR", "cabangId": 2, "tanggal": "2026-11-05",
    "pesan": "Cabang BDG-01 belum lapor 2026-11-05", "dibaca": false }
  ```
- `GET /api/notifikasi` → semua notifikasi, urut `id`.
- `PATCH /api/notifikasi/:id/baca` → set `dibaca: true`, balas notifikasinya. Nggak ada → `404`.
- `GET /api/notifikasi/stream` → SSE:
  - header `Content-Type: text/event-stream` dan `Cache-Control: no-cache`,
  - langsung kirim komentar `: terhubung\n\n`,
  - tiap notifikasi baru: `event: notifikasi\ndata: <JSON notifikasi>\n\n`,
  - hapus klien saat koneksi ditutup.

## Soal 3 (manual): `server.ts`
Nyalakan sistem dengan beberapa cabang contoh, panggil `cekTerlambat()` tiap menit pakai `setInterval`, dan buka `/api/notifikasi/stream` di browser (atau `curl -N http://localhost:3000/api/notifikasi/stream`). Supaya nggak nunggu jam 21:00, ubah `batasJam` sementara atau isi `sekarang` dengan jam palsu.

## Tes
```
node test_4_9.js
```
