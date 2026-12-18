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

const dokumen = () => new JSDOM(baca('halaman/index.html')).window.document;
const css = () => baca('halaman/style.css');

test('Dasar dokumen: lang, charset, viewport, title, dan link ke style.css', () => {
  const d = dokumen();
  assert.equal(d.documentElement.getAttribute('lang'), 'id', '<html> harus punya lang="id"');
  assert.ok(d.querySelector('meta[charset]'), 'Tambahkan <meta charset="UTF-8">');
  const vp = d.querySelector('meta[name="viewport"]');
  assert.ok(vp && /width=device-width/.test(vp.getAttribute('content') ?? ''), 'Tambahkan <meta name="viewport" content="width=device-width, initial-scale=1">');
  assert.ok(d.title.trim().length > 0, '<title> tidak boleh kosong');
  assert.ok(d.querySelector('link[rel="stylesheet"][href="style.css"]'), 'Hubungkan CSS: <link rel="stylesheet" href="style.css">');
});

test('Struktur: landmark, tepat satu h1, heading tidak loncat level', () => {
  const d = dokumen();
  for (const tag of ['header', 'nav', 'main', 'footer']) {
    assert.ok(d.querySelector(tag), `Pakai elemen semantik <${tag}>`);
  }
  assert.equal(d.querySelectorAll('h1').length, 1, 'Harus ada tepat satu <h1>');
  const level = [...d.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
  assert.equal(level[0], 1, 'Heading pertama harus h1');
  for (let i = 1; i < level.length; i++) {
    assert.ok(level[i] - level[i - 1] <= 1, `Heading loncat dari h${level[i - 1]} ke h${level[i]}. Jangan melewati level.`);
  }
});

test('Skip link: tautan pertama di halaman menuju konten utama', () => {
  const d = dokumen();
  const pertama = d.querySelector('a');
  const href = pertama?.getAttribute('href') ?? '';
  assert.ok(href.startsWith('#') && href.length > 1, 'Tautan (<a>) pertama di halaman harus skip link, misal <a href="#konten">Lewati ke konten</a>');
  assert.ok(d.getElementById(href.slice(1)), `Elemen dengan id="${href.slice(1)}" tidak ada sebagai tujuan skip link`);
  assert.ok(d.getElementById(href.slice(1)).closest('main') || d.getElementById(href.slice(1)).tagName === 'MAIN', 'Tujuan skip link harus <main> atau berada di dalamnya');
});

test('Gambar punya alt; tombol dan tautan punya teks yang terbaca', () => {
  const d = dokumen();
  const gambar = [...d.querySelectorAll('img')];
  assert.ok(gambar.length >= 1, 'Pakai minimal satu <img>');
  for (const img of gambar) assert.ok(img.hasAttribute('alt'), `<img src="${img.getAttribute('src')}"> belum punya atribut alt`);
  for (const el of d.querySelectorAll('button, a[href]')) {
    const nama = el.textContent.trim() || el.getAttribute('aria-label');
    assert.ok(nama, `<${el.tagName.toLowerCase()}> tanpa teks/aria-label: ${el.outerHTML.slice(0, 60)}`);
  }
});

test('Form: tiap kontrol punya label, email pakai type="email", ada field wajib', () => {
  const d = dokumen();
  const kontrol = [...d.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]), select, textarea')];
  assert.ok(kontrol.length >= 3, 'Form kontak minimal punya 3 kolom (nama, email, pesan)');
  for (const el of kontrol) {
    const id = el.getAttribute('id');
    const berlabel = el.getAttribute('aria-label')?.trim() || el.getAttribute('aria-labelledby') || el.closest('label') || (id && d.querySelector(`label[for="${id}"]`));
    assert.ok(berlabel, `Kolom <${el.tagName.toLowerCase()} name="${el.getAttribute('name')}"> belum punya <label> (pakai for/id)`);
  }
  assert.ok(d.querySelector('input[type="email"]'), 'Kolom email harus pakai type="email"');
  assert.ok(d.querySelectorAll('[required]').length >= 2, 'Tandai minimal 2 kolom dengan required');
});

test('CSS: custom properties, mobile-first responsive, flex/grid, dan :focus-visible', () => {
  const isi = css();
  const root = isi.match(/:root\s*\{([^}]*)\}/)?.[1] ?? '';
  assert.ok((root.match(/--[\w-]+\s*:/g) ?? []).length >= 3, 'Definisikan minimal 3 custom property di :root (misal --warna-utama)');
  assert.ok((isi.match(/var\(--/g) ?? []).length >= 3, 'Pakai custom property lewat var(--nama) minimal 3 kali');
  assert.match(isi, /@media[^{]*\(\s*min-width\s*:/, 'Pakai media query mobile-first: @media (min-width: ...)');
  assert.match(isi, /display\s*:\s*(flex|grid)/, 'Pakai flexbox atau grid untuk layout');
  assert.match(isi, /:focus-visible/, 'Beri gaya fokus yang jelas dengan :focus-visible (jangan cuma outline: none)');
});
