# Latihan 4.7

> Aturan AI: logika hak akses di modul ini **lu tulis sendiri**.

Supaya fokus ke otorisasi, autentikasi di latihan ini disederhanakan: token **Bearer** yang sudah dipetakan ke user (`Authorization: Bearer token-admin`). Di proyek, ganti dengan sesi dari 4.6.
Format error sama seperti 4.5: `{ "error": { "kode", "pesan" } }`.

## Soal 1: `kebijakan.ts`
```ts
export type Peran = 'ADMIN_PUSAT' | 'ANALIS_PUSAT' | 'KEPALA_CABANG';
export type Aksi = 'baca' | 'buat' | 'ubah' | 'hapus';
export interface Aktor { id: number; peran: Peran; cabangId: number | null }

export function boleh(aktor: Aktor, aksi: Aksi, laporan: { cabangId: number }): boolean
```
Sesuai tabel RBAC di materi poin 2. Kepala cabang yang `cabangId`-nya `null` (data rusak) nggak boleh apa pun.

## Soal 2: `app.ts`
```ts
export interface Laporan { id: number; cabangId: number; tanggal: string; omzet: number }
export interface OpsiApp {
  pengguna: Aktor[];                 // dari kebijakan.ts
  token: Record<string, number>;     // token → id pengguna
  laporanAwal: Laporan[];
}
export function buatApp(opsi: OpsiApp): Express
```
Data di memori (salin `laporanAwal`). Audit log juga di memori.

| Endpoint | Aturan |
|---|---|
| (semua) | Tanpa header `Authorization: Bearer <token>` yang dikenal → `401 BELUM_LOGIN` |
| `GET /api/laporan` | Daftar laporan yang **boleh dibaca** aktor, urut `id`. Kepala cabang hanya cabangnya, walau mengirim `?cabangId=` lain. Admin/analis boleh filter `?cabangId=` |
| `GET /api/laporan/:id` | Nggak ada **atau** nggak boleh dibaca → `404 TIDAK_DITEMUKAN` |
| `POST /api/laporan` | Body `{ cabangId, tanggal, omzet }`. Tipe salah → `400 VALIDASI_GAGAL`. Nggak boleh `buat` untuk `cabangId` itu → `403 DILARANG`. Sukses → `201` + laporan baru (id = maks + 1). Audit `BUAT` |
| `PATCH /api/laporan/:id` | Body hanya boleh berisi `omzet` (bilangan bulat ≥ 0). Field lain (misal `cabangId`, `tanggal`) → `400 VALIDASI_GAGAL`. Nggak boleh dibaca → `404`. Boleh dibaca tapi nggak boleh `ubah` → `403 DILARANG`. Sukses → `200`. Audit `UBAH` |
| `DELETE /api/laporan/:id` | Nggak boleh dibaca → `404`. Nggak boleh `hapus` → `403`. Sukses → `204`. Audit `HAPUS` |
| `GET /api/audit-log` | Hanya `ADMIN_PUSAT` (lainnya `403 DILARANG`). Array semua entri, urut waktu dicatat |

Bentuk entri audit log:
```json
{ "aktorId": 2, "aksi": "UBAH", "entitas": "laporan", "entitasId": 17,
  "sebelum": { ...laporan lama } , "sesudah": { ...laporan baru }, "waktu": "<ISO string>" }
```
`BUAT` → `sebelum: null`. `HAPUS` → `sesudah: null`.

Pesan error bebas, tapi `kode` harus persis: `BELUM_LOGIN`, `TIDAK_DITEMUKAN`, `DILARANG`, `VALIDASI_GAGAL`.

## Tes
```
node test_4_7.js
```
