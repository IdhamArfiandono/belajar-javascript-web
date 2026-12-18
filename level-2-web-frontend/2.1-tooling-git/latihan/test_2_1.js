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

const P = (f) => path.join('proyek-latihan', f);
const ada = (f) => fs.existsSync(path.join(DIR, P(f)));

test('package.json: script dan devDependencies lengkap', () => {
  const pkg = JSON.parse(baca(P('package.json')));
  for (const s of ['dev', 'build', 'preview', 'lint', 'format']) {
    assert.ok(pkg.scripts?.[s], `Script "${s}" belum ada di package.json`);
  }
  for (const d of ['vite', 'eslint', 'prettier']) {
    assert.ok(pkg.devDependencies?.[d], `"${d}" harus ada di devDependencies (npm install -D ${d})`);
  }
});

test('.gitignore mengabaikan node_modules dan dist', () => {
  const baris = baca(P('.gitignore')).split(/\r?\n/).map((b) => b.trim().replace(/\/$/, ''));
  assert.ok(baris.includes('node_modules'), 'Tambahkan node_modules ke .gitignore');
  assert.ok(baris.includes('dist'), 'Tambahkan dist ke .gitignore');
});

test('konfigurasi ESLint dan Prettier ada', () => {
  assert.ok(['eslint.config.js', 'eslint.config.mjs', 'eslint.config.cjs'].some(ada), 'File konfigurasi ESLint (eslint.config.js) belum ada');
  const prettier = ['.prettierrc', '.prettierrc.json', '.prettierrc.yaml', '.prettierrc.yml', 'prettier.config.js', 'prettier.config.mjs'];
  assert.ok(prettier.some(ada), 'File konfigurasi Prettier (.prettierrc) belum ada');
});

test('index.html: bahasa Indonesia, judul sudah diganti, memuat main.js sebagai module', () => {
  const d = new JSDOM(baca(P('index.html'))).window.document;
  assert.equal(d.documentElement.getAttribute('lang'), 'id', 'Ganti <html lang="en"> jadi lang="id"');
  assert.ok(d.title.trim() !== '' && d.title.trim() !== 'proyek-latihan', 'Ganti <title> dengan judul halaman yang bermakna');
  const s = d.querySelector('script[type="module"]');
  assert.ok(s && /main\.js$/.test(s.getAttribute('src') ?? ''), 'index.html harus memuat src/main.js lewat <script type="module">');
});

test('src/main.js bukan template bawaan lagi dan memakai DOM', () => {
  const kode = baca(P('src/main.js'));
  assert.ok(!kode.includes('setupCounter'), 'Hapus kode template bawaan (counter) dari main.js');
  assert.match(kode, /document\.(querySelector|getElementById|createElement)/, 'main.js harus memanipulasi DOM');
});
