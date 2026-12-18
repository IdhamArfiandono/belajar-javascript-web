// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_3.js
// Modul ini nggak butuh npm install. Pesan ExperimentalWarning soal SQLite itu normal.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { siapkan } from '../../_alat/uji.js';

const { FOLDER_INI, baca } = siapkan(import.meta.url, { butuhInstall: false });
const SKEMA = fs.readFileSync(path.join(FOLDER_INI, 'skema.sql'), 'utf8');
const SEED = fs.readFileSync(path.join(FOLDER_INI, 'seed.sql'), 'utf8');

function dbBaru() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec(SKEMA);
  db.exec(SEED);
  return db;
}

function satuQuery(nama) {
  const sql = baca(nama).replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '').trim().replace(/;\s*$/, '');
  assert.ok(sql.length > 0, `${nama} masih kosong`);
  assert.ok(!sql.includes(';'), `${nama} harus berisi SATU query saja`);
  assert.match(sql, /^(SELECT|WITH)\b/i, `${nama} harus diawali SELECT (atau WITH)`);
  return sql;
}

function jalankan(nama) {
  const sql = satuQuery(nama);
  let baris;
  try {
    baris = dbBaru().prepare(sql).all();
  } catch (e) {
    assert.fail(`${nama} error saat dijalankan: ${e.message}`);
  }
  return baris.map((b) => ({ ...b }));
}

function cocok(nama, harap) {
  const hasil = jalankan(nama);
  const kolomHarap = Object.keys(harap[0]);
  if (hasil.length) assert.deepEqual(Object.keys(hasil[0]), kolomHarap, `${nama}: nama/urutan kolom harus ${kolomHarap.join(', ')}`);
  const normal = (rows) => rows.map((r) => Object.fromEntries(Object.entries(r).map(([k, v]) => [k, typeof v === 'bigint' ? Number(v) : v])));
  assert.deepEqual(normal(hasil), harap, `${nama}: hasil belum sesuai (cek filter, JOIN, dan urutan)`);
}

test('q1: cabang aktif di Jakarta', () => {
  cocok('q1.sql', [
    { kode: 'JKT-01', nama: 'Cabang Pusat' },
    { kode: 'JKT-02', nama: 'Cabang Kemang' },
  ]);
});

test('q2: total omzet November per cabang', () => {
  cocok('q2.sql', [
    { kode: 'JKT-01', total_omzet: 12970000 },
    { kode: 'JKT-02', total_omzet: 7680000 },
    { kode: 'SBY-01', total_omzet: 6960000 },
    { kode: 'BDG-01', total_omzet: 5080000 },
    { kode: 'MDN-01', total_omzet: 2230000 },
  ]);
});

test('q3: cabang aktif yang belum lapor 2026-11-05', () => {
  cocok('q3.sql', [
    { kode: 'BDG-01', nama: 'Cabang Dago' },
    { kode: 'MDN-01', nama: 'Cabang Kesawan' },
  ]);
});

test('q4: rata-rata per kota dengan HAVING', () => {
  cocok('q4.sql', [
    { kota: 'Jakarta', rata_rata: 2065000 },
    { kota: 'Surabaya', rata_rata: 1740000 },
  ]);
});

test('q5: 3 laporan November tertinggi', () => {
  cocok('q5.sql', [
    { kode: 'JKT-01', tanggal: '2026-11-02', omzet: 2880000 },
    { kode: 'JKT-01', tanggal: '2026-11-04', omzet: 2700000 },
    { kode: 'JKT-01', tanggal: '2026-11-01', omzet: 2500000 },
  ]);
});

test('q6: capaian termasuk cabang yang belum lapor (LEFT JOIN)', () => {
  const hasil = jalankan('q6.sql');
  assert.ok(hasil.some((r) => r.kode === 'JKT-03'), 'JKT-03 punya target tapi belum lapor: harus tetap muncul dengan total 0. Cek posisi syarat tanggal (ON vs WHERE)');
  assert.ok(!hasil.some((r) => r.kode === 'MDN-01'), 'MDN-01 nggak punya target November, jangan dimunculkan');
  cocok('q6.sql', [
    { kode: 'JKT-01', target_omzet: 60000000, total_omzet: 12970000, persen: 21.6 },
    { kode: 'JKT-02', target_omzet: 45000000, total_omzet: 7680000, persen: 17.1 },
    { kode: 'SBY-01', target_omzet: 50000000, total_omzet: 6960000, persen: 13.9 },
    { kode: 'BDG-01', target_omzet: 40000000, total_omzet: 5080000, persen: 12.7 },
    { kode: 'JKT-03', target_omzet: 30000000, total_omzet: 0, persen: 0 },
  ]);
});

function dbMigrasi() {
  const db = dbBaru();
  for (const f of ['migrasi/001_pengguna.sql', 'migrasi/002_index_laporan.sql']) {
    try {
      db.exec(baca(f));
    } catch (e) {
      assert.fail(`${f} error saat dijalankan: ${e.message}`);
    }
  }
  return db;
}

test('Migrasi 001: tabel pengguna dengan constraint', () => {
  const db = dbMigrasi();
  const tambah = db.prepare('INSERT INTO pengguna (email, nama, peran, cabang_id) VALUES (?, ?, ?, ?)');
  tambah.run('admin@contoh.id', 'Admin', 'ADMIN_PUSAT', null);
  tambah.run('analis@contoh.id', 'Analis', 'ANALIS_PUSAT', null);
  tambah.run('kacab@contoh.id', 'Kepala Dago', 'KEPALA_CABANG', 4);
  const harusGagal = [
    [['admin@contoh.id', 'Dobel', 'ADMIN_PUSAT', null], 'email dobel'],
    [['x1@contoh.id', 'X', 'SUPERADMIN', null], 'peran di luar daftar'],
    [['x2@contoh.id', 'X', 'KEPALA_CABANG', null], 'KEPALA_CABANG tanpa cabang_id'],
    [['x3@contoh.id', 'X', 'ADMIN_PUSAT', 1], 'ADMIN_PUSAT dengan cabang_id'],
    [['x4@contoh.id', 'X', 'KEPALA_CABANG', 999], 'cabang_id yang nggak ada (foreign key)'],
    [['x5@contoh.id', null, 'ANALIS_PUSAT', null], 'nama NULL'],
    [[null, 'X', 'ANALIS_PUSAT', null], 'email NULL'],
  ];
  for (const [nilai, alasan] of harusGagal) {
    assert.throws(() => tambah.run(...nilai), `Database harus menolak: ${alasan}`);
  }
  assert.equal(db.prepare('SELECT COUNT(*) AS n FROM pengguna').get().n, 3);
});

test('Migrasi 002: index laporan_harian(tanggal) dipakai', () => {
  const db = dbMigrasi();
  const index = db.prepare("PRAGMA index_list('laporan_harian')").all();
  const adaTanggal = index.some(({ name }) => db.prepare(`PRAGMA index_info('${name}')`).all()[0]?.name === 'tanggal');
  assert.ok(adaTanggal, 'Belum ada index yang kolom pertamanya tanggal di laporan_harian');
  const rencana = db.prepare("EXPLAIN QUERY PLAN SELECT * FROM laporan_harian WHERE tanggal = '2026-11-05'").all();
  assert.ok(rencana.some((r) => /USING INDEX/i.test(r.detail)), 'Query per tanggal belum memakai index');
});
