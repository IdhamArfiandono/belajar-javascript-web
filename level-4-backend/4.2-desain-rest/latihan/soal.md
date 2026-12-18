# Latihan 4.2

## Soal 1: `app.ts` (CRUD cabang)
Export:
```ts
export interface Cabang { id: number; kode: string; nama: string; kota: string; aktif: boolean }
export function buatApp(dataAwal: Cabang[] = []): Express
```
Data disimpan **di memori** (array di dalam `buatApp`, salinan dari `dataAwal`). Tiap `buatApp()` punya datanya sendiri. `id` baru = id terbesar + 1 (atau 1 kalau kosong).

### `GET /api/cabang`
Query (semuanya opsional):
| Query | Aturan | Salah → |
|---|---|---|
| `kota` | sama persis, **nggak peka huruf besar/kecil** | |
| `aktif` | `true` atau `false` | `400` |
| `sort` | `id`, `kode`, `nama`, `kota`, boleh diawali `-` (turun). Default `id` | `400` |
| `page` | bilangan bulat ≥ 1. Default 1 | `400` |
| `limit` | bilangan bulat 1 sampai 50. Default 10 | `400` |

Urutan proses: filter → sort → potong. Response `200`:
```json
{ "data": [ ... ], "meta": { "page": 1, "limit": 10, "total": 23, "totalHalaman": 3 } }
```
`total` = jumlah setelah filter. `totalHalaman` = `Math.ceil(total / limit)`. Halaman di luar jangkauan → `data: []` (bukan error).
Semua error 400 di endpoint ini: `{ "error": "Query tidak valid" }`.

### `GET /api/cabang/:id`
- `id` bukan bilangan bulat positif → `400` `{ "error": "id tidak valid" }`.
- Nggak ada → `404` `{ "error": "Cabang tidak ditemukan" }`.

### `POST /api/cabang`
- Body `{ kode, nama, kota, aktif? }`. `kode`, `nama`, `kota` wajib string yang nggak kosong (setelah di-trim) → kalau nggak: `400` `{ "error": "kode, nama, dan kota wajib diisi" }`. `aktif` kalau ada wajib boolean (kalau bukan → `400` dengan pesan yang sama). Default `aktif: true`.
- Simpan `kode` dalam huruf besar dan semua teks sudah di-trim.
- `kode` sudah dipakai (nggak peka huruf besar/kecil) → `409` `{ "error": "Kode cabang sudah dipakai" }`.
- Sukses → `201`, header `Location: /api/cabang/<id>`, body = cabang baru.

### `PATCH /api/cabang/:id`
- Boleh mengubah `nama`, `kota`, `aktif` (sebagian saja juga boleh).
- Body memuat `id` atau `kode` → `400` `{ "error": "kode dan id tidak boleh diubah" }`.
- Tipe salah (`nama` kosong, `aktif` bukan boolean, dll) → `400` `{ "error": "Data tidak valid" }`.
- `id` tidak valid → `400`, nggak ada → `404` (pesan sama seperti GET).
- Sukses → `200` + cabang setelah diubah.

### `DELETE /api/cabang/:id`
- Sukses → `204` tanpa body. Nggak ada → `404`. `id` tidak valid → `400`.

### Lain-lain
404 handler dan error handler JSON seperti 4.1 (`Rute tidak ditemukan`, `Body bukan JSON valid`, `Terjadi kesalahan di server`).

## Soal 2: `openapi.json`
Dokumentasikan API di atas dalam OpenAPI 3 (format JSON). Minimal:
- `openapi` (versi `3.x.x`), `info.title`, `info.version`.
- `paths["/api/cabang"]` dengan `get` dan `post`; `paths["/api/cabang/{id}"]` dengan `get`, `patch`, `delete`.
- Tiap operasi punya `summary` dan `responses` berisi **semua** status yang mungkin dari soal 1 (misal `post`: `201`, `400`, `409`).
- `get /api/cabang` punya `parameters` untuk `kota`, `aktif`, `sort`, `page`, `limit` (`"in": "query"`).
- `components.schemas.Cabang` dengan properti `id`, `kode`, `nama`, `kota`, `aktif`.

Tempel ke editor.swagger.io dan pastikan nggak ada error merah.

## Tes
```
node test_4_2.js
```
