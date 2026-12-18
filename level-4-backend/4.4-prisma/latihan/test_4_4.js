// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_4.js
// Tes ini TIDAK menjalankan Prisma sungguhan. Ia membaca schema.prisma lu dan memakai "client palsu".
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);

// Parser sederhana: { Model: { field: 'baris lengkap', '@@': ['@@unique(...)', ...] } }
function bacaSkema() {
  const teks = baca('prisma/schema.prisma').replace(/\/\/.*$/gm, '');
  const blok = {};
  for (const m of teks.matchAll(/^\s*(model|enum|datasource|generator)\s+(\w+)\s*\{([\s\S]*?)^\s*\}/gm)) {
    const [, jenis, nama, isi] = m;
    const field = { '@@': [], jenis };
    for (const baris of isi.split('\n').map((b) => b.trim()).filter(Boolean)) {
      if (baris.startsWith('@@')) field['@@'].push(baris.replace(/\s+/g, ''));
      else field[baris.split(/\s+/)[0]] = baris;
    }
    blok[nama] = field;
  }
  return blok;
}

function model(skema, nama) {
  assert.ok(skema[nama]?.jenis === 'model', `model ${nama} belum ada di schema.prisma`);
  return skema[nama];
}
function field(m, namaModel, nama, pola, pesan) {
  assert.ok(m[nama], `${namaModel}.${nama} belum ada`);
  if (pola) assert.match(m[nama], pola, pesan ?? `${namaModel}.${nama} belum sesuai: "${m[nama]}"`);
  return m[nama];
}
const relasiKe = (m, target) => Object.values(m).some((b) => typeof b === 'string' && new RegExp(`^\\w+\\s+${target}\\??\\s+@relation\\(\\s*fields:\\s*\\[\\s*\\w+\\s*\\]\\s*,\\s*references:\\s*\\[\\s*id\\s*\\]`).test(b));
const daftarKe = (m, target) => Object.values(m).some((b) => typeof b === 'string' && new RegExp(`^\\w+\\s+${target}\\[\\]`).test(b));

test('Soal 1: datasource postgresql dan enum Peran', () => {
  const s = bacaSkema();
  assert.ok(Object.values(s).some((b) => b.jenis === 'datasource' && /provider\s*=\s*"postgresql"/.test(Object.values(b).join('\n'))), 'datasource db dengan provider = "postgresql" belum ada');
  assert.equal(s.Peran?.jenis, 'enum', 'enum Peran belum ada');
  for (const p of ['ADMIN_PUSAT', 'ANALIS_PUSAT', 'KEPALA_CABANG']) assert.ok(p in s.Peran, `enum Peran belum punya ${p}`);
});

test('Soal 1: model Cabang dan Pengguna', () => {
  const s = bacaSkema();
  const c = model(s, 'Cabang');
  field(c, 'Cabang', 'id', /Int\s+@id\s+@default\(autoincrement\(\)\)/);
  field(c, 'Cabang', 'kode', /String\b.*@unique/, 'Cabang.kode harus String dan @unique');
  for (const f of ['nama', 'kota']) field(c, 'Cabang', f, /String/);
  field(c, 'Cabang', 'aktif', /Boolean\b.*@default\(true\)/);
  assert.ok(daftarKe(c, 'LaporanHarian'), 'Cabang belum punya field daftar LaporanHarian[]');
  assert.ok(daftarKe(c, 'TargetBulanan'), 'Cabang belum punya field daftar TargetBulanan[]');
  const p = model(s, 'Pengguna');
  field(p, 'Pengguna', 'email', /String\b.*@unique/);
  field(p, 'Pengguna', 'passwordHash', /String/);
  field(p, 'Pengguna', 'peran', /^peran\s+Peran\b/);
  field(p, 'Pengguna', 'cabangId', /Int\?/, 'Pengguna.cabangId harus opsional (Int?): admin & analis nggak punya cabang');
  assert.ok(relasiKe(p, 'Cabang'), 'Pengguna belum punya relasi ke Cabang: cabang Cabang? @relation(fields: [cabangId], references: [id])');
});

test('Soal 1: TargetBulanan, LaporanHarian, AuditLog', () => {
  const s = bacaSkema();
  const t = model(s, 'TargetBulanan');
  for (const f of ['tahun', 'bulan']) field(t, 'TargetBulanan', f, /Int/);
  const target = field(t, 'TargetBulanan', 'targetOmzet');
  assert.ok(!/\bFloat\b/.test(target), 'targetOmzet jangan Float. Pakai BigInt, Int, atau Decimal');
  assert.ok(relasiKe(t, 'Cabang'), 'TargetBulanan belum punya relasi ke Cabang');
  assert.ok(t['@@'].includes('@@unique([cabangId,tahun,bulan])'), 'TargetBulanan butuh @@unique([cabangId, tahun, bulan])');

  const l = model(s, 'LaporanHarian');
  field(l, 'LaporanHarian', 'tanggal', /DateTime\b.*@db\.Date/, 'LaporanHarian.tanggal harus DateTime @db.Date');
  const omzet = field(l, 'LaporanHarian', 'omzet');
  assert.ok(!/\bFloat\b/.test(omzet), 'omzet jangan Float. Pakai BigInt, Int, atau Decimal');
  field(l, 'LaporanHarian', 'transaksi', /Int/);
  field(l, 'LaporanHarian', 'dibuatPada', /DateTime\b.*@default\(now\(\)\)/);
  assert.ok(relasiKe(l, 'Cabang'), 'LaporanHarian belum punya relasi ke Cabang');
  assert.ok(l['@@'].includes('@@unique([cabangId,tanggal])'), 'LaporanHarian butuh @@unique([cabangId, tanggal])');
  assert.ok(l['@@'].some((x) => /^@@index\(\[tanggal[\],]/.test(x)), 'LaporanHarian butuh @@index([tanggal])');

  const a = model(s, 'AuditLog');
  for (const f of ['aksi', 'entitas']) field(a, 'AuditLog', f, /String/);
  field(a, 'AuditLog', 'entitasId', /Int/);
  field(a, 'AuditLog', 'aktorId', /Int/);
  field(a, 'AuditLog', 'dibuatPada', /DateTime/);
});

test('Soal 1: seed idempoten dan .env.example', () => {
  const seed = tanpaKomentar(baca('prisma/seed.ts'));
  assert.ok((seed.match(/\.upsert\s*\(/g) ?? []).length >= 1, 'seed.ts harus memakai upsert supaya aman dijalankan berkali-kali');
  assert.ok(!/\.create\s*\(\s*\{\s*data:\s*\{\s*kode/.test(seed), 'Jangan create cabang langsung di seed (jalan dua kali = data dobel). Pakai upsert');
  assert.match(baca('.env.example'), /^DATABASE_URL=/m, '.env.example belum punya DATABASE_URL=');
});

test('Soal 2: whereLaporan dan paginasi', async () => {
  const q = await muat('query.ts');
  cekAturanTs('query.ts', baca('query.ts'));
  assert.deepEqual(q.whereLaporan({}), {});
  assert.deepEqual(q.whereLaporan({ cabangId: 3 }), { cabangId: 3 });
  assert.deepEqual(q.whereLaporan({ dari: '2026-11-01', sampai: '2026-11-30' }), {
    tanggal: { gte: new Date('2026-11-01T00:00:00.000Z'), lte: new Date('2026-11-30T00:00:00.000Z') },
  });
  assert.deepEqual(q.whereLaporan({ sampai: '2026-11-30' }), { tanggal: { lte: new Date('2026-11-30T00:00:00.000Z') } });
  assert.deepEqual(q.whereLaporan({ cabangId: 1, minOmzet: 1000000, dari: '2026-11-05' }), {
    cabangId: 1,
    tanggal: { gte: new Date('2026-11-05T00:00:00.000Z') },
    omzet: { gte: 1000000 },
  });
  const tanpaUndefined = q.whereLaporan({ cabangId: undefined, minOmzet: undefined });
  assert.deepEqual(Object.keys(tanpaUndefined), [], 'kunci yang nilainya undefined jangan dimasukkan');
  assert.deepEqual(q.paginasi(1, 10), { skip: 0, take: 10 });
  assert.deepEqual(q.paginasi(3, 25), { skip: 50, take: 25 });
});

function klienPalsu() {
  const log = [];
  const catat = (nama, hasil) => async (args) => { log.push([nama, args]); return typeof hasil === 'function' ? hasil(args) : hasil; };
  const bikin = (prefix) => ({
    laporanHarian: {
      findMany: catat(`${prefix}laporanHarian.findMany`, [{ id: 1, cabang: { kode: 'JKT-01' } }]),
      count: catat(`${prefix}laporanHarian.count`, 41),
      create: catat(`${prefix}laporanHarian.create`, (args) => ({ id: 77, ...args.data })),
      findUnique: catat(`${prefix}laporanHarian.findUnique`, null),
    },
    cabang: { findUnique: catat(`${prefix}cabang.findUnique`, null), findMany: catat(`${prefix}cabang.findMany`, []) },
    auditLog: { create: catat(`${prefix}auditLog.create`, { id: 1 }) },
  });
  const db = bikin('');
  db.$transaction = async (fn) => {
    log.push(['$transaction']);
    return fn(bikin('tx.'));
  };
  return { db, log };
}

test('Soal 2: daftarLaporan = 1 findMany (dengan include) + 1 count, tanpa N+1', async () => {
  const q = await muat('query.ts');
  const { db, log } = klienPalsu();
  const hasil = await q.daftarLaporan(db, { cabangId: 2 }, 2, 20);
  assert.deepEqual(hasil, { data: [{ id: 1, cabang: { kode: 'JKT-01' } }], total: 41 });
  const nama = log.map(([n]) => n).sort();
  assert.deepEqual(nama, ['laporanHarian.count', 'laporanHarian.findMany'], `Harusnya tepat 2 query, tapi yang terjadi: ${nama.join(', ')}`);
  const [, args] = log.find(([n]) => n === 'laporanHarian.findMany');
  assert.deepEqual(args.where, { cabangId: 2 });
  assert.deepEqual(args.include, { cabang: true }, 'Pakai include: { cabang: true } supaya data cabang ikut dalam satu query');
  assert.deepEqual(args.orderBy, [{ tanggal: 'desc' }, { cabangId: 'asc' }]);
  assert.equal(args.skip, 20);
  assert.equal(args.take, 20);
  assert.deepEqual(log.find(([n]) => n === 'laporanHarian.count')[1], { where: { cabangId: 2 } });
});

test('Soal 2: simpanLaporan memakai transaksi dan tx', async () => {
  const q = await muat('query.ts');
  const { db, log } = klienPalsu();
  const data = { cabangId: 4, tanggal: new Date('2026-11-05T00:00:00.000Z'), omzet: 2500000, transaksi: 90 };
  const hasil = await q.simpanLaporan(db, data, 9);
  assert.equal(hasil.id, 77);
  const nama = log.map(([n]) => n);
  assert.deepEqual(nama, ['$transaction', 'tx.laporanHarian.create', 'tx.auditLog.create'], `Urutan yang terjadi: ${nama.join(', ')}. Semua query harus lewat tx di dalam $transaction`);
  assert.deepEqual(log[1][1], { data });
  assert.deepEqual(log[2][1], { data: { aksi: 'BUAT', entitas: 'laporan', entitasId: 77, aktorId: 9 } });
});
