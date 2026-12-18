# 4.5: Validasi (Zod), Format Error Konsisten, Logging

**Outcome:** lu bisa memvalidasi semua input di server dengan skema yang rapi, mengembalikan error dengan format yang sama di semua endpoint, dan mencatat log yang berguna saat ada masalah di produksi.

## 1. Kenapa validasi di server wajib
Validasi di form (Level 2) itu untuk **kenyamanan user**. Validasi di server untuk **keamanan dan kebenaran data**. Siapa pun bisa mengirim request langsung pakai `curl`, melewati form lu.
Validasi manual (`typeof x === 'string' && x.trim() !== ''`) cepat jadi panjang dan nggak konsisten (lu lihat sendiri di 4.2). **Zod** membuat aturan jadi *skema* yang bisa dibaca, dipakai ulang, dan sekaligus menghasilkan tipe TypeScript.

> Contoh di sini memakai API Zod yang umum (`z.object`, `z.string`, `safeParse`). Zod versi 4 punya beberapa nama baru dan pesan error bawaan yang berbeda dari versi 3. Cek zod.dev kalau ada yang nggak cocok.

## 2. Skema dasar
```ts
import { z } from 'zod';

export const skemaCabang = z.object({
  kode: z.string().trim().min(1).max(10),
  nama: z.string().trim().min(1),
  aktif: z.boolean().default(true),
  catatan: z.string().trim().max(500).optional(),
});

export type CabangBaru = z.infer<typeof skemaCabang>;   // tipe TypeScript otomatis dari skema

const hasil = skemaCabang.safeParse(req.body);
if (!hasil.success) {
  console.log(hasil.error.issues);   // [{ path: ['kode'], message: '...', code: '...' }, ...]
} else {
  hasil.data;                         // data yang SUDAH bersih: di-trim, default terisi, tipe benar
}
```
- `safeParse` nggak melempar error; `parse` melempar. Di handler, `safeParse` lebih mudah dikendalikan.
- **Pakai `hasil.data`, bukan `req.body`.** `data` sudah dirapikan dan **field asing dibuang**. Itu melindungi dari *mass assignment*: user mengirim `{ "nama": "X", "peran": "ADMIN_PUSAT" }` lalu kode lu tanpa sadar menyimpan `peran`.

## 3. Aturan yang sering dipakai
```ts
z.number().int().nonnegative()                  // bilangan bulat ≥ 0
z.number().int().min(0).max(100)
z.string().regex(/^\d{4}-\d{2}-\d{2}$/)          // format YYYY-MM-DD
z.enum(['ADMIN_PUSAT', 'ANALIS_PUSAT', 'KEPALA_CABANG'])
z.string().refine((s) => tanggalAda(s), { message: 'Tanggal tidak valid' })   // aturan custom
```
`refine` untuk aturan yang nggak ada bawaannya. Contoh: `'2026-02-30'` cocok dengan regex, tapi tanggalnya nggak ada.

## 4. Query string: `z.coerce`
Semua nilai query string itu **teks**. `z.coerce.number()` mengubah `'2'` jadi `2` dulu baru divalidasi:
```ts
const skemaQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
```
Di Express 5, `req.query` **nggak bisa ditimpa**. Simpan hasil parse di `res.locals.query` atau variabel lokal.

## 5. Middleware validasi yang dipakai ulang
```ts
import type { ZodType } from 'zod';

function validasiBody(skema: ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const hasil = skema.safeParse(req.body);
    if (!hasil.success) {
      return next(new AppError(400, 'VALIDASI_GAGAL', 'Data tidak valid', ubahIssues(hasil.error.issues)));
    }
    req.body = hasil.data;
    next();
  };
}
app.post('/api/laporan', validasiBody(skemaLaporan), (req, res) => { ... });
```
(Nama tipe skema di Zod bisa beda antar versi, misal `ZodType` atau `ZodTypeAny`. Cek dokumentasi versi lu.)

## 6. Format error yang konsisten
Frontend jadi gampang kalau **semua** error berbentuk sama:
```json
{
  "error": {
    "kode": "VALIDASI_GAGAL",
    "pesan": "Data tidak valid",
    "detail": [{ "field": "omzet", "pesan": "Number must be greater than or equal to 0" }]
  }
}
```
- `kode`: konstanta untuk program (frontend bisa `if (kode === 'KONFLIK')`).
- `pesan`: untuk manusia.
- `detail`: opsional, misal per field supaya form bisa menandai input yang salah.

Caranya: bikin kelas error sendiri, lempar dari mana saja, dan **satu** error handler yang mengubahnya jadi JSON:
```ts
export class AppError extends Error {
  status: number;
  kode: string;
  detail?: unknown;
  constructor(status: number, kode: string, pesan: string, detail?: unknown) {
    super(pesan);
    this.status = status;
    this.kode = kode;
    this.detail = detail;
  }
}
// di handler:  throw new AppError(409, 'KONFLIK', 'Laporan untuk cabang dan tanggal ini sudah ada');
```
(Ingat aturan *type stripping*: tulis field kelas seperti di atas, **jangan** `constructor(public status: number)`.)

Error handler: kalau `err instanceof AppError` → pakai status/kode/pesannya. Selain itu → `500` dengan pesan umum, dan **catat detailnya di log**.

## 7. Logging
`console.log('masuk sini')` nggak cukup di produksi. Log yang berguna itu:
- **Terstruktur** (objek/JSON), supaya bisa dicari dan difilter: `{ "level": "info", "metode": "POST", "path": "/api/laporan", "status": 201, "durasiMs": 12 }`.
- **Punya request id** (dari 4.1), supaya satu request bisa dilacak dari log masuk sampai error.
- **Tanpa data sensitif**: jangan log password, token, isi cookie, atau data pribadi lengkap.

Mencatat status dan durasi setelah response selesai:
```ts
app.use((req, res, next) => {
  const mulai = performance.now();
  res.on('finish', () => {
    logger.info({ id: res.get('X-Request-Id'), metode: req.method, path: req.path, status: res.statusCode, durasiMs: Math.round(performance.now() - mulai) });
  });
  next();
});
```
Logger dikirim sebagai **parameter** `buatApp({ logger })`, bukan `console` langsung. Di produksi lu pakai library logger (misal pino, cek dokumentasinya), di tes lu pakai logger palsu yang mencatat ke array. Sama seperti `db` di 4.4.

Response error 500 boleh menyertakan `requestId`: user bisa melaporkannya ke admin, dan admin mencari log dengan id itu.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
