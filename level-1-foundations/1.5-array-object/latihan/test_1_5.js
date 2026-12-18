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

test('Soal 1: hitungStatistik (min, max, rata) tanpa merusak array asli', () => {
  const { hitungStatistik } = muat('jawaban_1.js');
  assert.equal(typeof hitungStatistik, 'function', 'hitungStatistik belum di-export lewat module.exports');
  const input = [3, 1, 2];
  const salinan = [...input];
  assert.deepEqual(hitungStatistik(input), { min: 1, max: 3, rata: 2 });
  assert.deepEqual(input, salinan, 'Fungsi lu mengubah array aslinya. Ingat: .sort() itu mengubah array aslinya (mutasi)!');
  assert.deepEqual(hitungStatistik([10]), { min: 10, max: 10, rata: 10 });
  assert.deepEqual(hitungStatistik([2, 4, 6, 8]), { min: 2, max: 8, rata: 5 });
  assert.deepEqual(hitungStatistik([-5, 5]), { min: -5, max: 5, rata: 0 });
  assert.deepEqual(hitungStatistik([]), { min: null, max: null, rata: 0 }, 'Array kosong harus menghasilkan { min: null, max: null, rata: 0 }');
});

test('Soal 2: totalPerCabang (data kotor dirapikan dulu)', () => {
  const { totalPerCabang } = muat('jawaban_2.js');
  assert.equal(typeof totalPerCabang, 'function', 'totalPerCabang belum di-export lewat module.exports');
  const data = [
    { cabang: ' Jakarta', jumlah: 100 },
    { cabang: 'bandung', jumlah: 50 },
    { cabang: 'JAKARTA ', jumlah: 200 },
  ];
  assert.deepEqual(totalPerCabang(data), { jakarta: 300, bandung: 50 }, 'Nama cabang harus di-trim dan di-lowercase sebelum dijumlahkan');
  assert.deepEqual(totalPerCabang([]), {});
  assert.deepEqual(totalPerCabang([{ cabang: 'Medan', jumlah: 5 }]), { medan: 5 });
});
