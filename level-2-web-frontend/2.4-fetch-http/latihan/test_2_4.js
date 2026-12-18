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

const CABANG = [
  { nama: 'Cabang Pusat', kota: 'Jakarta' },
  { nama: 'Cabang Dago', kota: 'Bandung' },
];
const respons = (isi, { ok = true, status = 200 } = {}) => ({ ok, status, json: async () => isi });

function halamanCabang(perilaku) {
  const panggilan = [];
  const halaman = bikinHalaman(fixture('halaman_1.html'), {
    skrip: 'jawaban_1.js',
    siapkan: (window) => {
      window.fetch = (...args) => {
        panggilan.push(args);
        return perilaku();
      };
    },
  });
  return { ...halaman, panggilan };
}

function halamanFungsi(perilaku) {
  const panggilan = [];
  const { window } = bikinHalaman('<!doctype html><html><body></body></html>', {
    skrip: 'jawaban_2.js',
    siapkan: (w) => {
      w.fetch = (...args) => {
        panggilan.push(args);
        return perilaku();
      };
    },
  });
  return { window, panggilan };
}

test('Soal 1: tampil "Memuat..." dulu, lalu daftar cabang dari /api/cabang', async () => {
  let selesai;
  const tertunda = new Promise((resolve) => { selesai = resolve; });
  const { document, panggilan } = halamanCabang(() => tertunda);
  assert.equal(document.querySelector('#status').textContent, 'Memuat...', 'Set status "Memuat..." SEBELUM menunggu fetch');
  assert.ok(String(panggilan[0]?.[0]).includes('/api/cabang'), 'fetch harus memanggil URL yang berisi /api/cabang');
  selesai(respons(CABANG));
  await tunggu();
  assert.equal(document.querySelector('#status').textContent, '');
  assert.deepEqual([...document.querySelectorAll('#hasil li')].map((li) => li.textContent), ['Cabang Pusat (Jakarta)', 'Cabang Dago (Bandung)']);
});

test('Soal 1: data kosong menampilkan "Data kosong"', async () => {
  const { document } = halamanCabang(() => Promise.resolve(respons([])));
  await tunggu();
  assert.equal(document.querySelector('#status').textContent, 'Data kosong');
  assert.equal(document.querySelectorAll('#hasil li').length, 0);
});

test('Soal 1: status HTTP gagal menampilkan "Gagal memuat (status N)"', async () => {
  const { document } = halamanCabang(() => Promise.resolve(respons({}, { ok: false, status: 500 })));
  await tunggu();
  assert.equal(document.querySelector('#status').textContent, 'Gagal memuat (status 500)', 'fetch TIDAK melempar error untuk 404/500, cek res.ok sendiri');
  assert.equal(document.querySelectorAll('#hasil li').length, 0);
});

test('Soal 1: jaringan putus menampilkan "Gagal terhubung ke server"', async () => {
  const { document } = halamanCabang(() => Promise.reject(new Error('offline')));
  await tunggu();
  assert.equal(document.querySelector('#status').textContent, 'Gagal terhubung ke server');
});

test('Soal 2: ambilJson mengembalikan JSON dan melempar error kalau status bukan 2xx', async () => {
  const { window } = halamanFungsi(() => Promise.resolve(respons({ a: 1 })));
  assert.deepEqual(await ambil(window, 'ambilJson')('/x'), { a: 1 });

  const { window: w404 } = halamanFungsi(() => Promise.resolve(respons({}, { ok: false, status: 404 })));
  await assert.rejects(() => ambil(w404, 'ambilJson')('/x'), (err) => {
    assert.equal(err.message, 'HTTP 404');
    return true;
  });
});

test('Soal 2: kirimJson mengirim POST dengan header dan body JSON', async () => {
  const { window, panggilan } = halamanFungsi(() => Promise.resolve(respons({ id: 7 })));
  const data = { nama: 'Cabang Baru', kota: 'Medan' };
  assert.deepEqual(await ambil(window, 'kirimJson')('/api/cabang', data), { id: 7 });
  const [url, opsi] = panggilan[0];
  assert.equal(url, '/api/cabang');
  assert.equal(String(opsi.method).toUpperCase(), 'POST');
  const h = opsi.headers ?? {};
  const tipe = typeof h.get === 'function' ? h.get('content-type') : (h['Content-Type'] ?? h['content-type']);
  assert.equal(tipe, 'application/json', 'Header Content-Type harus application/json');
  assert.equal(opsi.body, JSON.stringify(data), 'body harus JSON.stringify(data)');

  const { window: w500 } = halamanFungsi(() => Promise.resolve(respons({}, { ok: false, status: 500 })));
  await assert.rejects(() => ambil(w500, 'kirimJson')('/x', {}), (err) => {
    assert.equal(err.message, 'HTTP 500');
    return true;
  });
});
