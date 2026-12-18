// API Tugas: aplikasi yang BENAR untuk latihan 4.8. Jangan diedit.
// Tugas lu: menulis tes untuk API ini (lihat soal.md). test_4_8.js akan menjalankan tes lu
// ke versi ini (harus lulus) dan ke beberapa versi yang sengaja dirusak (harus gagal).
import express from 'express';
import type { Express, NextFunction, Request, Response } from 'express';

export interface Tugas {
  id: number;
  judul: string;
  selesai: boolean;
  tenggat: string | null;
  pemilikId: number;
}

const TOKEN: Record<string, number> = { 'token-budi': 1, 'token-sari': 2 };

function pemilik(req: Request): number | undefined {
  const [jenis, token] = (req.get('authorization') ?? '').split(' ');
  return jenis === 'Bearer' && token ? TOKEN[token] : undefined;
}

const judulSah = (x: unknown): x is string => typeof x === 'string' && x.trim().length >= 1 && x.trim().length <= 100;
const tanggalSah = (x: unknown) => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x);

export function buatApp(): Express {
  const tugas: Tugas[] = [];
  let idBerikut = 1;
  const app = express();
  app.use(express.json());

  app.use((req, res, next) => {
    const id = pemilik(req);
    if (id === undefined) return res.status(401).json({ error: 'Silakan login dulu' });
    res.locals.pemilikId = id;
    next();
  });

  app.get('/api/tugas', (req, res) => {
    const milik = tugas.filter((t) => t.pemilikId === res.locals.pemilikId);
    const { selesai } = req.query;
    if (selesai !== undefined && selesai !== 'true' && selesai !== 'false') {
      return res.status(400).json({ error: 'Query selesai harus true atau false' });
    }
    res.json(selesai === undefined ? milik : milik.filter((t) => t.selesai === (selesai === 'true')));
  });

  app.post('/api/tugas', (req, res) => {
    const { judul, tenggat } = req.body ?? {};
    if (!judulSah(judul)) return res.status(400).json({ error: 'Judul wajib diisi (1-100 karakter)' });
    if (tenggat !== undefined && !tanggalSah(tenggat)) return res.status(400).json({ error: 'Format tenggat YYYY-MM-DD' });
    const baru: Tugas = { id: idBerikut++, judul: judul.trim(), selesai: false, tenggat: tenggat ?? null, pemilikId: res.locals.pemilikId };
    tugas.push(baru);
    res.status(201).json(baru);
  });

  function cariMilik(req: Request, res: Response): Tugas | undefined {
    const item = tugas.find((t) => String(t.id) === req.params.id && t.pemilikId === res.locals.pemilikId);
    if (!item) res.status(404).json({ error: 'Tugas tidak ditemukan' });
    return item;
  }

  app.patch('/api/tugas/:id', (req, res) => {
    const item = cariMilik(req, res);
    if (!item) return;
    const { judul, selesai } = req.body ?? {};
    if (judul !== undefined && !judulSah(judul)) return res.status(400).json({ error: 'Judul wajib diisi (1-100 karakter)' });
    if (selesai !== undefined && typeof selesai !== 'boolean') return res.status(400).json({ error: 'selesai harus boolean' });
    if (judul !== undefined) item.judul = judul.trim();
    if (selesai !== undefined) item.selesai = selesai;
    res.json(item);
  });

  app.delete('/api/tugas/:id', (req, res) => {
    const item = cariMilik(req, res);
    if (!item) return;
    tugas.splice(tugas.indexOf(item), 1);
    res.status(204).end();
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Rute tidak ditemukan' });
  });
  app.use((err: unknown, req: Request, res: Response, next: NextFunction) => {
    if ((err as { type?: string }).type === 'entity.parse.failed') return res.status(400).json({ error: 'Body bukan JSON valid' });
    console.error(err);
    res.status(500).json({ error: 'Terjadi kesalahan di server' });
  });
  return app;
}
