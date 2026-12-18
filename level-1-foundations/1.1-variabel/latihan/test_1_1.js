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

test('Soal 1: menjumlahkan dua angka (bukan menggabung teks)', () => {
  assert.equal(keluaran('jawaban_1.js', [12, 30]), 'Total: 42', 'Input 12 dan 30 harusnya "Total: 42". Ingat: process.argv isinya string!');
  assert.equal(keluaran('jawaban_1.js', [7, 8]), 'Total: 15');
  assert.equal(keluaran('jawaban_1.js', [0.5, 0.25]), 'Total: 0.75');
});

test('Soal 2: umur tahun depan', () => {
  assert.equal(keluaran('jawaban_2.js', ['Budi', 20]), 'Halo, Budi! Tahun depan umur lu 21.');
  assert.equal(keluaran('jawaban_2.js', ['Sari', 17]), 'Halo, Sari! Tahun depan umur lu 18.');
  assert.equal(keluaran('jawaban_2.js', ['Budi Santoso', 30]), 'Halo, Budi Santoso! Tahun depan umur lu 31.');
});
