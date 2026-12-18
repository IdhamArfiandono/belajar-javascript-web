// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_7.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, denganServer, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);

const ADMIN = { id: 1, peran: 'ADMIN_PUSAT', cabangId: null };
const ANALIS = { id: 2, peran: 'ANALIS_PUSAT', cabangId: null };
const KACAB4 = { id: 3, peran: 'KEPALA_CABANG', cabangId: 4 };
const KACAB5 = { id: 4, peran: 'KEPALA_CABANG', cabangId: 5 };
const RUSAK = { id: 5, peran: 'KEPALA_CABANG', cabangId: null };
const TOKEN = { 'token-admin': 1, 'token-analis': 2, 'token-kacab4': 3, 'token-kacab5': 4, 'token-rusak': 5 };
const LAPORAN = [
  { id: 10, cabangId: 4, tanggal: '2026-11-04', omzet: 1500000 },
  { id: 11, cabangId: 5, tanggal: '2026-11-04', omzet: 1800000 },
  { id: 12, cabangId: 4, tanggal: '2026-11-05', omzet: 1450000 },
  { id: 13, cabangId: 6, tanggal: '2026-11-05', omzet: 900000 },
];

async function app() {
  const { buatApp } = await muat('app.ts');
  return buatApp({ pengguna: [ADMIN, ANALIS, KACAB4, KACAB5, RUSAK], token: TOKEN, laporanAwal: LAPORAN.map((l) => ({ ...l })) });
}
const kode = (r) => r.body?.error?.kode;

test('Tanpa any', () => {
  cekAturanTs('kebijakan.ts', baca('kebijakan.ts'));
  cekAturanTs('app.ts', baca('app.ts'));
});

test('Soal 1: tabel kebijakan lengkap', async () => {
  const { boleh } = await muat('kebijakan.ts');
  const milik4 = { cabangId: 4 };
  const milik5 = { cabangId: 5 };
  const harap = [
    [ADMIN, ['baca', 'buat', 'ubah', 'hapus'], milik5, true],
    [ANALIS, ['baca'], milik5, true],
    [ANALIS, ['buat', 'ubah', 'hapus'], milik5, false],
    [KACAB4, ['baca', 'buat', 'ubah'], milik4, true],
    [KACAB4, ['hapus'], milik4, false],
    [KACAB4, ['baca', 'buat', 'ubah', 'hapus'], milik5, false],
    [RUSAK, ['baca', 'buat', 'ubah', 'hapus'], milik4, false],
  ];
  for (const [aktor, aksiList, laporan, hasil] of harap) {
    for (const aksi of aksiList) {
      assert.equal(boleh(aktor, aksi, laporan), hasil, `${aktor.peran}(cabang ${aktor.cabangId}) ${aksi} laporan cabang ${laporan.cabangId} → ${hasil}`);
    }
  }
});

test('401 tanpa token atau token palsu', async () => {
  await denganServer(await app(), async (k) => {
    for (const [m, p] of [['GET', '/api/laporan'], ['GET', '/api/laporan/10'], ['POST', '/api/laporan'], ['GET', '/api/audit-log']]) {
      assert.equal(kode(await k.minta(m, p)), 'BELUM_LOGIN', `${m} ${p} tanpa token`);
    }
    const palsu = await k.get('/api/laporan', { token: 'token-palsu' });
    assert.equal(palsu.status, 401);
  });
});

test('GET daftar difilter sesuai hak baca', async () => {
  await denganServer(await app(), async (k) => {
    const ids = async (token, q = '') => (await k.get(`/api/laporan${q}`, { token })).body.map((l) => l.id);
    assert.deepEqual(await ids('token-admin'), [10, 11, 12, 13]);
    assert.deepEqual(await ids('token-analis'), [10, 11, 12, 13]);
    assert.deepEqual(await ids('token-analis', '?cabangId=4'), [10, 12]);
    assert.deepEqual(await ids('token-kacab4'), [10, 12]);
    assert.deepEqual(await ids('token-kacab4', '?cabangId=5'), [], 'kepala cabang 4 minta ?cabangId=5 → tetap nggak boleh lihat cabang 5');
    assert.deepEqual(await ids('token-kacab5'), [11]);
    assert.deepEqual(await ids('token-rusak'), []);
  });
});

test('IDOR: GET satu laporan cabang lain → 404', async () => {
  await denganServer(await app(), async (k) => {
    assert.equal((await k.get('/api/laporan/10', { token: 'token-kacab4' })).body.id, 10);
    const lain = await k.get('/api/laporan/11', { token: 'token-kacab4' });
    assert.equal(lain.status, 404, 'Kepala cabang 4 membuka laporan cabang 5 harus 404 (jangan bocorkan bahwa datanya ada)');
    assert.equal(kode(lain), 'TIDAK_DITEMUKAN');
    assert.equal((await k.get('/api/laporan/999', { token: 'token-kacab4' })).status, 404);
    assert.equal((await k.get('/api/laporan/11', { token: 'token-analis' })).status, 200);
  });
});

test('POST: cabang sendiri boleh, cabang lain dan analis 403', async () => {
  await denganServer(await app(), async (k) => {
    const baru = { cabangId: 4, tanggal: '2026-11-06', omzet: 1600000 };
    const r = await k.post('/api/laporan', baru, { token: 'token-kacab4' });
    assert.equal(r.status, 201);
    assert.deepEqual(r.body, { id: 14, ...baru });
    const lain = await k.post('/api/laporan', { ...baru, cabangId: 5 }, { token: 'token-kacab4' });
    assert.equal(lain.status, 403, 'Kepala cabang 4 bikin laporan atas nama cabang 5 harus ditolak');
    assert.equal(kode(lain), 'DILARANG');
    assert.equal((await k.post('/api/laporan', baru, { token: 'token-analis' })).status, 403);
    assert.equal((await k.post('/api/laporan', { ...baru, cabangId: 6 }, { token: 'token-admin' })).status, 201);
    const salah = await k.post('/api/laporan', { cabangId: '4', tanggal: '2026-11-07', omzet: -1 }, { token: 'token-kacab4' });
    assert.equal(salah.status, 400);
    assert.equal(kode(salah), 'VALIDASI_GAGAL');
  });
});

test('PATCH: kepemilikan, 403 untuk analis, dan tolak pindah cabang', async () => {
  await denganServer(await app(), async (k) => {
    const r = await k.patch('/api/laporan/12', { omzet: 1490000 }, { token: 'token-kacab4' });
    assert.equal(r.status, 200);
    assert.deepEqual(r.body, { id: 12, cabangId: 4, tanggal: '2026-11-05', omzet: 1490000 });
    assert.equal((await k.patch('/api/laporan/11', { omzet: 1 }, { token: 'token-kacab4' })).status, 404, 'ubah laporan cabang lain → 404');
    const analis = await k.patch('/api/laporan/11', { omzet: 1 }, { token: 'token-analis' });
    assert.equal(analis.status, 403, 'analis boleh baca tapi nggak boleh ubah → 403');
    assert.equal(kode(analis), 'DILARANG');
    const pindah = await k.patch('/api/laporan/12', { omzet: 1, cabangId: 5 }, { token: 'token-kacab4' });
    assert.equal(pindah.status, 400, 'body PATCH yang memuat cabangId harus ditolak (mass assignment)');
    assert.equal(kode(pindah), 'VALIDASI_GAGAL');
    assert.equal((await k.get('/api/laporan/12', { token: 'token-admin' })).body.cabangId, 4);
    assert.equal((await k.patch('/api/laporan/12', { omzet: -5 }, { token: 'token-kacab4' })).status, 400);
  });
});

test('DELETE: hanya admin', async () => {
  await denganServer(await app(), async (k) => {
    assert.equal((await k.delete('/api/laporan/10', { token: 'token-kacab4' })).status, 403, 'kepala cabang nggak boleh hapus, walau laporannya sendiri');
    assert.equal((await k.delete('/api/laporan/11', { token: 'token-kacab4' })).status, 404, 'laporan cabang lain → 404');
    assert.equal((await k.delete('/api/laporan/10', { token: 'token-analis' })).status, 403);
    const r = await k.delete('/api/laporan/10', { token: 'token-admin' });
    assert.equal(r.status, 204);
    assert.equal((await k.get('/api/laporan/10', { token: 'token-admin' })).status, 404);
  });
});

test('Audit log: tercatat dan hanya untuk admin', async () => {
  await denganServer(await app(), async (k) => {
    await k.post('/api/laporan', { cabangId: 4, tanggal: '2026-11-06', omzet: 1000 }, { token: 'token-kacab4' });
    await k.patch('/api/laporan/12', { omzet: 2000 }, { token: 'token-kacab4' });
    await k.delete('/api/laporan/13', { token: 'token-admin' });
    await k.patch('/api/laporan/11', { omzet: 1 }, { token: 'token-analis' });
    for (const token of ['token-analis', 'token-kacab4']) {
      const r = await k.get('/api/audit-log', { token });
      assert.equal(r.status, 403, `${token} nggak boleh baca audit log`);
    }
    const log = (await k.get('/api/audit-log', { token: 'token-admin' })).body;
    assert.equal(log.length, 3, 'hanya perubahan yang BERHASIL yang dicatat');
    const tanpaWaktu = log.map(({ waktu, ...sisa }) => sisa);
    assert.deepEqual(tanpaWaktu, [
      { aktorId: 3, aksi: 'BUAT', entitas: 'laporan', entitasId: 14, sebelum: null, sesudah: { id: 14, cabangId: 4, tanggal: '2026-11-06', omzet: 1000 } },
      { aktorId: 3, aksi: 'UBAH', entitas: 'laporan', entitasId: 12, sebelum: { id: 12, cabangId: 4, tanggal: '2026-11-05', omzet: 1450000 }, sesudah: { id: 12, cabangId: 4, tanggal: '2026-11-05', omzet: 2000 } },
      { aktorId: 1, aksi: 'HAPUS', entitas: 'laporan', entitasId: 13, sebelum: { id: 13, cabangId: 6, tanggal: '2026-11-05', omzet: 900000 }, sesudah: null },
    ]);
    for (const e of log) assert.ok(!Number.isNaN(Date.parse(e.waktu)), 'waktu harus ISO string');
  });
});
