// Tes otomatis Level 3. Jalankan dari folder ini:  node test_3_3.js
// Butuh Node.js 22.13 ke atas (pakai node:sqlite bawaan). Pesan ExperimentalWarning soal SQLite itu normal.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const FOLDER_INI = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;

function lokasi(nama) {
  const p = path.join(DIR, nama);
  assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
  return p;
}
const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');
const muat = (nama) => import(pathToFileURL(lokasi(nama)).href);
const tanpaKomentar = (kode) => kode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

function dbContoh() {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE cabang (kode TEXT PRIMARY KEY, nama TEXT, kota TEXT)');
  const tambah = db.prepare('INSERT INTO cabang VALUES (?, ?, ?)');
  tambah.run('BDG-01', 'Cabang Dago', 'Bandung');
  tambah.run('JKT-02', 'Cabang Kemang', 'Jakarta');
  tambah.run('JKT-01', 'Cabang Pusat', 'Jakarta');
  tambah.run('SBY-01', "Cabang D'Tunjungan", "Surabaya");
  return db;
}
const polos = (baris) => baris.map((b) => ({ ...b }));

test('Soal 1: ambilApiKey dari environment, tanpa kunci di kode', async () => {
  const { ambilApiKey } = await muat('jawaban_1.js');
  assert.equal(ambilApiKey({ API_KEY: 'kunci-uji-123' }), 'kunci-uji-123');
  assert.throws(() => ambilApiKey({}), { message: 'API_KEY belum diset' });
  assert.throws(() => ambilApiKey({ API_KEY: '' }), { message: 'API_KEY belum diset' });
  const kode = tanpaKomentar(baca('jawaban_1.js'));
  assert.ok(!/sk_(live|test)_/i.test(kode), 'Masih ada kunci yang ditulis langsung di jawaban_1.js');
});

test('Soal 1: cariCabangPerKota memakai parameter, kebal SQL injection', async () => {
  const { cariCabangPerKota } = await muat('jawaban_1.js');
  const db = dbContoh();
  assert.deepEqual(polos(cariCabangPerKota(db, 'Jakarta')), [
    { kode: 'JKT-01', nama: 'Cabang Pusat', kota: 'Jakarta' },
    { kode: 'JKT-02', nama: 'Cabang Kemang', kota: 'Jakarta' },
  ]);
  assert.deepEqual(polos(cariCabangPerKota(db, "' OR '1'='1")), [], "Input ' OR '1'='1 masih mengeluarkan data: query lu masih menyambung string");
  assert.deepEqual(polos(cariCabangPerKota(db, 'Surabaya')).length, 1, 'kota biasa tetap harus jalan');
  const kode = tanpaKomentar(baca('jawaban_1.js'));
  assert.ok(!/SELECT[^`]*\$\{/i.test(kode), 'Jangan masukkan variabel ke query pakai ${...}. Pakai placeholder ?');
  assert.ok(!/(SELECT|WHERE)[^;\n]*['"]\s*\+/i.test(kode), 'Jangan menyambung string query pakai +. Pakai placeholder ?');
});

test('Soal 1: escapeHtml dan renderKomentar mencegah XSS', async () => {
  const { escapeHtml, renderKomentar } = await muat('jawaban_1.js');
  assert.equal(escapeHtml(`<img src=x onerror="alert('x')">`), '&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;');
  assert.equal(escapeHtml('Tom & Jerry'), 'Tom &amp; Jerry');
  assert.equal(escapeHtml('&lt;'), '&amp;lt;', '& harus di-escape paling dulu (kalau belakangan, &lt; hasil escape ikut rusak)');
  assert.equal(escapeHtml('Halo'), 'Halo');
  assert.equal(
    renderKomentar({ nama: '<b>Budi</b>', isi: '<script>alert(1)</script>' }),
    '<li><strong>&lt;b&gt;Budi&lt;/b&gt;</strong>: &lt;script&gt;alert(1)&lt;/script&gt;</li>',
  );
  assert.equal(renderKomentar({ nama: 'Sari', isi: 'Mantap' }), '<li><strong>Sari</strong>: Mantap</li>');
});

test('Soal 1: lokasiUpload menolak path traversal', async () => {
  const { lokasiUpload } = await muat('jawaban_1.js');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'upload33-'));
  assert.equal(lokasiUpload('foto.jpg', folder), path.resolve(folder, 'foto.jpg'));
  assert.equal(lokasiUpload('2026/foto.jpg', folder), path.resolve(folder, '2026', 'foto.jpg'), 'subfolder di DALAM folder upload boleh');
  for (const jahat of ['../.env', 'a/../../x', '../../../etc/passwd', '/etc/passwd', '..', '', '.']) {
    assert.throws(() => lokasiUpload(jahat, folder), { message: 'Nama file tidak valid' }, `${JSON.stringify(jahat)} harus ditolak`);
  }
  assert.ok(path.isAbsolute(lokasiUpload('a.txt')), 'hasil harus path absolut (pakai path.resolve)');
});

test('Soal 2: ringkasAudit membaca contoh-audit.json', async () => {
  const { ringkasAudit } = await muat('audit.js');
  const laporan = JSON.parse(fs.readFileSync(path.join(FOLDER_INI, 'contoh-audit.json'), 'utf8'));
  assert.deepEqual(ringkasAudit(laporan), {
    total: 7,
    perTingkat: { critical: 3, high: 2, moderate: 1, low: 1, info: 0 },
    prioritas: ['klien-http', 'pembuat-folder', 'pembaca-csv'],
    tanpaPerbaikan: ['klien-http'],
    perbaikanMayor: ['kue-cookie', 'pembuat-folder', 'server-mini'],
  });
});

test('Soal 2: laporan bersih menghasilkan array kosong', async () => {
  const { ringkasAudit } = await muat('audit.js');
  const bersih = {
    auditReportVersion: 2,
    vulnerabilities: {},
    metadata: { vulnerabilities: { info: 0, low: 0, moderate: 0, high: 0, critical: 0, total: 0 } },
  };
  assert.deepEqual(ringkasAudit(bersih), {
    total: 0,
    perTingkat: { critical: 0, high: 0, moderate: 0, low: 0, info: 0 },
    prioritas: [],
    tanpaPerbaikan: [],
    perbaikanMayor: [],
  });
});
