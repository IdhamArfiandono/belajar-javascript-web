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

function fizzbuzz(n) {
  const baris = [];
  for (let i = 1; i <= n; i++) {
    if (i % 15 === 0) baris.push('FizzBuzz');
    else if (i % 3 === 0) baris.push('Fizz');
    else if (i % 5 === 0) baris.push('Buzz');
    else baris.push(String(i));
  }
  return baris;
}

test('Soal 1: jumlah 1 sampai n', () => {
  assert.equal(keluaran('jawaban_1.js', [10]), 'Total: 55');
  assert.equal(keluaran('jawaban_1.js', [100]), 'Total: 5050');
  assert.equal(keluaran('jawaban_1.js', [1]), 'Total: 1');
});

test('Soal 2: FizzBuzz', () => {
  for (const n of [1, 5, 15, 30]) {
    assert.deepEqual(keluaran('jawaban_2.js', [n]).split('\n'), fizzbuzz(n), `FizzBuzz untuk n=${n} belum sesuai`);
  }
});
