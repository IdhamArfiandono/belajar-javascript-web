// Tes otomatis GERBANG Level 4. Jalankan dari folder ini:  node test_4_11.js
// Proyek lu ada di folder latihan/inventaris/. Lihat soal.md untuk kontrak lengkapnya.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { parse } from 'yaml';
import { siapkan, nyalakan, klien, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { DIR, akar, baca, muat } = siapkan(import.meta.url);
const P = 'inventaris';
const ada = (rel) => fs.existsSync(path.join(DIR, P, rel));

const PASSWORD = { admin: 'admin-pusat-123', analis: 'analis-pusat-123', kacab1: 'kacab-jakarta-1', kacab2: 'kacab-bandung-2' };

async function siapkanServer() {
  const { hashPassword } = await muat(`${P}/src/password.ts`);
  const { buatRepoMemori } = await muat(`${P}/src/repo-memori.ts`);
  const { buatApp } = await muat(`${P}/src/app.ts`);
  const seed = {
    cabang: [{ id: 1, kode: 'JKT-01', nama: 'Cabang Pusat' }, { id: 2, kode: 'BDG-01', nama: 'Cabang Dago' }],
    pengguna: [
      { id: 1, email: 'admin@inventaris.id', nama: 'Admin', passwordHash: await hashPassword(PASSWORD.admin), peran: 'ADMIN_PUSAT', cabangId: null },
      { id: 2, email: 'analis@inventaris.id', nama: 'Analis', passwordHash: await hashPassword(PASSWORD.analis), peran: 'ANALIS_PUSAT', cabangId: null },
      { id: 3, email: 'kacab1@inventaris.id', nama: 'Kacab Jakarta', passwordHash: await hashPassword(PASSWORD.kacab1), peran: 'KEPALA_CABANG', cabangId: 1 },
      { id: 4, email: 'kacab2@inventaris.id', nama: 'Kacab Bandung', passwordHash: await hashPassword(PASSWORD.kacab2), peran: 'KEPALA_CABANG', cabangId: 2 },
    ],
    barang: [
      { id: 1, cabangId: 1, sku: 'GLA-01', nama: 'Gula 1kg', stok: 10, stokMinimum: 5 },
      { id: 2, cabangId: 1, sku: 'MNY-02', nama: 'Minyak Goreng 2L', stok: 3, stokMinimum: 5 },
      { id: 3, cabangId: 2, sku: 'GLA-01', nama: 'Gula 1kg', stok: 0, stokMinimum: 2 },
      { id: 4, cabangId: 2, sku: 'BRS-05', nama: 'Beras 5kg', stok: 40, stokMinimum: 10 },
    ],
  };
  const repo = await buatRepoMemori(seed);
  const waktu = { t: Date.UTC(2026, 10, 5, 2, 0, 0) };
  const app = buatApp({ repo, sekarang: () => waktu.t });
  const server = await nyalakan(app);
  const masuk = async (siapa) => {
    const k = klien(server.url);
    const r = await k.post('/api/auth/login', { email: `${siapa}@inventaris.id`, password: PASSWORD[siapa] });
    assert.equal(r.status, 200, `login ${siapa} gagal: ${r.teks}`);
    return k;
  };
  return { ...server, waktu, masuk, anonim: () => klien(server.url) };
}

async function dengan(fn) {
  const s = await siapkanServer();
  try {
    await fn(s);
  } finally {
    await s.tutup();
  }
}
const kode = (r) => r.body?.error?.kode;
const ids = (r) => r.body?.data?.map((b) => b.id);

test('Struktur: src tanpa any, README, Docker, env, schema', () => {
  for (const f of ['src/app.ts', 'src/repo.ts', 'src/repo-memori.ts', 'src/password.ts', 'src/server.ts']) {
    assert.ok(ada(f), `${P}/${f} belum ada`);
  }
  for (const f of fs.readdirSync(path.join(DIR, P, 'src')).filter((n) => n.endsWith('.ts'))) {
    cekAturanTs(`src/${f}`, baca(`${P}/src/${f}`));
  }
  const readme = baca(`${P}/README.md`);
  const judul = [...readme.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].toLowerCase());
  for (const kata of ['cara menjalankan', 'endpoint', 'peran', 'keputusan desain']) {
    assert.ok(judul.some((j) => j.includes(kata)), `README.md butuh bagian "## ..." yang memuat "${kata}"`);
  }
  assert.ok(ada('Dockerfile'), 'Dockerfile belum ada');
  const nama = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'].find(ada);
  assert.ok(nama, 'compose.yaml belum ada');
  const c = parse(baca(`${P}/${nama}`));
  assert.match(String(c?.services?.db?.image ?? ''), /^postgres:[^:\s]+$/, 'compose: service db dengan image postgres:<versi>');
  assert.ok(JSON.stringify(c.services.db.healthcheck ?? '').includes('pg_isready'), 'compose: db butuh healthcheck pg_isready');
  assert.ok(Object.values(c.services).some((s) => s.build && s.depends_on?.db?.condition === 'service_healthy'), 'compose: service app butuh depends_on db condition service_healthy');
  assert.ok(ada('.env.example'), '.env.example belum ada');
  const gi = baca(`${P}/.gitignore`);
  assert.match(gi, /^\/?\.env\/?$/m, '.gitignore harus berisi .env');
  assert.match(gi, /^\/?node_modules\/?$/m, '.gitignore harus berisi node_modules');
  const punyaSkema = ada('prisma/schema.prisma') || (ada('migrasi') && fs.readdirSync(path.join(DIR, P, 'migrasi')).some((f) => f.endsWith('.sql')));
  assert.ok(punyaSkema, 'Butuh prisma/schema.prisma atau folder migrasi/ berisi .sql');
});

test('Tes lu sendiri: minimal 10 dan semuanya lulus', () => {
  assert.ok(ada('tes'), `Folder ${P}/tes belum ada`);
  const file = fs.readdirSync(path.join(DIR, P, 'tes')).filter((f) => f.endsWith('.test.ts'));
  assert.ok(file.length >= 1, 'Belum ada file *.test.ts di tes/');
  const jumlah = file.reduce((n, f) => n + (tanpaKomentar(baca(`${P}/tes/${f}`)).match(/\b(test|it)\s*\(/g) ?? []).length, 0);
  assert.ok(jumlah >= 10, `Baru ${jumlah} tes, minimal 10`);
  const folder = path.join(akar, P);
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const hasil = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...file.map((f) => path.join('tes', f))], { cwd: folder, encoding: 'utf8', timeout: 180000, env });
  assert.equal(hasil.status, 0, `Tes lu sendiri gagal:\n${`${hasil.stdout}${hasil.stderr}`.slice(-3000)}`);
});

test('Auth: login, me, logout, dan 401', async () => {
  await dengan(async ({ masuk, anonim }) => {
    const a = anonim();
    assert.equal(kode(await a.get('/api/barang')), 'BELUM_LOGIN');
    assert.equal(kode(await a.get('/api/auth/me')), 'BELUM_LOGIN');
    const gagal = await a.post('/api/auth/login', { email: 'admin@inventaris.id', password: 'salah-salah-salah' });
    assert.equal(gagal.status, 401);
    assert.equal(kode(gagal), 'LOGIN_GAGAL');
    assert.equal((await a.post('/api/auth/login', { email: 'admin@inventaris.id' })).status, 400);
    const k = await masuk('kacab1');
    const me = await k.get('/api/auth/me');
    assert.deepEqual(me.body, { id: 3, email: 'kacab1@inventaris.id', nama: 'Kacab Jakarta', peran: 'KEPALA_CABANG', cabangId: 1 });
    assert.ok(!me.teks.includes('passwordHash'));
    const login = await anonim().post('/api/auth/login', { email: 'admin@inventaris.id', password: PASSWORD.admin });
    const kue = login.setCookie.find((c) => c.startsWith('sid='));
    assert.ok(kue && /HttpOnly/i.test(kue) && /SameSite=Lax/i.test(kue), 'cookie sid harus HttpOnly dan SameSite=Lax');
    assert.equal((await k.post('/api/auth/logout')).status, 204);
    assert.equal((await k.get('/api/barang')).status, 401);
  });
});

test('GET /api/barang: hak baca, filter, kritis, pagination', async () => {
  await dengan(async ({ masuk }) => {
    const admin = await masuk('admin');
    const semua = await admin.get('/api/barang');
    assert.equal(semua.status, 200);
    assert.deepEqual(ids(semua), [1, 2, 3, 4]);
    assert.deepEqual(semua.body.meta, { page: 1, limit: 20, total: 4 });
    assert.deepEqual(semua.body.data[1], { id: 2, cabangId: 1, sku: 'MNY-02', nama: 'Minyak Goreng 2L', stok: 3, stokMinimum: 5, kritis: true });
    assert.equal(semua.body.data[0].kritis, false);
    assert.deepEqual(ids(await admin.get('/api/barang?stokKritis=true')), [2, 3]);
    assert.deepEqual(ids(await admin.get('/api/barang?cabangId=2')), [3, 4]);
    assert.deepEqual(ids(await admin.get('/api/barang?q=gula')), [1, 3]);
    assert.deepEqual(ids(await admin.get('/api/barang?q=brs')), [4], 'q juga mencari di sku');
    const hal = await admin.get('/api/barang?limit=3&page=2');
    assert.deepEqual(ids(hal), [4]);
    assert.deepEqual(hal.body.meta, { page: 2, limit: 3, total: 4 });
    for (const q of ['limit=101', 'limit=0', 'page=0', 'page=x']) assert.equal((await admin.get(`/api/barang?${q}`)).status, 400, `?${q}`);
    assert.deepEqual(ids(await (await masuk('analis')).get('/api/barang')), [1, 2, 3, 4]);
    const kacab1 = await masuk('kacab1');
    assert.deepEqual(ids(await kacab1.get('/api/barang')), [1, 2]);
    assert.deepEqual(ids(await kacab1.get('/api/barang?cabangId=2')), [], 'kepala cabang 1 tetap nggak boleh lihat cabang 2');
    assert.deepEqual(ids(await kacab1.get('/api/barang?q=gula')), [1]);
  });
});

test('GET /api/barang/:id: IDOR → 404', async () => {
  await dengan(async ({ masuk }) => {
    const kacab1 = await masuk('kacab1');
    assert.equal((await kacab1.get('/api/barang/1')).body.sku, 'GLA-01');
    assert.equal(kode(await kacab1.get('/api/barang/3')), 'TIDAK_DITEMUKAN');
    assert.equal((await kacab1.get('/api/barang/999')).status, 404);
    assert.equal((await (await masuk('analis')).get('/api/barang/3')).status, 200);
  });
});

test('POST /api/barang: validasi, hak akses, SKU unik per cabang', async () => {
  await dengan(async ({ masuk }) => {
    const kacab1 = await masuk('kacab1');
    const r = await kacab1.post('/api/barang', { cabangId: 1, sku: ' tlr-10 ', nama: ' Telur 10 butir ', stokMinimum: 4 });
    assert.equal(r.status, 201);
    assert.deepEqual(r.body, { id: 5, cabangId: 1, sku: 'tlr-10', nama: 'Telur 10 butir', stok: 0, stokMinimum: 4, kritis: true });
    assert.equal(kode(await kacab1.post('/api/barang', { cabangId: 2, sku: 'X-1', nama: 'X', stokMinimum: 1 })), 'DILARANG');
    assert.equal(kode(await (await masuk('analis')).post('/api/barang', { cabangId: 1, sku: 'X-1', nama: 'X', stokMinimum: 1 })), 'DILARANG');
    const dup = await kacab1.post('/api/barang', { cabangId: 1, sku: 'gla-01', nama: 'Gula lagi', stokMinimum: 1 });
    assert.equal(dup.status, 409);
    assert.equal(kode(dup), 'KONFLIK');
    const admin = await masuk('admin');
    assert.equal((await admin.post('/api/barang', { cabangId: 2, sku: 'MNY-02', nama: 'Minyak', stokMinimum: 1 })).status, 201, 'SKU sama di cabang LAIN boleh');
    for (const body of [{ cabangId: 1, sku: '', nama: 'X', stokMinimum: 1 }, { cabangId: 1, sku: 'A', nama: '  ', stokMinimum: 1 }, { cabangId: 1, sku: 'A', nama: 'B', stokMinimum: -1 }, { cabangId: 1, sku: 'A', nama: 'B', stokMinimum: 1.5 }, { cabangId: 1, sku: 'A', nama: 'B' }]) {
      const s = await admin.post('/api/barang', body);
      assert.equal(s.status, 400, JSON.stringify(body));
      assert.equal(kode(s), 'VALIDASI_GAGAL');
    }
    const rusak = await admin.minta('POST', '/api/barang', { mentah: '{"sku":', headers: { 'content-type': 'application/json' } });
    assert.equal(kode(rusak), 'JSON_RUSAK');
  });
});

test('PATCH dan DELETE /api/barang/:id', async () => {
  await dengan(async ({ masuk }) => {
    const kacab1 = await masuk('kacab1');
    const r = await kacab1.patch('/api/barang/1', { nama: 'Gula Pasir 1kg', stokMinimum: 12 });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { id: 1, cabangId: 1, sku: 'GLA-01', nama: 'Gula Pasir 1kg', stok: 10, stokMinimum: 12, kritis: true });
    for (const body of [{ stok: 999 }, { cabangId: 2 }, { sku: 'BARU' }, { stokMinimum: -2 }]) {
      assert.equal((await kacab1.patch('/api/barang/1', body)).status, 400, `PATCH ${JSON.stringify(body)} harus 400`);
    }
    assert.equal((await kacab1.patch('/api/barang/3', { nama: 'X' })).status, 404);
    assert.equal(kode(await (await masuk('analis')).patch('/api/barang/3', { nama: 'X' })), 'DILARANG');
    assert.equal((await kacab1.delete('/api/barang/1')).status, 403);
    assert.equal((await kacab1.delete('/api/barang/3')).status, 404);
    const admin = await masuk('admin');
    assert.equal((await admin.delete('/api/barang/4')).status, 204);
    assert.equal((await admin.get('/api/barang/4')).status, 404);
  });
});

test('Mutasi: masuk, keluar, stok nggak boleh negatif, hak akses', async () => {
  await dengan(async ({ masuk, waktu }) => {
    const kacab1 = await masuk('kacab1');
    const m1 = await kacab1.post('/api/barang/2/mutasi', { jenis: 'MASUK', jumlah: 20, catatan: 'kiriman pusat' });
    assert.equal(m1.status, 201);
    assert.equal(m1.body.stok, 23);
    assert.deepEqual(m1.body.mutasi, { id: m1.body.mutasi.id, barangId: 2, jenis: 'MASUK', jumlah: 20, catatan: 'kiriman pusat', olehId: 3, waktu: '2026-11-05T02:00:00.000Z' });
    waktu.t += 60000;
    const m2 = await kacab1.post('/api/barang/2/mutasi', { jenis: 'KELUAR', jumlah: 23 });
    assert.equal(m2.status, 201);
    assert.equal(m2.body.stok, 0);
    assert.equal(m2.body.mutasi.catatan, null);
    const lebih = await kacab1.post('/api/barang/2/mutasi', { jenis: 'KELUAR', jumlah: 1 });
    assert.equal(lebih.status, 409);
    assert.equal(kode(lebih), 'STOK_TIDAK_CUKUP');
    assert.equal((await kacab1.get('/api/barang/2')).body.stok, 0, 'stok nggak boleh berubah saat mutasi ditolak');
    for (const body of [{ jenis: 'KELUAR', jumlah: 0 }, { jenis: 'MASUK', jumlah: -5 }, { jenis: 'MASUK', jumlah: 1.5 }, { jenis: 'HILANG', jumlah: 1 }, { jumlah: 1 }]) {
      assert.equal((await kacab1.post('/api/barang/2/mutasi', body)).status, 400, JSON.stringify(body));
    }
    assert.equal((await kacab1.post('/api/barang/4/mutasi', { jenis: 'KELUAR', jumlah: 1 })).status, 404, 'mutasi barang cabang lain → 404');
    assert.equal(kode(await (await masuk('analis')).post('/api/barang/4/mutasi', { jenis: 'MASUK', jumlah: 1 })), 'DILARANG');
    const daftar = await kacab1.get('/api/barang/2/mutasi');
    assert.equal(daftar.status, 200);
    assert.deepEqual(daftar.body.map((m) => [m.jenis, m.jumlah, m.waktu]), [['MASUK', 20, '2026-11-05T02:00:00.000Z'], ['KELUAR', 23, '2026-11-05T02:01:00.000Z']]);
    assert.equal((await kacab1.get('/api/barang/4/mutasi')).status, 404);
    assert.equal((await (await masuk('analis')).get('/api/barang/2/mutasi')).body.length, 2);
    assert.equal((await (await masuk('admin')).get('/api/barang?stokKritis=true')).body.data.some((b) => b.id === 2), true, 'stok 0 ≤ minimum 5 → kritis');
  });
});
