# Latihan 4.1

Semua file TypeScript. Ingat tiga aturan di README level: import lokal pakai `.ts`, import tipe pakai `import type`, tanpa `enum`. Tanpa `any`.

## Soal 1: `app.ts`
Export `function buatApp(): Express`. Tiap panggilan menghasilkan app baru. Isinya:

1. **Middleware `X-Request-Id`** (paling atas): tiap response punya header `X-Request-Id`. Kalau request sudah membawa header `X-Request-Id`, pakai nilai itu; kalau nggak, buat baru dengan `crypto.randomUUID()` (dari `node:crypto`).
2. `express.json()` untuk membaca body JSON.
3. `GET /api/kesehatan` → `200` `{ "status": "ok" }`.
4. `GET /api/halo?nama=Budi` → `{ "pesan": "Halo, Budi!" }`. Spasi di awal/akhir nama dibuang. Kalau `nama` nggak ada atau kosong → `{ "pesan": "Halo, tamu!" }`.
5. `GET /api/cabang` → array data di bawah.
   `GET /api/cabang/:kode` → satu cabang. Kode **nggak peka huruf besar/kecil** (`jkt-01` = `JKT-01`). Nggak ada → `404` `{ "error": "Cabang tidak ditemukan" }`.
   ```ts
   const DATA_CABANG = [
     { kode: 'JKT-01', nama: 'Cabang Pusat', kota: 'Jakarta' },
     { kode: 'BDG-01', nama: 'Cabang Dago', kota: 'Bandung' },
     { kode: 'SBY-01', nama: 'Cabang Tunjungan', kota: 'Surabaya' },
   ];
   ```
6. `POST /api/gema` → `200` `{ "diterima": <body yang dikirim> }`.
7. `GET /api/rusak` → handler-nya `throw new Error('rahasia internal: koneksi db gagal')`.
   `GET /api/rusak-async` → handler `async` yang melempar error yang sama setelah `await` sesuatu.
8. **404 handler**: rute lain → `404` `{ "error": "Rute tidak ditemukan" }`.
9. **Error handler**:
   - Body bukan JSON valid → `400` `{ "error": "Body bukan JSON valid" }`.
   - Error lain → `500` `{ "error": "Terjadi kesalahan di server" }`. Response **nggak boleh** memuat pesan error asli. Boleh `console.error` di server.

## Soal 2: `config.ts`
Export `function bacaConfig(env: Record<string, string | undefined>)` yang mengembalikan:
```ts
{ port: number; nodeEnv: 'development' | 'production' | 'test'; databaseUrl: string | null }
```
- `PORT`: default `3000`. Harus bilangan bulat 1 sampai 65535, selain itu lempar `Error('PORT tidak valid')`.
- `NODE_ENV`: default `'development'`. Selain tiga nilai di atas → `Error('NODE_ENV tidak valid')`.
- `DATABASE_URL`: kalau nggak ada → `null`, **kecuali** di `production` → `Error('DATABASE_URL wajib di production')`.

## Soal 3: `server.ts` dan `.env.example`
- `server.ts`: baca config pakai `bacaConfig(process.env)`, lalu `buatApp().listen(config.port, ...)`.
- `.env.example`: berisi `PORT=`, `NODE_ENV=`, dan `DATABASE_URL=` dengan contoh nilai **palsu**.
- Jalankan: `node --watch --env-file=.env server.ts` (bikin `.env` sendiri dari contoh). Coba semua rute pakai browser atau `curl`.

## Tes
Dari folder `latihan` (sudah `npm install` di `level-4-backend`?):
```
node test_4_1.js
```
Cek tipe: dari folder `level-4-backend`, `npm run cek-tipe`.
