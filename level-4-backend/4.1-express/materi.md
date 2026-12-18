# 4.1: Node.js & Express

**Outcome:** lu bisa bikin server API dengan Express + TypeScript: routing, middleware, penanganan error yang nggak membocorkan rahasia, dan konfigurasi lewat environment variable.

## 1. Server itu program yang nunggu request
Di Level 2 lu jadi **klien** (`fetch`). Sekarang lu bikin **server**: program yang terus jalan, menunggu request, lalu mengirim response.
Node punya modul `node:http`, tapi menulis routing pakai `if (req.url === ...)` cepat berantakan. **Express** adalah library kecil di atas `node:http` yang memberi routing dan middleware. Sudah lama dipakai, stabil, dan banyak ditemui di lowongan.

## 2. Pisahkan `app` dan `server`
```ts
// app.ts — bikin aplikasinya (bisa dites tanpa membuka port)
import express from 'express';
import type { Express } from 'express';

export function buatApp(): Express {
  const app = express();
  app.get('/api/kesehatan', (req, res) => {
    res.json({ status: 'ok' });
  });
  return app;
}
```
```ts
// server.ts — menyalakan app di port tertentu
import { buatApp } from './app.ts';
buatApp().listen(3000, () => console.log('API jalan di http://localhost:3000'));
```
Kenapa dipisah? Tes bisa memanggil `buatApp()` berkali-kali, tiap kali **app baru yang bersih**, di port acak. Pola "fungsi pembuat" (*factory*) ini bakal lu pakai sampai Level 6.
Jalankan: `node --watch server.ts` (`--watch` = restart otomatis saat file berubah).

## 3. Routing: method + path
```ts
app.get('/api/cabang/:kode', (req, res) => {
  const kode = req.params.kode;          // dari path: /api/cabang/JKT-01
  const halaman = req.query.halaman;     // dari query string: ?halaman=2 (selalu string atau undefined)
  res.status(200).json({ kode, halaman });
});
```
- `req.params` = bagian path yang diawali `:`.
- `req.query` = query string. **Nilainya string** (atau array kalau kuncinya muncul dua kali). `'2'` bukan `2`.
- `res.json(objek)` = kirim JSON. `res.status(404).json(...)` = atur status dulu.
- Setelah kirim response, **jangan kirim lagi**. Pakai `return res.status(404).json(...)` supaya fungsi berhenti.

## 4. Middleware: fungsi di tengah jalan
Middleware adalah fungsi `(req, res, next)` yang dijalankan **berurutan** sesuai urutan `app.use(...)`. Ia bisa membaca/mengubah `req`/`res`, lalu memanggil `next()` buat lanjut ke berikutnya, atau langsung mengirim response.
```ts
import type { Request, Response, NextFunction } from 'express';

function catatRequest(req: Request, res: Response, next: NextFunction) {
  console.log(req.method, req.path);
  next();                   // lupa next() → request menggantung selamanya
}
app.use(catatRequest);      // berlaku untuk semua rute DI BAWAHNYA
app.use(express.json());    // baca body JSON → req.body
```
**Urutan itu penting.** Middleware yang didaftarkan setelah sebuah rute nggak akan dijalankan untuk rute itu (kalau rutenya sudah mengirim response).

## 5. Router: kelompokkan rute
```ts
const rutecabang = express.Router();
rutecabang.get('/', ...);          // GET /api/cabang
rutecabang.get('/:kode', ...);     // GET /api/cabang/JKT-01
app.use('/api/cabang', rutecabang);
```

## 6. Error handling
Di Express 5, error yang dilempar di handler (termasuk dari fungsi `async` yang gagal) otomatis diteruskan ke **error middleware**: middleware dengan **empat** parameter, didaftarkan **paling akhir**.
```ts
// 404: tidak ada rute yang cocok (taruh setelah semua rute)
app.use((req, res) => {
  res.status(404).json({ error: 'Rute tidak ditemukan' });
});

// 500: error tak terduga (wajib 4 parameter, walau `next` nggak dipakai)
app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
  console.error(err);                                        // detail untuk developer (log server)
  res.status(500).json({ error: 'Terjadi kesalahan di server' });  // pesan umum untuk klien
});
```
**Jangan kirim `err.message` atau stack trace ke klien.** Isinya bisa membocorkan nama tabel, path file, atau query. Detail cukup di log server.

`express.json()` melempar error berstatus 400 kalau body-nya bukan JSON valid. Error handler lu bisa mengenalinya:
```ts
const status = (err as { status?: number }).status;
if (status === 400) return res.status(400).json({ error: 'Body bukan JSON valid' });
```

## 7. Konfigurasi lewat environment variable
Port, URL database, dan rahasia **jangan ditulis di kode**. Ambil dari environment (ingat 3.3):
```bash
# .env (JANGAN di-commit)
PORT=3000
DATABASE_URL=postgresql://user:pass@localhost:5432/simoncab
```
```bash
node --env-file=.env server.ts      # Node membaca .env ke process.env (fitur bawaan Node)
```
Semua nilai di `process.env` itu **string** (atau `undefined`). Validasi dan ubah tipenya **sekali** di satu tempat saat start, lalu pakai objek config yang sudah rapi:
```ts
export function bacaConfig(env: Record<string, string | undefined>) {
  const port = Number(env.PORT ?? 3000);
  if (!Number.isInteger(port)) throw new Error('PORT tidak valid');
  return { port };
}
```
Commit `.env.example` (nama variabel + contoh nilai palsu) supaya orang lain tahu apa yang harus diisi.

## 8. Tipe di Express
`Request<{ kode: string }>` memberi tipe untuk `req.params`. Biasanya TypeScript sudah menebak tipe parameter handler, jadi lu cuma perlu menulis tipe untuk fungsi yang lu pisah sendiri (seperti middleware di poin 4).

## 9. Coba manual
Selain tes, coba dengan alat sungguhan: buka `http://localhost:3000/api/kesehatan` di browser, atau pakai `curl`:
```bash
curl -i http://localhost:3000/api/halo?nama=Budi
curl -i -X POST http://localhost:3000/api/gema -H "Content-Type: application/json" -d "{\"a\":1}"
```
(`-i` menampilkan status dan header.) Ekstensi VS Code seperti REST Client atau Thunder Client juga enak dipakai.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
