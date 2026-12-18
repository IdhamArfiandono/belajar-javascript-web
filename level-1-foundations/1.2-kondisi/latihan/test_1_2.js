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

test('Soal 1: grade nilai (perhatikan batas 85, 70, 55)', () => {
  const kasus = [[100, 'A'], [85, 'A'], [84, 'B'], [70, 'B'], [69, 'C'], [55, 'C'], [54, 'D'], [0, 'D']];
  for (const [nilai, grade] of kasus) {
    assert.equal(keluaran('jawaban_1.js', [nilai]), `Grade: ${grade}`, `Nilai ${nilai} harusnya "Grade: ${grade}"`);
  }
});

test('Soal 2: tahun kabisat', () => {
  const kasus = [[2000, 'Kabisat'], [2400, 'Kabisat'], [2024, 'Kabisat'], [1900, 'Bukan kabisat'], [2100, 'Bukan kabisat'], [2023, 'Bukan kabisat']];
  for (const [tahun, jawaban] of kasus) {
    assert.equal(keluaran('jawaban_2.js', [tahun]), jawaban, `Tahun ${tahun} harusnya "${jawaban}"`);
  }
});
