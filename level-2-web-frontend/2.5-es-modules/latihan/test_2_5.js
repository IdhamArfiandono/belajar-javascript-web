// Tes otomatis Level 2. Jalankan dari folder ini:  node <nama-file-tes-ini>
// Belum pernah? Di folder level-2-web-frontend jalankan dulu:  npm install   (dijelaskan di modul 2.1)
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';

const FOLDER_INI = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;

function lokasi(nama) {
  const p = path.join(DIR, nama);
  assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
  return p;
}
const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');
const tunggu = (ms = 30) => new Promise((r) => setTimeout(r, ms));
const fixture = (nama) => fs.readFileSync(path.join(FOLDER_INI, nama), 'utf8');

// "Browser palsu" (jsdom): muat HTML, lalu jalankan skrip jawaban di dalamnya
function bikinHalaman(html, { skrip, siapkan } = {}) {
  const dom = new JSDOM(html, { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;
  const galat = [];
  window.addEventListener('error', (e) => galat.push(e.error ?? new Error(e.message)));
  if (siapkan) siapkan(window);
  if (skrip) {
    const kode = baca(skrip);
    try {
      window.eval(kode);
    } catch (e) {
      assert.fail(`${skrip} error saat dijalankan: ${e.message}`);
    }
  }
  return { window, document: window.document, galat };
}

// Ambil fungsi global dari skrip jawaban (boleh function, const, atau let)
function ambil(window, nama) {
  let f;
  try {
    f = window.eval(nama);
  } catch {
    assert.fail(`Fungsi ${nama} belum ada di skrip lu`);
  }
  assert.equal(typeof f, 'function', `${nama} harus berupa fungsi`);
  return f;
}

const muatModul = (nama) => import(pathToFileURL(lokasi(nama)).href);
const DAFTAR = [
  { nama: 'A', omzet: 300000 },
  { nama: 'B', omzet: 100000 },
  { nama: 'C', omzet: 200000 },
];

test('Soal 1: hitungTotal & urutkanOmzet (named export), formatRupiah (default export)', async () => {
  const m = await muatModul('jawaban_1.js');
  assert.equal(typeof m.hitungTotal, 'function', 'hitungTotal harus named export: export function hitungTotal(...)');
  assert.equal(typeof m.urutkanOmzet, 'function', 'urutkanOmzet harus named export');
  assert.equal(typeof m.default, 'function', 'formatRupiah harus DEFAULT export: export default function formatRupiah(...)');
  assert.equal(m.hitungTotal(DAFTAR), 600000);
  assert.equal(m.hitungTotal([]), 0);
  assert.deepEqual(m.urutkanOmzet(DAFTAR).map((d) => d.nama), ['A', 'C', 'B'], 'Default urutan menurun (omzet terbesar dulu)');
  assert.deepEqual(m.urutkanOmzet(DAFTAR, 'asc').map((d) => d.nama), ['B', 'C', 'A']);
  assert.deepEqual(DAFTAR.map((d) => d.nama), ['A', 'B', 'C'], 'urutkanOmzet tidak boleh mengubah array aslinya');
  assert.equal(m.default(1250000), 'Rp 1.250.000');
});

test('Soal 2: ringkasan memakai import dari ./jawaban_1.js', async () => {
  assert.match(baca('jawaban_2.js'), /import[\s\S]+from\s+['"]\.\/jawaban_1\.js['"]/, 'jawaban_2.js harus meng-import dari ./jawaban_1.js (jangan lupa ekstensi .js)');
  const m = await muatModul('jawaban_2.js');
  assert.equal(typeof m.ringkasan, 'function', 'ringkasan harus named export');
  assert.equal(m.ringkasan(DAFTAR), '3 cabang, total Rp 600.000');
  assert.equal(m.ringkasan([]), '0 cabang, total Rp 0');
});
