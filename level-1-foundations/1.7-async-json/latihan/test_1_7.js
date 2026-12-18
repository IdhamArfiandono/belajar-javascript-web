// Tes otomatis. Jalankan dari folder ini:  node <nama-file-tes-ini>
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : __dirname;

function lokasi(namaFile) {
  const p = path.join(DIR, namaFile);
  assert.ok(fs.existsSync(p), `File ${namaFile} belum ada di folder ${DIR}`);
  return p;
}

// Jalankan file jawaban sebagai program (seperti ngetik: node namafile arg1 arg2)
function jalankan(namaFile, args = [], opsi = {}) {
  return spawnSync(process.execPath, [lokasi(namaFile), ...args.map(String)], {
    encoding: 'utf8',
    timeout: 10000,
    ...opsi,
  });
}

// Sama seperti jalankan(), tapi langsung gagal kalau program crash
function keluaran(namaFile, args = [], opsi = {}) {
  const hasil = jalankan(namaFile, args, opsi);
  assert.equal(hasil.status, 0, `Program error:\n${hasil.stderr}`);
  return hasil.stdout.replace(/\r\n/g, '\n').trim();
}

// Muat file jawaban sebagai modul (untuk tes fungsi yang di-export)
function muat(namaFile) {
  return require(lokasi(namaFile));
}

function sumberKode(namaFile) {
  return fs.readFileSync(lokasi(namaFile), 'utf8');
}

function folderSementara() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tes17-'));
}

test('Soal 1: tunda() mengembalikan Promise yang selesai setelah ms', async () => {
  const { tunda } = muat('jawaban_1.js');
  assert.equal(typeof tunda, 'function', 'tunda belum di-export lewat module.exports');
  const p = tunda(60, 'ok');
  assert.ok(p instanceof Promise, 'tunda() harus mengembalikan Promise');
  const mulai = Date.now();
  const hasil = await tunda(60, 'selesai');
  const lama = Date.now() - mulai;
  assert.equal(hasil, 'selesai', 'Promise harus resolve dengan nilai yang dikirim');
  assert.ok(lama >= 55, `Promise selesai terlalu cepat (${lama}ms). Harusnya nunggu sekitar 60ms`);
  await p;
});

test('Soal 1: simpanJson() menulis JSON rapi ke file', async () => {
  const { simpanJson } = muat('jawaban_1.js');
  assert.equal(typeof simpanJson, 'function', 'simpanJson belum di-export lewat module.exports');
  const file = path.join(folderSementara(), 'data.json');
  const data = [{ cabang: 'jakarta', omzet: 100 }, { cabang: 'bandung', omzet: 50 }];
  const p = simpanJson(file, data);
  assert.ok(p instanceof Promise, 'simpanJson harus async (mengembalikan Promise)');
  await p;
  const isi = fs.readFileSync(file, 'utf8');
  assert.deepEqual(JSON.parse(isi), data);
  assert.equal(isi.trim(), JSON.stringify(data, null, 2), 'Format file harus rapi: JSON.stringify(data, null, 2)');
});

test('Soal 2: bacaTotalOmzet() menjumlah omzet dan aman kalau file bermasalah', async () => {
  const { bacaTotalOmzet } = muat('jawaban_2.js');
  assert.equal(typeof bacaTotalOmzet, 'function', 'bacaTotalOmzet belum di-export lewat module.exports');
  const folder = folderSementara();

  const bagus = path.join(folder, 'bagus.json');
  fs.writeFileSync(bagus, JSON.stringify([{ cabang: 'a', omzet: 100 }, { cabang: 'b', omzet: 200 }, { cabang: 'c', omzet: 300 }]));
  assert.equal(await bacaTotalOmzet(bagus), 600);

  const kosong = path.join(folder, 'kosong.json');
  fs.writeFileSync(kosong, '[]');
  assert.equal(await bacaTotalOmzet(kosong), 0);

  assert.equal(await bacaTotalOmzet(path.join(folder, 'tidak-ada.json')), null, 'File tidak ada harus menghasilkan null, bukan error');

  const rusak = path.join(folder, 'rusak.json');
  fs.writeFileSync(rusak, '{ ini bukan json');
  assert.equal(await bacaTotalOmzet(rusak), null, 'JSON rusak harus menghasilkan null');
});
