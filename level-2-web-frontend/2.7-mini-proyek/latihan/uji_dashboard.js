// Uji perilaku Dashboard Cabang. Dipakai oleh modul 2.7 (versi JavaScript) dan 2.8 (versi TypeScript).
// Ini bukan file yang perlu lu ubah. Cara kerjanya: index.html + kode lu di-bundle (esbuild),
// dijalankan di "browser palsu" (jsdom) dengan fetch palsu, lalu perilakunya dicek.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { buildSync } from 'esbuild';

export const DATA = [
  { kode: 'JKT-01', nama: 'Jakarta Pusat', kota: 'Jakarta', omzet: 120000000, target: 100000000 },
  { kode: 'BDG-01', nama: 'Bandung Dago', kota: 'Bandung', omzet: 75000000, target: 100000000 },
  { kode: 'SBY-01', nama: 'Surabaya Tunjungan', kota: 'Surabaya', omzet: 60000000, target: 100000000 },
  { kode: 'JKT-02', nama: 'Jakarta Selatan', kota: 'Jakarta', omzet: 90000000, target: 100000000 },
  { kode: 'MDN-01', nama: 'Medan Merdeka', kota: 'Medan', omzet: 70000000, target: 100000000 },
  { kode: 'PLG-01', nama: 'Palembang Ampera', kota: 'Palembang', omzet: 69999999, target: 100000000 },
  { kode: 'BGR-01', nama: 'Pajajaran Raya', kota: 'Bogor', omzet: 89999999, target: 100000000 },
];

const respons = (isi, { ok = true, status = 200 } = {}) => ({ ok, status, json: async () => isi });
const tunggu = (ms = 40) => new Promise((r) => setTimeout(r, ms));

function bundel(folder) {
  const fileHtml = path.join(folder, 'index.html');
  assert.ok(fs.existsSync(fileHtml), `index.html belum ada di ${folder}`);
  const html = fs.readFileSync(fileHtml, 'utf8');
  const src = new JSDOM(html).window.document.querySelector('script[type="module"][src]')?.getAttribute('src');
  assert.ok(src, 'index.html harus memuat kode lewat <script type="module" src="/src/main.js"></script>');
  const entry = path.join(folder, src.replace(/^\//, ''));
  assert.ok(fs.existsSync(entry), `File ${src} tidak ditemukan di ${folder}`);
  let hasil;
  try {
    hasil = buildSync({
      entryPoints: [entry],
      bundle: true,
      format: 'iife',
      platform: 'browser',
      write: false,
      outfile: 'bundel.js',
      logLevel: 'silent',
      loader: { '.css': 'empty', '.svg': 'dataurl', '.png': 'dataurl', '.jpg': 'dataurl' },
    });
  } catch (e) {
    assert.fail(`Aplikasi gagal di-bundle (cek import dan syntax lu): ${e.message}`);
  }
  return { html, kode: hasil.outputFiles.find((f) => f.path.endsWith('.js')).text };
}

function buka(folder, perilaku) {
  const { html, kode } = bundel(folder);
  const { window } = new JSDOM(html, { url: 'http://localhost/', runScripts: 'outside-only', pretendToBeVisual: true });
  const panggilan = [];
  window.fetch = (...args) => {
    panggilan.push(args);
    return perilaku();
  };
  try {
    window.eval(kode);
  } catch (e) {
    assert.fail(`Aplikasi error saat dijalankan: ${e.message}`);
  }
  return { window, document: window.document, panggilan };
}

async function bukaTerisi(folder) {
  const halaman = buka(folder, () => Promise.resolve(respons(structuredClone(DATA))));
  await tunggu();
  return halaman;
}

const baris = (document) => [...document.querySelectorAll('#tabel-cabang tbody tr')];
const sel = (tr, kelas) => tr.querySelector(`td.${kelas}`);
const daftarNama = (document) => baris(document).map((tr) => sel(tr, 'nama')?.textContent);
const klikUrut = (document, kunci) => {
  const th = document.querySelector(`th[data-sort="${kunci}"]`);
  assert.ok(th, `Kolom <th data-sort="${kunci}"> belum ada`);
  th.click();
};
const ketik = (window, nilai) => {
  const el = window.document.querySelector('#cari');
  el.value = nilai;
  el.dispatchEvent(new window.Event('input', { bubbles: true }));
};

export function ujiDashboard(folder, label = '') {
  const t = (nama, fn) => test(`${label}${nama}`, fn);

  t('Kontrak HTML: elemen yang dibutuhkan ada di index.html', () => {
    const { document } = buka(folder, () => new Promise(() => {}));
    for (const s of ['#status', '#cari', '#total-omzet', '#jumlah-merah', '#tabel-cabang tbody']) {
      assert.ok(document.querySelector(s), `Elemen ${s} belum ada di index.html`);
    }
    for (const k of ['nama', 'kota', 'omzet', 'capaian']) {
      assert.ok(document.querySelector(`#tabel-cabang th[data-sort="${k}"]`), `Header <th data-sort="${k}"> belum ada`);
    }
  });

  t('Menampilkan "Memuat..." dulu, lalu mengisi tabel dari fetch', async () => {
    let selesai;
    const tertunda = new Promise((resolve) => { selesai = resolve; });
    const { document, panggilan } = buka(folder, () => tertunda);
    assert.equal(document.querySelector('#status').textContent, 'Memuat...');
    assert.ok(panggilan.length >= 1, 'Aplikasi harus memanggil fetch(...) untuk mengambil data cabang');
    selesai(respons(structuredClone(DATA)));
    await tunggu();
    assert.equal(document.querySelector('#status').textContent, '');
    const rows = baris(document);
    assert.equal(rows.length, 7, 'Harus ada 7 baris di <tbody>');
    assert.equal(sel(rows[0], 'nama').textContent, 'Jakarta Pusat');
    assert.equal(sel(rows[0], 'kota').textContent, 'Jakarta');
    assert.equal(sel(rows[0], 'omzet').textContent, 'Rp 120.000.000');
  });

  t('Capaian dan status dihitung dari nilai asli (batas 90% dan 70%)', async () => {
    const { document } = await bukaTerisi(folder);
    const harapan = {
      'Jakarta Pusat': ['120%', 'Hijau', 'hijau'],
      'Bandung Dago': ['75%', 'Kuning', 'kuning'],
      'Surabaya Tunjungan': ['60%', 'Merah', 'merah'],
      'Jakarta Selatan': ['90%', 'Hijau', 'hijau'],
      'Medan Merdeka': ['70%', 'Kuning', 'kuning'],
      'Palembang Ampera': ['70%', 'Merah', 'merah'],
      'Pajajaran Raya': ['90%', 'Kuning', 'kuning'],
    };
    for (const tr of baris(document)) {
      const nama = sel(tr, 'nama').textContent;
      const [capaian, teks, kelas] = harapan[nama];
      assert.equal(sel(tr, 'capaian').textContent, capaian, `Capaian ${nama}`);
      assert.equal(sel(tr, 'status').textContent, teks, `Status ${nama}. Hitung dari nilai asli, bukan dari persen yang sudah dibulatkan!`);
      assert.ok(sel(tr, 'status').classList.contains(kelas), `td.status ${nama} harus punya class "${kelas}"`);
    }
  });

  t('Ringkasan: total omzet dan jumlah cabang merah (dari semua data)', async () => {
    const { document } = await bukaTerisi(folder);
    assert.equal(document.querySelector('#total-omzet').textContent, 'Rp 574.999.998');
    assert.equal(document.querySelector('#jumlah-merah').textContent, '2');
  });

  t('Urut: klik pertama menaik, klik kedua menurun, klik kolom lain mulai dari menaik', async () => {
    const { document } = await bukaTerisi(folder);
    const omzetNaik = ['Surabaya Tunjungan', 'Palembang Ampera', 'Medan Merdeka', 'Bandung Dago', 'Pajajaran Raya', 'Jakarta Selatan', 'Jakarta Pusat'];
    klikUrut(document, 'omzet');
    assert.deepEqual(daftarNama(document), omzetNaik, 'Klik pertama pada "omzet" harus menaik (terkecil dulu)');
    klikUrut(document, 'omzet');
    assert.deepEqual(daftarNama(document), [...omzetNaik].reverse(), 'Klik kedua harus menurun');
    klikUrut(document, 'nama');
    assert.deepEqual(daftarNama(document), ['Bandung Dago', 'Jakarta Pusat', 'Jakarta Selatan', 'Medan Merdeka', 'Pajajaran Raya', 'Palembang Ampera', 'Surabaya Tunjungan']);
  });

  t('Cari: filter nama atau kota tanpa peduli huruf besar-kecil, kosong menampilkan "Tidak ada hasil"', async () => {
    const { window, document } = await bukaTerisi(folder);
    ketik(window, 'jakarta');
    assert.deepEqual(daftarNama(document), ['Jakarta Pusat', 'Jakarta Selatan']);
    ketik(window, '  MEDAN ');
    assert.deepEqual(daftarNama(document), ['Medan Merdeka']);
    ketik(window, 'bogor');
    assert.deepEqual(daftarNama(document), ['Pajajaran Raya'], 'Pencarian harus mencocokkan kolom kota juga (nama cabangnya "Pajajaran Raya", kotanya Bogor)');
    ketik(window, 'zzz');
    assert.deepEqual(daftarNama(document), []);
    assert.equal(document.querySelector('#status').textContent, 'Tidak ada hasil');
    ketik(window, '');
    assert.equal(baris(document).length, 7);
    assert.equal(document.querySelector('#status').textContent, '');
  });

  t('Cari dan urut bekerja bersamaan', async () => {
    const { window, document } = await bukaTerisi(folder);
    klikUrut(document, 'omzet');
    ketik(window, 'jakarta');
    assert.deepEqual(daftarNama(document), ['Jakarta Selatan', 'Jakarta Pusat']);
  });

  t('State gagal: data kosong, status HTTP gagal, dan jaringan putus', async () => {
    const kosong = buka(folder, () => Promise.resolve(respons([])));
    await tunggu();
    assert.equal(kosong.document.querySelector('#status').textContent, 'Data kosong');
    assert.equal(baris(kosong.document).length, 0);

    const gagal = buka(folder, () => Promise.resolve(respons({}, { ok: false, status: 500 })));
    await tunggu();
    assert.equal(gagal.document.querySelector('#status').textContent, 'Gagal memuat (status 500)');
    assert.equal(baris(gagal.document).length, 0);

    const putus = buka(folder, () => Promise.reject(new Error('offline')));
    await tunggu();
    assert.equal(putus.document.querySelector('#status').textContent, 'Gagal terhubung ke server');
  });

  t('Keamanan: nama berisi HTML tampil sebagai teks biasa', async () => {
    const jahat = [{ kode: 'X-1', nama: '<b>Tebal</b>', kota: '<i>Kota</i>', omzet: 10, target: 10 }];
    const { document } = buka(folder, () => Promise.resolve(respons(jahat)));
    await tunggu();
    const td = sel(baris(document)[0], 'nama');
    assert.equal(td.textContent, '<b>Tebal</b>');
    assert.equal(td.querySelector('b'), null, 'Jangan pakai innerHTML untuk data dari luar. Pakai textContent.');
  });
}
