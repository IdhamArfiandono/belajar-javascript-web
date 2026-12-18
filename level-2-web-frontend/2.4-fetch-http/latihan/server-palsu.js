// Server mini buat latihan 2.4. Jalankan dari folder ini:  node server-palsu.js
// Lalu buka http://localhost:3000/halaman_1.html di browser.
// Opsi (boleh dikombinasikan):
//   --lambat=2000   tunda respons /api/cabang 2000 ms  (lihat state "Memuat...")
//   --gagal=500     balas /api/cabang dengan status 500 (lihat state error)
//   --kosong        balas array kosong                  (lihat state "Data kosong")
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const FOLDER = path.dirname(fileURLToPath(import.meta.url));
const opsi = Object.fromEntries(process.argv.slice(2).map((a) => a.replace(/^--/, '').split('=')));
const CABANG = [
  { nama: 'Cabang Pusat', kota: 'Jakarta' },
  { nama: 'Cabang Dago', kota: 'Bandung' },
  { nama: 'Cabang Tunjungan', kota: 'Surabaya' },
];
const TIPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json' };
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));

function kirimJson(res, status, isi) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(isi));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (url.pathname === '/api/cabang') {
    await tidur(Number(opsi.lambat ?? 0));
    if (opsi.gagal) return kirimJson(res, Number(opsi.gagal), { pesan: 'Error buatan dari server-palsu' });
    if (req.method === 'POST') {
      let badan = '';
      for await (const potong of req) badan += potong;
      try {
        return kirimJson(res, 201, { id: 99, ...JSON.parse(badan || '{}') });
      } catch {
        return kirimJson(res, 400, { pesan: 'Body bukan JSON valid' });
      }
    }
    return kirimJson(res, 200, 'kosong' in opsi ? [] : CABANG);
  }

  // selain /api/cabang: sajikan file dari folder ini
  const nama = url.pathname === '/' ? '/halaman_1.html' : url.pathname;
  const berkas = path.join(FOLDER, path.normalize(nama));
  const relatif = path.relative(FOLDER, berkas);
  if (relatif.startsWith('..') || path.isAbsolute(relatif) || !fs.existsSync(berkas) || fs.statSync(berkas).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Tidak ketemu');
  }
  res.writeHead(200, { 'Content-Type': TIPE[path.extname(berkas)] ?? 'text/plain; charset=utf-8' });
  fs.createReadStream(berkas).pipe(res);
});

server.listen(3000, () => console.log('Server latihan jalan di http://localhost:3000/halaman_1.html  (Ctrl+C untuk berhenti)'));
