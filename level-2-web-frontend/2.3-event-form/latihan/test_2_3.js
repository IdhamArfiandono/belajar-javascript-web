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

function kirim(window, nilai) {
  window.document.querySelector('#teks').value = nilai;
  const event = new window.Event('submit', { bubbles: true, cancelable: true });
  window.document.querySelector('#form-tugas').dispatchEvent(event);
  return event;
}
const halamanTugas = (siapkan) => bikinHalaman(fixture('halaman_2.html'), { skrip: 'jawaban_2.js', siapkan });
const isiDaftar = (document) => [...document.querySelectorAll('#tugas-list li')].map((li) => li.textContent);

test('Soal 1: tombol + dan - mengubah hitungan (tidak boleh di bawah 0)', () => {
  const { document } = bikinHalaman(fixture('halaman_1.html'), { skrip: 'jawaban_1.js' });
  const hitung = document.querySelector('#hitung');
  const klik = (selektor) => document.querySelector(selektor).click();
  klik('#tambah'); klik('#tambah'); klik('#tambah');
  assert.equal(hitung.textContent, '3');
  klik('#kurang');
  assert.equal(hitung.textContent, '2');
  klik('#kurang'); klik('#kurang'); klik('#kurang');
  assert.equal(hitung.textContent, '0', 'Hitungan tidak boleh di bawah 0');
});

test('Soal 1: klik <li> menandai selesai (toggle), termasuk <li> yang ditambah belakangan', () => {
  const { document } = bikinHalaman(fixture('halaman_1.html'), { skrip: 'jawaban_1.js' });
  const daftar = document.querySelector('#daftar');
  const pertama = daftar.querySelector('li');
  pertama.click();
  assert.ok(pertama.classList.contains('selesai'), 'Klik <li> harus menambah class "selesai"');
  pertama.click();
  assert.ok(!pertama.classList.contains('selesai'), 'Klik kedua harus membatalkan (toggle)');
  const baru = document.createElement('li');
  baru.textContent = 'Item baru';
  daftar.appendChild(baru);
  baru.click();
  assert.ok(baru.classList.contains('selesai'), '<li> yang ditambah SETELAH skrip jalan juga harus bisa diklik. Pakai event delegation di <ul>.');
});

test('Soal 2: tugas tersimpan di localStorage dimuat saat halaman dibuka', () => {
  const { document } = halamanTugas((w) => w.localStorage.setItem('tugas', JSON.stringify(['Tugas A', 'Tugas B'])));
  assert.deepEqual(isiDaftar(document), ['Tugas A', 'Tugas B']);
});

test('Soal 2: submit kosong ditolak dengan pesan error dan preventDefault', () => {
  const { window, document } = halamanTugas();
  const event = kirim(window, '   ');
  assert.ok(event.defaultPrevented, 'Panggil event.preventDefault() supaya halaman tidak reload');
  assert.equal(document.querySelector('#error').textContent, 'Teks tugas wajib diisi');
  assert.deepEqual(isiDaftar(document), []);
});

test('Soal 2: submit valid menambah tugas, membersihkan input dan error, lalu menyimpan', () => {
  const { window, document } = halamanTugas((w) => w.localStorage.setItem('tugas', JSON.stringify(['Tugas A'])));
  kirim(window, '   ');
  const event = kirim(window, '  Beli kopi  ');
  assert.ok(event.defaultPrevented);
  assert.deepEqual(isiDaftar(document), ['Tugas A', 'Beli kopi'], 'Teks harus di-trim');
  assert.equal(document.querySelector('#teks').value, '', 'Input harus dikosongkan setelah tugas ditambah');
  assert.equal(document.querySelector('#error').textContent, '', 'Pesan error harus hilang setelah input valid');
  assert.deepEqual(JSON.parse(window.localStorage.getItem('tugas')), ['Tugas A', 'Beli kopi']);
});

test('Soal 2: data localStorage yang rusak tidak bikin skrip crash', () => {
  const { document } = halamanTugas((w) => w.localStorage.setItem('tugas', '{rusak'));
  assert.deepEqual(isiDaftar(document), []);
});
