// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_2.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, denganServer, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const KOTA = ['Jakarta', 'Bandung', 'Surabaya', 'Medan'];
const HURUF = 'ABCDEFGHIJKLMNOPQRSTUVW';

function dataAwal() {
  return [...HURUF].map((h, i) => ({
    id: i + 1,
    kode: `K${String(i + 1).padStart(2, '0')}`,
    nama: `Cabang ${h}`,
    kota: KOTA[i % 4],
    aktif: (i + 1) % 5 !== 0,
  }));
}

async function app(data = dataAwal()) {
  const { buatApp } = await muat('app.ts');
  return buatApp(data);
}

test('Soal 1: tanpa any', () => cekAturanTs('app.ts', baca('app.ts')));

test('GET daftar: default page 1, limit 10, urut id', async () => {
  await denganServer(await app(), async (k) => {
    const r = await k.get('/api/cabang');
    assert.equal(r.status, 200);
    assert.deepEqual(r.body.data.map((c) => c.id), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    assert.deepEqual(r.body.meta, { page: 1, limit: 10, total: 23, totalHalaman: 3 });
    const h3 = await k.get('/api/cabang?page=3');
    assert.deepEqual(h3.body.data.map((c) => c.id), [21, 22, 23]);
    const h4 = await k.get('/api/cabang?page=4');
    assert.equal(h4.status, 200);
    assert.deepEqual(h4.body.data, [], 'halaman di luar jangkauan → data kosong, bukan error');
    assert.equal((await k.get('/api/cabang?limit=50')).body.data.length, 23);
  });
});

test('GET daftar: filter, sort, dan total dihitung setelah filter', async () => {
  await denganServer(await app(), async (k) => {
    const jkt = await k.get('/api/cabang?kota=jakarta');
    assert.deepEqual(jkt.body.data.map((c) => c.id), [1, 5, 9, 13, 17, 21], 'filter kota nggak peka huruf besar/kecil');
    assert.equal(jkt.body.meta.total, 6);
    const nonaktif = await k.get('/api/cabang?aktif=false');
    assert.deepEqual(nonaktif.body.data.map((c) => c.id), [5, 10, 15, 20]);
    const turun = await k.get('/api/cabang?sort=-nama&limit=3');
    assert.deepEqual(turun.body.data.map((c) => c.nama), ['Cabang W', 'Cabang V', 'Cabang U']);
    assert.deepEqual(turun.body.meta, { page: 1, limit: 3, total: 23, totalHalaman: 8 });
    const gabung = await k.get('/api/cabang?kota=Bandung&aktif=true&sort=-kode&page=2&limit=2');
    assert.deepEqual(gabung.body.data.map((c) => c.kode), ['K14', 'K06']);
    assert.deepEqual(gabung.body.meta, { page: 2, limit: 2, total: 5, totalHalaman: 3 });
    const kosong = await k.get('/api/cabang?kota=Makassar');
    assert.deepEqual(kosong.body.meta, { page: 1, limit: 10, total: 0, totalHalaman: 0 });
  });
});

test('GET daftar: query salah → 400', async () => {
  await denganServer(await app(), async (k) => {
    for (const q of ['page=0', 'page=abc', 'page=1.5', 'page=-1', 'limit=0', 'limit=51', 'limit=x', 'aktif=ya', 'sort=password', 'sort=-', 'sort=--nama']) {
      const r = await k.get(`/api/cabang?${q}`);
      assert.equal(r.status, 400, `?${q} harus 400`);
      assert.deepEqual(r.body, { error: 'Query tidak valid' }, `?${q}`);
    }
  });
});

test('GET satu: 200, 400, 404', async () => {
  await denganServer(await app(), async (k) => {
    assert.deepEqual((await k.get('/api/cabang/2')).body, { id: 2, kode: 'K02', nama: 'Cabang B', kota: 'Bandung', aktif: true });
    for (const id of ['abc', '0', '-3', '1.5']) {
      const r = await k.get(`/api/cabang/${id}`);
      assert.equal(r.status, 400, `/api/cabang/${id}`);
      assert.deepEqual(r.body, { error: 'id tidak valid' });
    }
    const r = await k.get('/api/cabang/999');
    assert.equal(r.status, 404);
    assert.deepEqual(r.body, { error: 'Cabang tidak ditemukan' });
  });
});

test('POST: 201 + Location, validasi 400, duplikat 409', async () => {
  await denganServer(await app(), async (k) => {
    const r = await k.post('/api/cabang', { kode: ' mdn-02 ', nama: ' Cabang Medan Baru ', kota: 'Medan' });
    assert.equal(r.status, 201);
    assert.deepEqual(r.body, { id: 24, kode: 'MDN-02', nama: 'Cabang Medan Baru', kota: 'Medan', aktif: true });
    assert.equal(r.headers.get('location'), '/api/cabang/24');
    assert.equal((await k.get('/api/cabang/24')).body.kode, 'MDN-02');
    assert.equal((await k.post('/api/cabang', { kode: 'X1', nama: 'X', kota: 'Y', aktif: false })).body.aktif, false);
    for (const body of [{}, { kode: 'A', nama: 'B' }, { kode: 'A', nama: '   ', kota: 'C' }, { kode: 'A', nama: 'B', kota: 5 }, { kode: 'A', nama: 'B', kota: 'C', aktif: 'ya' }]) {
      const salah = await k.post('/api/cabang', body);
      assert.equal(salah.status, 400, JSON.stringify(body));
      assert.deepEqual(salah.body, { error: 'kode, nama, dan kota wajib diisi' }, JSON.stringify(body));
    }
    const dup = await k.post('/api/cabang', { kode: 'k01', nama: 'Dobel', kota: 'Jakarta' });
    assert.equal(dup.status, 409);
    assert.deepEqual(dup.body, { error: 'Kode cabang sudah dipakai' });
  });
});

test('PATCH: ubah sebagian, tolak kode/id, validasi tipe', async () => {
  const awal = dataAwal();
  await denganServer(await app(awal), async (k) => {
    const r = await k.patch('/api/cabang/3', { nama: 'Cabang Tunjungan' });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { id: 3, kode: 'K03', nama: 'Cabang Tunjungan', kota: 'Surabaya', aktif: true });
    assert.equal((await k.patch('/api/cabang/3', { aktif: false })).body.nama, 'Cabang Tunjungan', 'field yang nggak dikirim tetap');
    for (const body of [{ kode: 'BARU' }, { id: 99 }, { nama: 'X', kode: 'K03' }]) {
      const salah = await k.patch('/api/cabang/3', body);
      assert.equal(salah.status, 400, JSON.stringify(body));
      assert.deepEqual(salah.body, { error: 'kode dan id tidak boleh diubah' });
    }
    for (const body of [{ nama: '' }, { aktif: 'false' }, { kota: 7 }]) {
      const salah = await k.patch('/api/cabang/3', body);
      assert.equal(salah.status, 400, JSON.stringify(body));
      assert.deepEqual(salah.body, { error: 'Data tidak valid' });
    }
    assert.equal((await k.patch('/api/cabang/999', { nama: 'X' })).status, 404);
    assert.equal((await k.patch('/api/cabang/abc', { nama: 'X' })).status, 400);
  });
  assert.equal(awal[2].nama, 'Cabang C', 'Jangan mengubah objek di dataAwal: simpan salinannya di dalam buatApp');
});

test('DELETE: 204 tanpa body, lalu 404', async () => {
  await denganServer(await app(), async (k) => {
    const r = await k.delete('/api/cabang/4');
    assert.equal(r.status, 204);
    assert.equal(r.teks, '', '204 nggak boleh punya body');
    assert.equal((await k.get('/api/cabang/4')).status, 404);
    assert.equal((await k.delete('/api/cabang/4')).status, 404);
    assert.equal((await k.get('/api/cabang')).body.meta.total, 22);
    assert.equal((await k.delete('/api/cabang/abc')).status, 400);
  });
});

test('Tiap buatApp punya data sendiri', async () => {
  const data = dataAwal();
  const a = await app(data);
  const b = await app(data);
  await denganServer(a, (k) => k.delete('/api/cabang/1'));
  await denganServer(b, async (k) => {
    assert.equal((await k.get('/api/cabang/1')).status, 200, 'Hapus di app A nggak boleh ikut menghapus di app B');
  });
  await denganServer(await app(), async (k) => {
    assert.equal((await k.get('/api/cabang/nggak/ada')).status, 404);
    assert.deepEqual((await k.get('/api/nggak-ada')).body, { error: 'Rute tidak ditemukan' });
  });
});

test('Soal 2: openapi.json lengkap', () => {
  let doc;
  try {
    doc = JSON.parse(baca('openapi.json'));
  } catch (e) {
    assert.fail(`openapi.json bukan JSON valid: ${e.message}`);
  }
  assert.match(String(doc.openapi), /^3\.\d+\.\d+$/, 'openapi harus versi 3.x.x');
  assert.ok(doc.info?.title && doc.info?.version, 'info.title dan info.version wajib');
  const harus = {
    '/api/cabang': { get: ['200', '400'], post: ['201', '400', '409'] },
    '/api/cabang/{id}': { get: ['200', '400', '404'], patch: ['200', '400', '404'], delete: ['204', '400', '404'] },
  };
  for (const [jalur, ops] of Object.entries(harus)) {
    assert.ok(doc.paths?.[jalur], `paths["${jalur}"] belum ada`);
    for (const [metode, kode] of Object.entries(ops)) {
      const op = doc.paths[jalur][metode];
      assert.ok(op, `${metode.toUpperCase()} ${jalur} belum didokumentasikan`);
      assert.ok(op.summary, `${metode.toUpperCase()} ${jalur} belum punya summary`);
      for (const k of kode) assert.ok(op.responses?.[k], `${metode.toUpperCase()} ${jalur} belum punya response ${k}`);
    }
  }
  const param = (doc.paths['/api/cabang'].get.parameters ?? []).filter((p) => p.in === 'query').map((p) => p.name);
  for (const nama of ['kota', 'aktif', 'sort', 'page', 'limit']) assert.ok(param.includes(nama), `parameter query ${nama} belum ada di GET /api/cabang`);
  const props = Object.keys(doc.components?.schemas?.Cabang?.properties ?? {});
  for (const p of ['id', 'kode', 'nama', 'kota', 'aktif']) assert.ok(props.includes(p), `components.schemas.Cabang belum punya properti ${p}`);
});
