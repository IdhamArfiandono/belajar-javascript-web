// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_5.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, denganServer, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);

const LAPORAN = { cabangId: 3, tanggal: '2026-11-05', omzet: 2500000, transaksi: 90, stafHadir: 6 };

function loggerPalsu() {
  const info = [];
  const error = [];
  return { logger: { info: (d) => info.push(d), error: (d) => error.push(d) }, info, error };
}

async function app(logger = loggerPalsu().logger) {
  const { buatApp } = await muat('app.ts');
  return buatApp({ logger });
}

const fieldGagal = (skema, data) => {
  const r = skema.safeParse(data);
  assert.equal(r.success, false, `Data ini harusnya ditolak: ${JSON.stringify(data)}`);
  return [...new Set(r.error.issues.map((i) => i.path.join('.')))];
};

test('Tanpa any', () => {
  cekAturanTs('skema.ts', baca('skema.ts'));
  cekAturanTs('app.ts', baca('app.ts'));
});

test('Soal 1: skemaLaporan menerima data benar dan membuang field asing', async () => {
  const { skemaLaporan } = await muat('skema.ts');
  const r = skemaLaporan.safeParse({ ...LAPORAN, catatan: '  stok gula menipis  ', id: 999, dibuatOleh: 1 });
  assert.ok(r.success, `Data benar ditolak: ${JSON.stringify(r.error?.issues)}`);
  assert.deepEqual(r.data, { ...LAPORAN, catatan: 'stok gula menipis' }, 'catatan di-trim, field asing (id, dibuatOleh) dibuang');
  assert.ok(skemaLaporan.safeParse(LAPORAN).success, 'catatan opsional');
  assert.ok(skemaLaporan.safeParse({ ...LAPORAN, omzet: 0, transaksi: 0, stafHadir: 0 }).success, 'nol itu sah');
  assert.ok(skemaLaporan.safeParse({ ...LAPORAN, stafHadir: 100, tanggal: '2028-02-29' }).success, '29 Feb tahun kabisat sah');
});

test('Soal 1: skemaLaporan menolak data salah di field yang tepat', async () => {
  const { skemaLaporan } = await muat('skema.ts');
  const kasus = [
    [{ ...LAPORAN, cabangId: 0 }, 'cabangId'],
    [{ ...LAPORAN, cabangId: 1.5 }, 'cabangId'],
    [{ ...LAPORAN, cabangId: '3' }, 'cabangId'],
    [{ ...LAPORAN, tanggal: '05-11-2026' }, 'tanggal'],
    [{ ...LAPORAN, tanggal: '2026-02-30' }, 'tanggal'],
    [{ ...LAPORAN, tanggal: '2026-13-01' }, 'tanggal'],
    [{ ...LAPORAN, omzet: -1 }, 'omzet'],
    [{ ...LAPORAN, omzet: 10.5 }, 'omzet'],
    [{ ...LAPORAN, transaksi: -2 }, 'transaksi'],
    [{ ...LAPORAN, stafHadir: 101 }, 'stafHadir'],
    [{ ...LAPORAN, catatan: 'x'.repeat(501) }, 'catatan'],
  ];
  for (const [data, field] of kasus) {
    assert.deepEqual(fieldGagal(skemaLaporan, data), [field], `${JSON.stringify(data).slice(0, 80)} harus gagal di field ${field}`);
  }
  const { tanggal, omzet, ...sisa } = LAPORAN;
  assert.deepEqual(fieldGagal(skemaLaporan, sisa).sort(), ['omzet', 'tanggal'], 'field wajib yang hilang harus dilaporkan semuanya');
});

test('Soal 1: skemaQueryLaporan memakai coerce dan default', async () => {
  const { skemaQueryLaporan } = await muat('skema.ts');
  assert.deepEqual(skemaQueryLaporan.parse({}), { page: 1, limit: 10 });
  assert.deepEqual(skemaQueryLaporan.parse({ page: '2', limit: '50', cabangId: '7' }), { page: 2, limit: 50, cabangId: 7 });
  for (const q of [{ page: '0' }, { page: 'abc' }, { limit: '51' }, { limit: '1.5' }, { cabangId: '-1' }]) {
    assert.equal(skemaQueryLaporan.safeParse(q).success, false, `${JSON.stringify(q)} harus ditolak`);
  }
});

test('Soal 2: POST /api/laporan sukses, validasi gagal, dan konflik', async () => {
  await denganServer(await app(), async (k) => {
    const r = await k.post('/api/laporan', { ...LAPORAN, id: 999, catatan: ' ok ' });
    assert.equal(r.status, 201);
    assert.deepEqual(r.body, { ...LAPORAN, catatan: 'ok', id: 1 }, 'Simpan data hasil parse (bukan req.body mentah), id dari server');
    const r2 = await k.post('/api/laporan', { ...LAPORAN, tanggal: '2026-11-06' });
    assert.equal(r2.body.id, 2);

    const salah = await k.post('/api/laporan', { ...LAPORAN, omzet: -5, stafHadir: 500 });
    assert.equal(salah.status, 400);
    assert.equal(salah.body?.error?.kode, 'VALIDASI_GAGAL');
    assert.equal(salah.body.error.pesan, 'Data tidak valid');
    assert.ok(Array.isArray(salah.body.error.detail), 'detail harus array');
    assert.deepEqual([...new Set(salah.body.error.detail.map((d) => d.field))].sort(), ['omzet', 'stafHadir']);
    for (const d of salah.body.error.detail) assert.ok(typeof d.pesan === 'string' && d.pesan.length > 0, 'tiap detail punya pesan');

    const dobel = await k.post('/api/laporan', LAPORAN);
    assert.equal(dobel.status, 409);
    assert.deepEqual(dobel.body, { error: { kode: 'KONFLIK', pesan: 'Laporan untuk cabang dan tanggal ini sudah ada' } });
  });
});

test('Soal 2: GET /api/laporan dengan query tervalidasi', async () => {
  await denganServer(await app(), async (k) => {
    for (let i = 1; i <= 12; i++) {
      await k.post('/api/laporan', { ...LAPORAN, cabangId: i % 2 === 0 ? 2 : 3, tanggal: `2026-11-${String(i).padStart(2, '0')}` });
    }
    const semua = await k.get('/api/laporan');
    assert.equal(semua.status, 200);
    assert.equal(semua.body.data.length, 10);
    assert.deepEqual(semua.body.meta, { page: 1, limit: 10, total: 12 });
    const c2 = await k.get('/api/laporan?cabangId=2&limit=4&page=2');
    assert.deepEqual(c2.body.meta, { page: 2, limit: 4, total: 6 });
    assert.deepEqual(c2.body.data.map((l) => l.tanggal), ['2026-11-10', '2026-11-12']);
    const salah = await k.get('/api/laporan?limit=500');
    assert.equal(salah.status, 400);
    assert.equal(salah.body?.error?.kode, 'VALIDASI_GAGAL');
    assert.deepEqual([...new Set(salah.body.error.detail.map((d) => d.field))], ['limit']);
  });
});

test('Soal 2: error 500, JSON rusak, 404, dan logging', async () => {
  const { logger, info, error } = loggerPalsu();
  await denganServer(await app(logger), async (k) => {
    const r = await k.get('/api/rusak', { headers: { 'x-request-id': 'req-uji-1' } });
    assert.equal(r.status, 500);
    assert.deepEqual(r.body, { error: { kode: 'KESALAHAN_SERVER', pesan: 'Terjadi kesalahan di server', requestId: 'req-uji-1' } });
    assert.ok(!r.teks.includes('rahasia'), 'Detail error bocor ke klien');
    assert.equal(error.length, 1, 'logger.error harus dipanggil sekali untuk error 500');
    assert.equal(error[0].id, 'req-uji-1');
    assert.equal(error[0].pesan, 'koneksi db putus: password=rahasia');

    const rusak = await k.minta('POST', '/api/laporan', { mentah: '{"cabangId": 3,', headers: { 'content-type': 'application/json' } });
    assert.equal(rusak.status, 400);
    assert.deepEqual(rusak.body, { error: { kode: 'JSON_RUSAK', pesan: 'Body bukan JSON valid' } });

    const hilang = await k.get('/api/entah');
    assert.equal(hilang.status, 404);
    assert.deepEqual(hilang.body, { error: { kode: 'TIDAK_DITEMUKAN', pesan: 'Rute tidak ditemukan' } });

    await k.post('/api/laporan', LAPORAN, { headers: { 'x-request-id': 'req-uji-2' } });
  });
  await new Promise((r) => setTimeout(r, 20));
  assert.ok(info.length >= 4, `logger.info harus dipanggil sekali per request (baru ${info.length} kali)`);
  const terakhir = info.find((d) => d.id === 'req-uji-2');
  assert.ok(terakhir, 'log request harus memuat id (request id)');
  assert.equal(terakhir.metode, 'POST');
  assert.equal(terakhir.path, '/api/laporan');
  assert.equal(terakhir.status, 201, 'status di log harus status akhir response (catat saat res "finish")');
  assert.equal(typeof terakhir.durasiMs, 'number');
  assert.equal(info.find((d) => d.id === 'req-uji-1')?.status, 500);
});
