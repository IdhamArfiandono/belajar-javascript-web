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

test('Soal 1: hitungRataRata aman untuk list kosong dan string angka', () => {
  const { hitungRataRata } = muat('jawaban_1.js');
  assert.equal(typeof hitungRataRata, 'function', 'hitungRataRata belum di-export lewat module.exports');
  assert.equal(hitungRataRata([10, 20, 30]), 20, 'Untuk [10, 20, 30] harusnya 20. Cek batas loop-nya (off-by-one).');
  assert.equal(hitungRataRata(['10', '20']), 15, 'String angka harus dihitung sebagai angka, bukan digabung.');
  assert.equal(hitungRataRata([]), 0, 'List kosong harus menghasilkan 0 (bukan NaN).');
  assert.equal(hitungRataRata([5]), 5);
  assert.equal(hitungRataRata([1, 2]), 1.5);
});

test('Soal 2: ringkasUser tidak crash walau data tidak lengkap', () => {
  const { ringkasUser } = muat('jawaban_2.js');
  assert.equal(typeof ringkasUser, 'function', 'ringkasUser belum di-export lewat module.exports');
  assert.equal(ringkasUser({ nama: 'Budi Santoso', alamat: { kota: 'Bandung' } }), 'Budi dari Bandung');
  assert.equal(ringkasUser({ nama: 'Sari Dewi' }), 'Sari dari kota tidak diketahui');
  assert.equal(ringkasUser({ nama: 'Budi', alamat: null }), 'Budi dari kota tidak diketahui');
  assert.equal(ringkasUser({ alamat: { kota: 'Medan' } }), 'Anonim dari Medan');
  assert.equal(ringkasUser({}), 'Anonim dari kota tidak diketahui');
});
