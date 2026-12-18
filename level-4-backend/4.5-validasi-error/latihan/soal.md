# Latihan 4.5

## Soal 1: `skema.ts`
Export dua skema Zod:

**`skemaLaporan`** (body laporan harian):
| Field | Aturan |
|---|---|
| `cabangId` | bilangan bulat > 0 |
| `tanggal` | string `YYYY-MM-DD` **dan** tanggalnya benar-benar ada (`2026-02-30` ditolak) |
| `omzet` | bilangan bulat ≥ 0 |
| `transaksi` | bilangan bulat ≥ 0 |
| `stafHadir` | bilangan bulat 0 sampai 100 |
| `catatan` | opsional, string, di-trim, maksimal 500 karakter |
Field lain (misal `id`, `dibuatOleh`) **dibuang** dari hasil (perilaku bawaan `z.object`).

**`skemaQueryLaporan`** (query string `GET /api/laporan`):
| Field | Aturan |
|---|---|
| `page` | angka bulat ≥ 1, default 1 (pakai `z.coerce`) |
| `limit` | angka bulat 1 sampai 50, default 10 |
| `cabangId` | opsional, angka bulat > 0 |

Petunjuk cek tanggal ada: `` new Date(`${s}T00:00:00Z`) `` lalu bandingkan `toISOString().slice(0, 10)` dengan `s`.

## Soal 2: `app.ts`
Export `class AppError` (lihat materi poin 6) dan `function buatApp(opsi: { logger: Logger }): Express` dengan:
```ts
export interface Logger {
  info(data: Record<string, unknown>): void;
  error(data: Record<string, unknown>): void;
}
```
Semua error berbentuk `{ "error": { "kode", "pesan", "detail"? } }`.

1. Middleware `X-Request-Id` seperti 4.1.
2. **Log tiap request** setelah selesai: `logger.info({ id, metode, path, status, durasiMs })` (`id` = request id, `durasiMs` angka).
3. `POST /api/laporan`: validasi body pakai `skemaLaporan`.
   - Gagal → `400`, `kode: 'VALIDASI_GAGAL'`, `pesan: 'Data tidak valid'`, `detail`: array `{ field, pesan }` dengan `field` = `issue.path.join('.')`. Satu issue = satu item.
   - Sudah ada laporan dengan `cabangId` + `tanggal` sama → `409`, `kode: 'KONFLIK'`, `pesan: 'Laporan untuk cabang dan tanggal ini sudah ada'`.
   - Sukses → `201`, body = **data hasil parse** + `id` (1, 2, 3, ...). Data disimpan di memori.
4. `GET /api/laporan`: validasi query pakai `skemaQueryLaporan` (gagal → `400 VALIDASI_GAGAL`). Filter `cabangId` kalau ada, potong halaman, response `{ data, meta: { page, limit, total } }`.
5. `GET /api/rusak`: `throw new Error('koneksi db putus: password=rahasia')`.
   → `500`, `kode: 'KESALAHAN_SERVER'`, `pesan: 'Terjadi kesalahan di server'`, plus `requestId` (sama dengan header `X-Request-Id`) di dalam objek `error`.
   → panggil `logger.error({ id, pesan: err.message })` (boleh tambah `stack`).
6. Body JSON rusak → `400`, `kode: 'JSON_RUSAK'`, `pesan: 'Body bukan JSON valid'`.
7. Rute lain → `404`, `kode: 'TIDAK_DITEMUKAN'`, `pesan: 'Rute tidak ditemukan'`.

Pesan error bawaan Zod berbeda antar versi, jadi tes hanya mengecek `field`-nya, bukan isi `pesan` per field.

## Tes
```
node test_4_5.js
```
