// Tes otomatis Level 3. Jalankan dari folder ini:  node test_3_1.js
// Level 3 nggak butuh npm install.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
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

test('Soal 1: tidak memakai API khayalan dari kode AI', () => {
  const kode = tanpaKomentar(baca('jawaban_1.js'));
  for (const [pola, nama] of [
    [/\.sum\s*\(/, '.sum('],
    [/\.capitalize\s*\(/, '.capitalize('],
    [/\.last\s*\(/, '.last('],
    [/readJson/, 'readJson'],
    [/\bsleep\b/, 'sleep'],
    [/\.format\s*\(/, '.format('],
  ]) {
    assert.ok(!pola.test(kode), `jawaban_1.js masih memakai ${nama}, padahal itu nggak ada di JavaScript/Node.js`);
  }
});

test('Soal 1: totalOmzet, kapital, itemTerakhir', async () => {
  const m = await muat('jawaban_1.js');
  assert.equal(m.totalOmzet([{ omzet: 100 }, { omzet: 250 }, { omzet: 50 }]), 400);
  assert.equal(m.totalOmzet([]), 0, 'array kosong harus menghasilkan 0');
  assert.equal(m.kapital('jakarta'), 'Jakarta');
  assert.equal(m.kapital('bandung Barat'), 'Bandung Barat', 'sisa teks dibiarkan apa adanya');
  assert.equal(m.kapital(''), '', "string kosong harus menghasilkan ''");
  assert.equal(m.itemTerakhir([1, 2, 3]), 3);
  assert.equal(m.itemTerakhir([]), undefined);
});

test('Soal 1: bacaJson membaca file JSON (async)', async () => {
  const m = await muat('jawaban_1.js');
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'uji31-')), 'data.json');
  fs.writeFileSync(file, JSON.stringify({ cabang: 'Dago', omzet: 1500000 }));
  const hasil = m.bacaJson(file);
  assert.ok(hasil instanceof Promise, 'bacaJson harus async (mengembalikan Promise)');
  assert.deepEqual(await hasil, { cabang: 'Dago', omzet: 1500000 });
});

test('Soal 1: jedaDetik benar-benar menunggu', async () => {
  const m = await muat('jawaban_1.js');
  const mulai = Date.now();
  const janji = m.jedaDetik(0.1);
  assert.ok(janji instanceof Promise, 'jedaDetik harus mengembalikan Promise');
  await janji;
  const lama = Date.now() - mulai;
  assert.ok(lama >= 90, `jedaDetik(0.1) harusnya menunggu ±100 ms, tapi cuma ${lama} ms`);
  assert.ok(lama < 1000, `jedaDetik(0.1) terlalu lama (${lama} ms). Detik → milidetik: kali 1000`);
});

test('Soal 1: formatTanggal memakai UTC', async () => {
  const m = await muat('jawaban_1.js');
  assert.equal(m.formatTanggal(new Date('2026-11-05T10:00:00Z')), '2026-11-05');
  assert.equal(m.formatTanggal(new Date('2026-01-09T23:30:00Z')), '2026-01-09', 'pakai tanggal UTC, bukan jam lokal laptop');
  assert.equal(m.formatTanggal(new Date('2026-12-31T00:00:00Z')), '2026-12-31');
});

const SEKARANG = new Date('2026-12-01T00:00:00Z');
const AMAN = {
  nama: 'paket-aman',
  dibuat: '2020-01-01T00:00:00Z',
  unduhanMingguan: 500000,
  repository: 'https://github.com/contoh/paket-aman',
  skripInstall: false,
};

test('Soal 2: paket yang nggak ada dan paket aman', async () => {
  const { periksaPaket } = await muat('cek_paket.js');
  assert.deepEqual(periksaPaket(null, SEKARANG), ['TIDAK_ADA']);
  assert.deepEqual(periksaPaket(AMAN, SEKARANG), []);
  assert.deepEqual(periksaPaket({ ...AMAN, nama: 'express' }, SEKARANG), [], 'nama yang sama persis dengan paket populer itu bukan "mirip"');
});

test('Soal 2: tiap tanda bahaya, termasuk batasnya', async () => {
  const { periksaPaket } = await muat('cek_paket.js');
  assert.deepEqual(periksaPaket({ ...AMAN, dibuat: '2026-11-20T00:00:00Z' }, SEKARANG), ['PAKET_BARU']);
  assert.deepEqual(periksaPaket({ ...AMAN, dibuat: '2026-11-01T00:00:00Z' }, SEKARANG), [], 'umur tepat 30 hari bukan "kurang dari 30 hari"');
  assert.deepEqual(periksaPaket({ ...AMAN, dibuat: '2026-11-01T00:00:01Z' }, SEKARANG), ['PAKET_BARU']);
  assert.deepEqual(periksaPaket({ ...AMAN, unduhanMingguan: 999 }, SEKARANG), ['UNDUHAN_RENDAH']);
  assert.deepEqual(periksaPaket({ ...AMAN, unduhanMingguan: 1000 }, SEKARANG), [], '1000 unduhan bukan "kurang dari 1000"');
  for (const repo of [null, undefined, '']) {
    assert.deepEqual(periksaPaket({ ...AMAN, repository: repo }, SEKARANG), ['TANPA_REPO'], `repository ${JSON.stringify(repo)} dianggap kosong`);
  }
  assert.deepEqual(periksaPaket({ ...AMAN, skripInstall: true }, SEKARANG), ['SKRIP_INSTALL']);
});

test('Soal 2: NAMA_MIRIP pakai jarak Levenshtein 1 atau 2', async () => {
  const { periksaPaket } = await muat('cek_paket.js');
  const mirip = (nama) => periksaPaket({ ...AMAN, nama }, SEKARANG).includes('NAMA_MIRIP');
  for (const nama of ['expres', 'expresss', 'raect', 'lodahs', 'axois', 'zodd', 'prisme', 'nextt', 'dotnev', 'reac']) {
    assert.ok(mirip(nama), `${nama} harusnya terdeteksi mirip paket populer`);
  }
  for (const nama of ['react', 'zod', 'paket-aman', 'vue', 'moment', 'xyz', 'exprezzz']) {
    assert.ok(!mirip(nama), `${nama} harusnya TIDAK dianggap mirip`);
  }
});

test('Soal 2: urutan kode sesuai tabel', async () => {
  const { periksaPaket } = await muat('cek_paket.js');
  const jahat = { nama: 'expresss', dibuat: '2026-11-28T00:00:00Z', unduhanMingguan: 12, repository: null, skripInstall: true };
  assert.deepEqual(periksaPaket(jahat, SEKARANG), ['PAKET_BARU', 'UNDUHAN_RENDAH', 'TANPA_REPO', 'SKRIP_INSTALL', 'NAMA_MIRIP']);
});
