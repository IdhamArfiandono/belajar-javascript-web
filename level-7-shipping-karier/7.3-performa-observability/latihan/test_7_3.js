// Tes otomatis Level 7. Jalankan dari folder ini:  node test_7_3.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);

test('Aturan: tanpa any', () => {
  for (const f of ['vital.ts', 'latensi.ts', 'ringkas-log.ts']) cekAturanTs(f, baca(f));
});

test('Soal 1: nilaiVital dengan batas tepat', async () => {
  const { nilaiVital } = await muat('vital.ts');
  assert.deepEqual(nilaiVital({ lcpMs: 2500, inpMs: 200, cls: 0.1 }), { lcp: 'baik', inp: 'baik', cls: 'baik', keseluruhan: 'baik' });
  assert.deepEqual(nilaiVital({ lcpMs: 2501, inpMs: 500, cls: 0.25 }), { lcp: 'perlu-perbaikan', inp: 'perlu-perbaikan', cls: 'perlu-perbaikan', keseluruhan: 'perlu-perbaikan' });
  assert.deepEqual(nilaiVital({ lcpMs: 4000, inpMs: 501, cls: 0.05 }), { lcp: 'perlu-perbaikan', inp: 'buruk', cls: 'baik', keseluruhan: 'buruk' });
  assert.deepEqual(nilaiVital({ lcpMs: 4001, inpMs: 80, cls: 0.26 }), { lcp: 'buruk', inp: 'baik', cls: 'buruk', keseluruhan: 'buruk' });
  assert.equal(nilaiVital({ lcpMs: 1200, inpMs: 90, cls: 0.11 }).keseluruhan, 'perlu-perbaikan');
});

test('Soal 2: persentil nearest-rank', async () => {
  const { persentil } = await muat('latensi.ts');
  const data = [15, 20, 35, 40, 50];
  assert.equal(persentil(data, 0), 15);
  assert.equal(persentil(data, 30), 20);
  assert.equal(persentil(data, 40), 20);
  assert.equal(persentil(data, 50), 35);
  assert.equal(persentil(data, 100), 50);
  const acak = [50, 15, 40, 35, 20];
  assert.equal(persentil(acak, 50), 35, 'urutkan dulu');
  assert.deepEqual(acak, [50, 15, 40, 35, 20], 'jangan ubah array asli');
  assert.equal(persentil([10, 9, 100], 50), 10, 'urutkan sebagai angka, bukan teks');
  assert.ok(Number.isNaN(persentil([], 95)));
});

test('Soal 2: ringkasLatensi menunjukkan kenapa rata-rata menipu', async () => {
  const { ringkasLatensi } = await muat('latensi.ts');
  const durasi = [...Array(95).fill(50), ...Array(5).fill(3000)];
  assert.deepEqual(ringkasLatensi(durasi), { jumlah: 100, rataRata: 198, p50: 50, p95: 50, p99: 3000, maks: 3000 });
  const durasi2 = [...Array(94).fill(50), ...Array(6).fill(3000)];
  assert.equal(ringkasLatensi(durasi2).p95, 3000);
});

test('Soal 3: normalisasiPath', async () => {
  const { normalisasiPath } = await muat('ringkas-log.ts');
  assert.equal(normalisasiPath('/api/cabang/12'), '/api/cabang/:id');
  assert.equal(normalisasiPath('/api/cabang'), '/api/cabang');
  assert.equal(normalisasiPath('/api/barang/7/mutasi?page=2'), '/api/barang/:id/mutasi');
  assert.equal(normalisasiPath('/api/laporan/3f2c8a1e-9b4d-4c2a-8e1f-0a1b2c3d4e5f'), '/api/laporan/:id');
  assert.equal(normalisasiPath('/api/cabang/JKT-01'), '/api/cabang/JKT-01', 'kode non-angka dibiarkan');
});

function log(metode, path, status, durasiMs) {
  return JSON.stringify({ level: 'info', id: 'x', metode, path, status, durasiMs });
}

test('Soal 3: ringkasLog', async () => {
  const { ringkasLog } = await muat('ringkas-log.ts');
  const baris = [];
  for (let i = 1; i <= 20; i++) baris.push(log('GET', `/api/cabang/${i}`, 200, i * 10));
  for (let i = 1; i <= 10; i++) baris.push(log('GET', '/api/dashboard/ringkasan', i === 10 ? 500 : 200, 900 + i));
  for (let i = 1; i <= 8; i++) baris.push(log('POST', '/api/laporan', i <= 2 ? 503 : 201, 120));
  baris.push(log('GET', '/api/cabang', 200, 5));
  baris.push('bukan json {{{');
  baris.push(JSON.stringify({ level: 'error', pesan: 'tanpa status' }));
  const r = ringkasLog(baris);
  assert.equal(r.total, 39);
  assert.equal(r.rusak, 2, 'baris rusak/tanpa status dihitung di rusak');
  assert.equal(r.persenError5xx, 7.7, '3 dari 39 → 7.7 (1 desimal)');
  assert.deepEqual(r.terlambat, [
    { endpoint: 'GET /api/dashboard/ringkasan', p95: 910, jumlah: 10 },
    { endpoint: 'GET /api/cabang/:id', p95: 190, jumlah: 20 },
    { endpoint: 'POST /api/laporan', p95: 120, jumlah: 8 },
  ]);
  assert.deepEqual(ringkasLog([]), { total: 0, rusak: 0, persenError5xx: 0, terlambat: [] });
});
