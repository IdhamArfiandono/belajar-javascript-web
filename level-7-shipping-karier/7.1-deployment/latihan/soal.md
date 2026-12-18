# Latihan 7.1

TypeScript dijalankan langsung oleh Node (aturan Level 4: import lokal pakai `.ts`, tanpa `enum`, tanpa `any`).

## Soal 1: `periksa-env.ts`
```ts
export type JenisMasalah = 'HILANG' | 'CONTOH' | 'TERLALU_PENDEK' | 'LOCALHOST' | 'BUKAN_PRODUCTION';
export interface Masalah { nama: string; masalah: JenisMasalah }
export function periksaEnv(env: Record<string, string | undefined>, wajib: string[]): Masalah[]
```
Untuk tiap nama di `wajib` (urut sesuai `wajib`), cek berurutan dan **berhenti di masalah pertama** untuk variabel itu:
1. Nggak ada atau string kosong (setelah trim) → `HILANG`.
2. Nilainya mengandung (nggak peka huruf besar/kecil) `ganti`, `changeme`, `contoh`, `example`, atau `xxx` → `CONTOH`.
3. Nama berakhiran `_SECRET` dan panjang nilainya kurang dari 32 → `TERLALU_PENDEK`.
4. Nama `DATABASE_URL` dan nilainya mengandung `localhost` atau `127.0.0.1` → `LOCALHOST`.

Terakhir (selalu dicek): `env.NODE_ENV` bukan `'production'` → tambahkan `{ nama: 'NODE_ENV', masalah: 'BUKAN_PRODUCTION' }`.
Array kosong = siap produksi.

## Soal 2: `kesehatan.ts`
```ts
export function buatCekKesehatan(opsi: { versi: string; cekDb: () => Promise<unknown>; batasMs?: number }):
  () => Promise<{ status: 'ok' | 'gagal'; versi: string; db: 'ok' | 'gagal' | 'timeout' }>
```
- `cekDb` selesai → `db: 'ok'`, `status: 'ok'`.
- `cekDb` melempar error → `db: 'gagal'`, `status: 'gagal'`.
- `cekDb` belum selesai setelah `batasMs` (default 2000) → `db: 'timeout'`, `status: 'gagal'`, **tanpa menunggu** `cekDb` selesai.
- Bersihkan timer (`clearTimeout`) supaya proses nggak menggantung.
(Petunjuk: `Promise.race` antara `cekDb()` dan Promise timer.)

## Soal 3: `DEPLOY.md` (runbook untuk P1 atau P2 lu)
Judul bagian (`##`) wajib, masing-masing **minimal 25 kata**:
`Prasyarat`, `Variabel lingkungan`, `Langkah deploy`, `Migrasi database`, `Backup dan restore`, `Rollback`, `Cek setelah deploy`.
- `Langkah deploy` berisi minimal satu blok kode (perintah).
- `Variabel lingkungan` menyebut minimal `DATABASE_URL` dan `NODE_ENV`, tanpa nilai rahasia asli.
- `Cek setelah deploy` menyebut endpoint health check lu.

## Soal 4 (manual, untuk gerbang)
Deploy P1 atau P2 lu sungguhan mengikuti `DEPLOY.md`. Pasang `periksaEnv` saat start dan endpoint health check dari `buatCekKesehatan`. Tunjukkan ke tutor: URL HTTPS, response health check, dan satu kali latihan rollback (atau restore backup ke database lain).

## Tes
```
node test_7_1.js
```
