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

const PRODUK = [
  { nama: 'Kopi Susu', harga: 15000, stok: 8 },
  { nama: 'Teh Tarik', harga: 12500, stok: 0 },
];

test('Soal 1: ubah teks, class, atribut, dan isi daftar lewat DOM', () => {
  const { document } = bikinHalaman(fixture('halaman_1.html'), { skrip: 'jawaban_1.js' });
  const judul = document.querySelector('#judul');
  assert.equal(judul.textContent, 'Daftar Cabang');
  assert.ok(judul.classList.contains('aktif'), 'Tambahkan class "aktif" ke #judul pakai classList.add');
  assert.equal(judul.getAttribute('data-versi'), '1', 'Set atribut data-versi="1" pakai setAttribute');
  const item = [...document.querySelectorAll('#daftar li')];
  assert.deepEqual(item.map((li) => li.textContent), ['Jakarta', 'Bandung', 'Surabaya']);
  assert.ok(item.every((li) => li.classList.contains('kota')), 'Setiap <li> harus punya class "kota"');
});

test('Soal 2: tampilkanProduk membuat kartu untuk tiap produk', () => {
  const { window, document } = bikinHalaman(fixture('halaman_2.html'), { skrip: 'jawaban_2.js' });
  ambil(window, 'tampilkanProduk')(PRODUK);
  const kartu = [...document.querySelectorAll('#kartu-container article.kartu')];
  assert.equal(kartu.length, 2, 'Harus ada 2 <article class="kartu"> di dalam #kartu-container');
  assert.equal(kartu[0].querySelector('h2').textContent, 'Kopi Susu');
  assert.equal(kartu[0].querySelector('.harga').textContent, 'Rp 15.000');
  assert.equal(kartu[0].querySelector('.stok').textContent, 'Stok: 8');
  assert.equal(kartu[1].querySelector('.harga').textContent, 'Rp 12.500');
  assert.equal(kartu[1].querySelector('.stok').textContent, 'Stok habis');
});

test('Soal 2: dipanggil ulang tidak menggandakan kartu', () => {
  const { window, document } = bikinHalaman(fixture('halaman_2.html'), { skrip: 'jawaban_2.js' });
  const tampilkan = ambil(window, 'tampilkanProduk');
  tampilkan(PRODUK);
  tampilkan([{ nama: 'Roti', harga: 8000, stok: 3 }]);
  const kartu = document.querySelectorAll('#kartu-container article.kartu');
  assert.equal(kartu.length, 1, 'Kosongkan #kartu-container dulu sebelum mengisi ulang');
  assert.equal(kartu[0].querySelector('h2').textContent, 'Roti');
});

test('Soal 2: teks dari data tidak boleh dieksekusi sebagai HTML (XSS)', () => {
  const { window, document } = bikinHalaman(fixture('halaman_2.html'), { skrip: 'jawaban_2.js' });
  const jahat = '<img src=x onerror=alert(1)>';
  ambil(window, 'tampilkanProduk')([{ nama: jahat, harga: 1000, stok: 1 }]);
  assert.equal(document.querySelector('#kartu-container img'), null, 'Ada <img> yang terbentuk dari data. Pakai textContent, bukan innerHTML!');
  assert.equal(document.querySelector('#kartu-container h2').textContent, jahat);
});
