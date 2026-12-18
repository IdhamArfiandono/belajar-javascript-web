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

test('Soal 1: celsiusKeFahrenheit (function declaration, pakai return)', () => {
  assert.match(sumberKode('jawaban_1.js'), /function\s+celsiusKeFahrenheit/, 'Soal 1 harus pakai function declaration: function celsiusKeFahrenheit(...)');
  const { celsiusKeFahrenheit } = muat('jawaban_1.js');
  assert.equal(typeof celsiusKeFahrenheit, 'function', 'Fungsi celsiusKeFahrenheit belum di-export lewat module.exports');
  for (const [c, f] of [[0, 32], [100, 212], [-40, -40]]) {
    const hasil = celsiusKeFahrenheit(c);
    assert.notEqual(hasil, undefined, 'Fungsi lu mengembalikan undefined. Pakai return, bukan cuma console.log!');
    assert.equal(hasil, f, `${c}°C harusnya ${f}°F`);
  }
  assert.ok(Math.abs(celsiusKeFahrenheit(37) - 98.6) < 1e-9);
});

test('Soal 2: hitungParkir (arrow function)', () => {
  assert.ok(sumberKode('jawaban_2.js').includes('=>'), 'Soal 2 harus pakai arrow function (=>)');
  const { hitungParkir } = muat('jawaban_2.js');
  assert.equal(typeof hitungParkir, 'function', 'Fungsi hitungParkir belum di-export lewat module.exports');
  for (const [jam, biaya] of [[1, 5000], [2, 5000], [3, 7000], [5, 11000], [10, 21000]]) {
    assert.equal(hitungParkir(jam), biaya, `Parkir ${jam} jam harusnya ${biaya}`);
  }
});
