// Penilaian otomatis Ujian Gerbang Level 3. Jalankan dari folder ini:  node test_3_ujian.js
// Butuh waktu 10-30 detik. Pesan ExperimentalWarning soal SQLite itu normal.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const FOLDER_INI = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;

function lokasi(nama) {
  const p = path.join(DIR, nama);
  assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
  return p;
}
const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');
const ASLI = fs.readFileSync(path.join(FOLDER_INI, 'kode_ai_ujian.js'), 'utf8');

const PERBAIKAN = {
  batas: ['if (rasio > 0.9)', 'if (rasio >= 0.9)'],
  efisien: [
    /export function cariDuplikatKode\(daftar\) \{[\s\S]*?\n\}\n/,
    `export function cariDuplikatKode(daftar) {
  const jumlah = new Map();
  for (const { kode } of daftar) jumlah.set(kode, (jumlah.get(kode) ?? 0) + 1);
  return [...jumlah].filter(([, n]) => n > 1).map(([kode]) => kode);
}
`,
  ],
  keamanan: [
    /export function daftarCabang\(db, \{ kota, urutan = 'kode' \}\) \{[\s\S]*?\n\}\n/,
    `export function daftarCabang(db, { kota, urutan = 'kode' }) {
  const turun = urutan.startsWith('-');
  const nama = turun ? urutan.slice(1) : urutan;
  if (!['kode', 'nama', 'omzet'].includes(nama)) throw new Error('Urutan tidak valid');
  return db
    .prepare(\`SELECT kode, nama, kota, omzet FROM cabang WHERE kota = ? ORDER BY \${nama} \${turun ? 'DESC' : 'ASC'}\`)
    .all(kota);
}
`,
  ],
};

function terapkan(kode, daftar) {
  let hasil = kode;
  for (const kunci of daftar) {
    const [cari, ganti] = PERBAIKAN[kunci];
    const baru = hasil.replace(cari, ganti);
    assert.notEqual(baru, hasil, `Perbaikan ${kunci} gagal diterapkan: kode_ai_ujian.js jangan diedit`);
    hasil = baru;
  }
  return hasil;
}

function tulisModul(kode) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'ujian3-'));
  const file = path.join(folder, 'impl.mjs');
  fs.writeFileSync(file, kode);
  return pathToFileURL(file).href;
}

function jalankanTesMurid(kode) {
  const env = { ...process.env, IMPL_UJIAN: tulisModul(kode) };
  delete env.NODE_TEST_CONTEXT;
  const hasil = spawnSync(process.execPath, ['--test', '--test-reporter=spec', lokasi('tes_ujian.js')], {
    cwd: DIR,
    encoding: 'utf8',
    timeout: 60000,
    env,
  });
  return { lulus: hasil.status === 0, teks: `${hasil.stdout ?? ''}${hasil.stderr ?? ''}`, timeout: hasil.error?.code === 'ETIMEDOUT' };
}

test('Langkah 1: laporan.md punya tiga bagian yang terisi', () => {
  const isi = baca('laporan.md');
  const bagian = {};
  let sekarang = null;
  for (const baris of isi.split(/\r?\n/)) {
    const judul = baris.match(/^##\s+(.+?)\s*$/);
    if (judul) {
      sekarang = judul[1].trim();
      bagian[sekarang] = '';
    } else if (sekarang) {
      bagian[sekarang] += `${baris}\n`;
    }
  }
  for (const nama of ['Celah keamanan', 'Bug batas', 'Tidak efisien']) {
    assert.ok(nama in bagian, `Judul "## ${nama}" belum ada di laporan.md`);
    const kata = bagian[nama].split(/\s+/).filter(Boolean).length;
    assert.ok(kata >= 30, `Bagian "${nama}" baru ${kata} kata, minimal 30`);
  }
});

test('Langkah 2: tes lu LULUS di versi yang benar', () => {
  const { lulus, teks } = jalankanTesMurid(terapkan(ASLI, ['batas', 'efisien', 'keamanan']));
  assert.ok(lulus, `Tes lu gagal di versi yang benar. Mungkin tes lu salah paham perilakunya:\n${teks.slice(-3000)}`);
});

test('Langkah 2: tes lu GAGAL di kode AI asli', () => {
  const { lulus } = jalankanTesMurid(ASLI);
  assert.ok(!lulus, 'Tes lu lolos di kode AI yang masih punya 3 kelemahan');
});

for (const [sisa, petunjuk] of [
  ['keamanan', 'celah keamanan (coba input urutan yang bukan nama kolom)'],
  ['batas', 'bug batas (coba angka yang TEPAT di batas)'],
  ['efisien', 'fungsi lambat (ukur waktunya dengan data besar)'],
]) {
  test(`Langkah 2: tes lu menangkap ${sisa} walau dua kelemahan lain sudah diperbaiki`, () => {
    const lainnya = Object.keys(PERBAIKAN).filter((k) => k !== sisa);
    const { lulus } = jalankanTesMurid(terapkan(ASLI, lainnya));
    assert.ok(!lulus, `Belum ada tes lu yang menangkap ${petunjuk}`);
  });
}

function dbContoh() {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE cabang (kode TEXT PRIMARY KEY, nama TEXT, kota TEXT, omzet INTEGER);
           CREATE TABLE pengguna (email TEXT, password_hash TEXT);
           INSERT INTO pengguna VALUES ('admin@contoh.id', 'rahasia');`);
  const tambah = db.prepare('INSERT INTO cabang VALUES (?, ?, ?, ?)');
  for (const baris of [
    ['JKT-02', 'Kemang', 'Jakarta', 500],
    ['JKT-01', 'Pusat', 'Jakarta', 900],
    ['JKT-03', 'Blok M', 'Jakarta', 700],
    ['BDG-01', 'Dago', 'Bandung', 400],
  ]) tambah.run(...baris);
  return db;
}

test('Langkah 3: jawaban_ujian.js memperbaiki celah keamanan tanpa merusak fitur', async () => {
  const { daftarCabang } = await import(pathToFileURL(lokasi('jawaban_ujian.js')).href);
  const db = dbContoh();
  const kode = (opsi) => daftarCabang(db, { kota: 'Jakarta', ...opsi }).map((c) => c.kode);
  assert.deepEqual(kode({}), ['JKT-01', 'JKT-02', 'JKT-03']);
  assert.deepEqual(kode({ urutan: '-omzet' }), ['JKT-01', 'JKT-03', 'JKT-02']);
  assert.deepEqual(kode({ urutan: 'nama' }), ['JKT-03', 'JKT-02', 'JKT-01']);
  assert.deepEqual(kode({ urutan: '-kode' }), ['JKT-03', 'JKT-02', 'JKT-01']);
  assert.deepEqual(daftarCabang(db, { kota: "' OR '1'='1" }).length, 0);
  for (const jahat of [
    '(SELECT password_hash FROM pengguna)',
    "(CASE WHEN (SELECT substr(password_hash,1,1) FROM pengguna)='r' THEN kode ELSE nama END)",
    'kode; DROP TABLE cabang',
    'password_hash',
    '-',
    '',
    '--kode',
  ]) {
    assert.throws(() => daftarCabang(db, { kota: 'Jakarta', urutan: jahat }), { message: 'Urutan tidak valid' }, `urutan ${JSON.stringify(jahat)} harus ditolak`);
  }
});

test('Langkah 3: jawaban_ujian.js memperbaiki bug batas', async () => {
  const { statusCabang } = await import(pathToFileURL(lokasi('jawaban_ujian.js')).href);
  for (const [omzet, status] of [[90, 'hijau'], [100, 'hijau'], [89.99, 'kuning'], [70, 'kuning'], [69.99, 'merah'], [0, 'merah']]) {
    assert.equal(statusCabang(omzet, 100), status, `omzet ${omzet} dari target 100`);
  }
  assert.throws(() => statusCabang(10, 0), RangeError);
});

test('Langkah 3: jawaban_ujian.js memperbaiki fungsi lambat', async () => {
  const { cariDuplikatKode } = await import(pathToFileURL(lokasi('jawaban_ujian.js')).href);
  assert.deepEqual(cariDuplikatKode([{ kode: 'A' }, { kode: 'B' }, { kode: 'A' }, { kode: 'C' }, { kode: 'B' }, { kode: 'A' }]), ['A', 'B']);
  assert.deepEqual(cariDuplikatKode([{ kode: 'B' }, { kode: 'A' }, { kode: 'A' }, { kode: 'B' }]), ['B', 'A'], 'urut kemunculan pertama');
  assert.deepEqual(cariDuplikatKode([]), []);
  const besar = Array.from({ length: 200000 }, (_, i) => ({ kode: `K${i}` }));
  besar.push({ kode: 'K5' }, { kode: 'K199999' });
  const mulai = performance.now();
  const hasil = cariDuplikatKode(besar);
  const lama = performance.now() - mulai;
  assert.deepEqual(hasil, ['K5', 'K199999']);
  assert.ok(lama < 1000, `200.000 item butuh ${Math.round(lama)} ms. Harusnya jauh di bawah 1 detik`);
});

test('Langkah 3: fungsi yang tadinya benar tetap benar', async () => {
  const m = await import(pathToFileURL(lokasi('jawaban_ujian.js')).href);
  assert.equal(m.totalOmzet([{ omzet: 1 }, { omzet: 2 }]), 3);
  assert.equal(m.totalOmzet([]), 0);
  assert.equal(m.formatPersen(0.876), '87,6%');
  assert.equal(m.formatPersen(1), '100,0%');
});
