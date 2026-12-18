// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_1.js
// Belum pernah? Di folder level-4-backend jalankan dulu:  npm install
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, denganServer, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { baca, muat, lokasi } = siapkan(import.meta.url);

async function app() {
  const { buatApp } = await muat('app.ts');
  assert.equal(typeof buatApp, 'function', 'app.ts harus export function buatApp');
  return buatApp();
}

test('Soal 1: tanpa any', () => cekAturanTs('app.ts', baca('app.ts')));

test('Soal 1: buatApp menghasilkan app baru tiap dipanggil', async () => {
  const { buatApp } = await muat('app.ts');
  assert.notEqual(buatApp(), buatApp(), 'buatApp harus membuat express() baru di dalam fungsinya');
});

test('Soal 1: GET /api/kesehatan dan header X-Request-Id', async () => {
  await denganServer(await app(), async (k) => {
    const r = await k.get('/api/kesehatan');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { status: 'ok' });
    const id = r.headers.get('x-request-id');
    assert.match(id ?? '', /^[0-9a-f-]{36}$/i, 'Header X-Request-Id harus berisi UUID (crypto.randomUUID())');
    const r2 = await k.get('/api/kesehatan');
    assert.notEqual(r2.headers.get('x-request-id'), id, 'Tiap request harus dapat id baru');
    const r3 = await k.get('/api/kesehatan', { headers: { 'x-request-id': 'dari-klien-123' } });
    assert.equal(r3.headers.get('x-request-id'), 'dari-klien-123', 'Kalau request membawa X-Request-Id, pakai nilai itu');
    const r404 = await k.get('/api/nggak-ada');
    assert.ok(r404.headers.get('x-request-id'), 'Header X-Request-Id juga harus ada di response 404 (taruh middleware paling atas)');
  });
});

test('Soal 1: GET /api/halo memakai query string', async () => {
  await denganServer(await app(), async (k) => {
    assert.deepEqual((await k.get('/api/halo?nama=Budi')).body, { pesan: 'Halo, Budi!' });
    assert.deepEqual((await k.get('/api/halo?nama=%20%20Sari%20')).body, { pesan: 'Halo, Sari!' }, 'spasi di awal/akhir dibuang');
    assert.deepEqual((await k.get('/api/halo')).body, { pesan: 'Halo, tamu!' });
    assert.deepEqual((await k.get('/api/halo?nama=')).body, { pesan: 'Halo, tamu!' });
    assert.deepEqual((await k.get('/api/halo?nama=%20%20')).body, { pesan: 'Halo, tamu!' }, 'nama berisi spasi saja dianggap kosong');
  });
});

test('Soal 1: GET /api/cabang dan /api/cabang/:kode', async () => {
  await denganServer(await app(), async (k) => {
    const semua = await k.get('/api/cabang');
    assert.equal(semua.status, 200);
    assert.equal(semua.body.length, 3);
    const satu = await k.get('/api/cabang/BDG-01');
    assert.equal(satu.status, 200);
    assert.deepEqual(satu.body, { kode: 'BDG-01', nama: 'Cabang Dago', kota: 'Bandung' });
    assert.equal((await k.get('/api/cabang/jkt-01')).body?.nama, 'Cabang Pusat', 'kode tidak peka huruf besar/kecil');
    const tidak = await k.get('/api/cabang/MDN-01');
    assert.equal(tidak.status, 404);
    assert.deepEqual(tidak.body, { error: 'Cabang tidak ditemukan' });
  });
});

test('Soal 1: POST /api/gema dan body JSON rusak', async () => {
  await denganServer(await app(), async (k) => {
    const r = await k.post('/api/gema', { nama: 'Cabang Baru', kota: 'Medan' });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { diterima: { nama: 'Cabang Baru', kota: 'Medan' } });
    const rusak = await k.minta('POST', '/api/gema', { mentah: '{nama: tanpa kutip', headers: { 'content-type': 'application/json' } });
    assert.equal(rusak.status, 400, 'Body JSON rusak harus 400, bukan 500');
    assert.deepEqual(rusak.body, { error: 'Body bukan JSON valid' });
  });
});

test('Soal 1: 404 untuk rute yang tidak ada', async () => {
  await denganServer(await app(), async (k) => {
    for (const [m, p] of [['GET', '/api/nggak-ada'], ['DELETE', '/api/kesehatan'], ['GET', '/']]) {
      const r = await k.minta(m, p);
      assert.equal(r.status, 404, `${m} ${p}`);
      assert.deepEqual(r.body, { error: 'Rute tidak ditemukan' }, `${m} ${p} harus JSON, bukan halaman HTML bawaan Express`);
    }
  });
});

test('Soal 1: error 500 tidak membocorkan pesan asli (sync dan async)', async () => {
  const asli = console.error;
  console.error = () => {};
  try {
    await denganServer(await app(), async (k) => {
      for (const p of ['/api/rusak', '/api/rusak-async']) {
        const r = await k.get(p);
        assert.equal(r.status, 500, p);
        assert.deepEqual(r.body, { error: 'Terjadi kesalahan di server' }, p);
        assert.ok(!r.teks.includes('rahasia'), `${p}: pesan error asli bocor ke klien`);
      }
    });
  } finally {
    console.error = asli;
  }
});

test('Soal 2: bacaConfig', async () => {
  const { bacaConfig } = await muat('config.ts');
  cekAturanTs('config.ts', baca('config.ts'));
  assert.deepEqual(bacaConfig({}), { port: 3000, nodeEnv: 'development', databaseUrl: null });
  assert.deepEqual(
    bacaConfig({ PORT: '8080', NODE_ENV: 'production', DATABASE_URL: 'postgresql://u:p@db:5432/app' }),
    { port: 8080, nodeEnv: 'production', databaseUrl: 'postgresql://u:p@db:5432/app' },
  );
  assert.equal(bacaConfig({ NODE_ENV: 'test' }).nodeEnv, 'test');
  assert.equal(bacaConfig({ PORT: '1' }).port, 1);
  assert.equal(bacaConfig({ PORT: '65535' }).port, 65535);
  for (const port of ['abc', '0', '65536', '30.5', '-1', '']) {
    assert.throws(() => bacaConfig({ PORT: port }), { message: 'PORT tidak valid' }, `PORT=${JSON.stringify(port)}`);
  }
  assert.throws(() => bacaConfig({ NODE_ENV: 'prod' }), { message: 'NODE_ENV tidak valid' });
  assert.throws(() => bacaConfig({ NODE_ENV: 'production' }), { message: 'DATABASE_URL wajib di production' });
});

test('Soal 3: server.ts dan .env.example', () => {
  const server = tanpaKomentar(baca('server.ts'));
  assert.match(server, /from\s+['"]\.\/app\.ts['"]/, "server.ts harus import buatApp dari './app.ts' (pakai akhiran .ts)");
  assert.match(server, /bacaConfig\s*\(\s*process\.env\s*\)/, 'server.ts harus memanggil bacaConfig(process.env)');
  assert.match(server, /\.listen\s*\(/, 'server.ts harus memanggil .listen(...)');
  const contoh = baca('.env.example');
  for (const nama of ['PORT', 'NODE_ENV', 'DATABASE_URL']) {
    assert.match(contoh, new RegExp(`^${nama}=`, 'm'), `.env.example belum punya ${nama}=`);
  }
  lokasi('app.ts');
});
