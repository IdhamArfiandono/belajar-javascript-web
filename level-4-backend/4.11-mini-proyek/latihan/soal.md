# Kontrak API Inventaris Cabang (4.11)

Kerjakan di folder **`latihan/inventaris/`** (disarankan sekaligus jadi repo Git sendiri, lalu push ke GitHub).

## Yang dites otomatis
Tes memuat:
- `src/password.ts` → `hashPassword(password)` (seperti 4.6),
- `src/repo-memori.ts` → `buatRepoMemori(seed)`,
- `src/app.ts` → `buatApp({ repo, sekarang? })`.

Bentuk `seed` yang dikirim tes ke `buatRepoMemori`:
```ts
{
  cabang:   { id: number; kode: string; nama: string }[];
  pengguna: { id: number; email: string; nama: string; passwordHash: string;
              peran: 'ADMIN_PUSAT' | 'ANALIS_PUSAT' | 'KEPALA_CABANG'; cabangId: number | null }[];
  barang:   { id: number; cabangId: number; sku: string; nama: string; stok: number; stokMinimum: number }[];
}
```
`buatRepoMemori` boleh sinkron atau `async`.

## Format umum
- Semua body JSON. Error: `{ "error": { "kode": "...", "pesan": "..." } }`.
- Kode error: `VALIDASI_GAGAL` (400), `JSON_RUSAK` (400), `BELUM_LOGIN` (401), `LOGIN_GAGAL` (401), `DILARANG` (403), `TIDAK_DITEMUKAN` (404), `KONFLIK` (409), `STOK_TIDAK_CUKUP` (409).
- Bentuk barang di response: `{ id, cabangId, sku, nama, stok, stokMinimum, kritis }` dengan `kritis = stok <= stokMinimum`.
- Data yang **nggak boleh dibaca** aktor → `404` (bukan `403`).

## Autentikasi (sesi cookie, seperti 4.6)
| Endpoint | Perilaku |
|---|---|
| `POST /api/auth/login` `{ email, password }` | `200` `{ id, email, nama, peran, cabangId }` + cookie `sid` (`HttpOnly`, `SameSite=Lax`). Gagal → `401 LOGIN_GAGAL`. Body salah → `400` |
| `GET /api/auth/me` | `200` user, atau `401 BELUM_LOGIN` |
| `POST /api/auth/logout` | hapus sesi + cookie, `204` |
Semua endpoint `/api/barang...` tanpa sesi → `401 BELUM_LOGIN`.

## Barang
| Endpoint | Perilaku |
|---|---|
| `GET /api/barang` | Query: `cabangId`, `stokKritis=true`, `q` (cari di `nama`/`sku`, nggak peka huruf besar/kecil), `page` (default 1), `limit` (default 20, maks 100). Kepala cabang **selalu** hanya cabangnya. Urut `id`. Response `{ data, meta: { page, limit, total } }`. Query salah → `400` |
| `GET /api/barang/:id` | barang, atau `404` |
| `POST /api/barang` `{ cabangId, sku, nama, stokMinimum }` | `201` + barang (`stok: 0`). `sku` & `nama` wajib (di-trim, nggak kosong), `stokMinimum` bulat ≥ 0. `sku` sudah ada di cabang yang sama (nggak peka huruf besar/kecil) → `409 KONFLIK`. Nggak boleh buat di cabang itu → `403` |
| `PATCH /api/barang/:id` `{ nama?, stokMinimum? }` | `200` + barang. Field lain (`stok`, `sku`, `cabangId`, ...) → `400`. Nggak terlihat → `404`. Terlihat tapi nggak boleh ubah → `403` |
| `DELETE /api/barang/:id` | hanya admin → `204`. Kepala cabangnya sendiri/analis → `403`. Nggak terlihat → `404` |

## Mutasi stok
| Endpoint | Perilaku |
|---|---|
| `POST /api/barang/:id/mutasi` `{ jenis: 'MASUK' \| 'KELUAR', jumlah, catatan? }` | `jumlah` bulat > 0. Sukses → `201` `{ mutasi: { id, barangId, jenis, jumlah, catatan, olehId, waktu }, stok: <stok baru> }`. `KELUAR` melebihi stok → `409 STOK_TIDAK_CUKUP` dan stok **nggak berubah**. Nggak terlihat → `404`. Analis → `403` |
| `GET /api/barang/:id/mutasi` | daftar mutasi barang itu, urut `id`. Nggak terlihat → `404` |
`waktu` = ISO string dari `sekarang()` (default `Date.now`). `catatan` kosong → `null`.

## Syarat proyek (dicek tes)
1. File TypeScript di `src/` tanpa `any` dan tanpa `@ts-ignore`.
2. Folder `tes/` berisi tes lu sendiri (`*.test.ts`), total **minimal 10** `test(...)`/`it(...)`, dan semuanya **lulus** (`node --test tes/*.test.ts` dari folder `inventaris`).
3. `README.md` dengan judul bagian (`##`) yang memuat kata: **Cara menjalankan**, **Endpoint**, **Peran**, **Keputusan desain**.
4. `Dockerfile`, `compose.yaml` (service `db` postgres dengan healthcheck, service app dengan `depends_on` `service_healthy`), `.env.example`, `.gitignore` (berisi `.env` dan `node_modules`).
5. `prisma/schema.prisma` (atau folder `migrasi/` berisi file `.sql`) untuk PostgreSQL.

## Syarat gerbang yang dicek tutor (manual)
- `docker compose up` menyalakan app + PostgreSQL, dan lu demo login + catat mutasi lewat `curl` atau REST client.
- Repo di GitHub, riwayat commit rapi.
- Checkpoint 4.11 lolos.

## Tes
```
node test_4_11.js
```
