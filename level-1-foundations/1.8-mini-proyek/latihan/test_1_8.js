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

function folderKosong() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'tes18-'));
}

// Jalankan penjualan.js di folder tertentu (cwd), persis seperti user ngetik di terminal
function jalan(cwd, ...args) {
  return jalankan('penjualan.js', args, { cwd });
}

function teks(hasil) {
  return (hasil.stdout + hasil.stderr).replace(/\r\n/g, '\n').trim();
}

test('ringkas dan top saat data masih kosong', () => {
  const cwd = folderKosong();
  const r = jalan(cwd, 'ringkas');
  assert.equal(r.status, 0, `Program error:\n${r.stderr}`);
  assert.equal(teks(r), 'Belum ada data');
  const t = jalan(cwd, 'top');
  assert.equal(t.status, 0, `Program error:\n${t.stderr}`);
  assert.equal(teks(t), 'Belum ada data');
});

test('tambah: nama cabang dirapikan, data tersimpan di penjualan.json', () => {
  const cwd = folderKosong();
  const r = jalan(cwd, 'tambah', '  Jakarta ', '150');
  assert.equal(r.status, 0, `Program error:\n${r.stderr}`);
  assert.equal(teks(r), 'Tersimpan: jakarta 150');
  const file = path.join(cwd, 'penjualan.json');
  assert.ok(fs.existsSync(file), 'penjualan.json harus dibuat di folder tempat program dijalankan');
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), [{ cabang: 'jakarta', jumlah: 150 }]);
});

test('ringkas: total per cabang (terbesar dulu), lalu total keseluruhan; top: cabang terbaik', () => {
  const cwd = folderKosong();
  for (const [cabang, jumlah] of [['Jakarta', 100], ['bandung', 50], ['JAKARTA', 200], ['surabaya', 50]]) {
    const r = jalan(cwd, 'tambah', cabang, jumlah);
    assert.equal(r.status, 0, `Program error:\n${r.stderr}`);
  }
  assert.deepEqual(
    teks(jalan(cwd, 'ringkas')).split('\n'),
    ['jakarta: 300', 'bandung: 50', 'surabaya: 50', 'Total: 400'],
    'Urutan: total terbesar dulu; kalau sama, urut abjad nama cabang',
  );
  assert.equal(teks(jalan(cwd, 'top')), 'Cabang terbaik: jakarta');
});

test('jumlah yang salah ditolak (exit code 1) dan tidak disimpan', () => {
  const cwd = folderKosong();
  for (const salah of ['abc', '-5', '0', '']) {
    const r = jalan(cwd, 'tambah', 'jakarta', salah);
    assert.equal(r.status, 1, `Jumlah "${salah}" harusnya ditolak dengan exit code 1`);
    assert.ok(teks(r).includes('Error: jumlah harus angka positif'), `Pesan error untuk "${salah}" belum sesuai`);
  }
  const tanpaJumlah = jalan(cwd, 'tambah', 'jakarta');
  assert.equal(tanpaJumlah.status, 1, 'Tanpa jumlah harusnya ditolak dengan exit code 1');
  assert.equal(teks(jalan(cwd, 'ringkas')), 'Belum ada data', 'Data yang ditolak tidak boleh tersimpan');
});

test('perintah tidak dikenal', () => {
  const cwd = folderKosong();
  const r = jalan(cwd, 'hapus-semua');
  assert.equal(r.status, 1);
  assert.ok(teks(r).includes('Perintah tidak dikenal'));
  assert.equal(jalan(cwd).status, 1, 'Tanpa perintah juga harus exit code 1');
});
