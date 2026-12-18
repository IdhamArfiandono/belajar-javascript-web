// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_2.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, render, h, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const bersih = (html) => html.replace(/<!-- -->/g, '');

test('Aturan: tanpa any', () => {
  for (const f of ['debounce.ts', 'useDebounce.ts', 'muatJson.ts', 'CariCabang.tsx', 'PanelCabang.tsx']) cekAturanTs(f, baca(f));
});

test('Soal 1: buatDebounce dengan timer palsu', async () => {
  const { buatDebounce } = await muat('debounce.ts');
  mock.timers.enable({ apis: ['setTimeout'] });
  try {
    const dipanggil = [];
    const d = buatDebounce((...a) => dipanggil.push(a), 300);
    d.panggil('a');
    mock.timers.tick(200);
    d.panggil('ab');
    mock.timers.tick(299);
    assert.deepEqual(dipanggil, [], 'belum boleh dipanggil: timer diulang dari awal tiap panggil');
    mock.timers.tick(1);
    assert.deepEqual(dipanggil, [['ab']], 'dipanggil sekali dengan argumen terakhir');
    d.panggil('x', 1);
    mock.timers.tick(300);
    assert.deepEqual(dipanggil, [['ab'], ['x', 1]]);
    d.panggil('batal');
    d.batal();
    mock.timers.tick(1000);
    assert.equal(dipanggil.length, 2, 'batal() mencegah pemanggilan yang masih menunggu');
  } finally {
    mock.timers.reset();
  }
});

test('Soal 2: useDebounce memakai useEffect dengan cleanup', async () => {
  const kode = tanpaKomentar(baca('useDebounce.ts'));
  assert.match(kode, /useState/);
  assert.match(kode, /useEffect\s*\(/);
  assert.match(kode, /return\s*\(\s*\)\s*=>\s*(\{\s*)?clearTimeout/, 'cleanup efek harus memanggil clearTimeout');
  assert.match(kode, /\[\s*nilai\s*,\s*ms\s*\]/, 'dependency array harus [nilai, ms]');
  const { useDebounce } = await muat('useDebounce.ts');
  const Uji = ({ v }) => useDebounce(v, 300);
  assert.equal((await render(await h(Uji, { v: 'halo' }))).html, 'halo', 'render pertama mengembalikan nilai awal');
});

test('Soal 3: muatJson dan apakahDibatalkan', async () => {
  const { muatJson, apakahDibatalkan } = await muat('muatJson.ts');
  const asli = globalThis.fetch;
  const panggilan = [];
  try {
    globalThis.fetch = async (url, opsi) => {
      panggilan.push([url, opsi]);
      return url.includes('gagal') ? { ok: false, status: 503, json: async () => ({}) } : { ok: true, status: 200, json: async () => [{ kode: 'A' }] };
    };
    const kendali = new AbortController();
    assert.deepEqual(await muatJson('/api/cabang', kendali.signal), [{ kode: 'A' }]);
    assert.equal(panggilan[0][1]?.signal, kendali.signal, 'signal harus diteruskan ke fetch(url, { signal })');
    await assert.rejects(() => muatJson('/api/gagal'), { message: 'HTTP 503' });
  } finally {
    globalThis.fetch = asli;
  }
  const abort = new Error('dibatalkan');
  abort.name = 'AbortError';
  assert.equal(apakahDibatalkan(abort), true);
  assert.equal(apakahDibatalkan(new DOMException('x', 'AbortError')), true);
  assert.equal(apakahDibatalkan(new Error('HTTP 500')), false);
  assert.equal(apakahDibatalkan('AbortError'), false);
  assert.equal(apakahDibatalkan(null), false);
});

test('Soal 4: CariCabang menghitung saat render, tanpa efek', async () => {
  const kode = tanpaKomentar(baca('CariCabang.tsx'));
  assert.ok(!/useEffect|useState/.test(kode), 'Data turunan nggak butuh useEffect/useState: hitung langsung saat render');
  const { CariCabang } = await muat('CariCabang.tsx');
  const daftar = [
    { kode: 'JKT-01', nama: 'Pusat' },
    { kode: 'JKT-02', nama: 'Kemang' },
    { kode: 'BDG-01', nama: 'Dago' },
    { kode: 'SBY-01', nama: 'Tunjungan' },
    { kode: 'MDN-01', nama: 'Kesawan' },
  ];
  const r = await render(await h(CariCabang, { daftar, kata: ' an ' }));
  assert.ok(!r.peringatan.some((p) => /key/i.test(p)), 'tiap <li> butuh key');
  assert.equal(bersih(r.html), '<div class="cari-cabang"><p class="jumlah">3 dari 5 cabang</p><ul><li>Kemang</li><li>Tunjungan</li><li>Kesawan</li></ul></div>');
  assert.match(bersih((await render(await h(CariCabang, { daftar, kata: 'PUSAT' }))).html), /<p class="jumlah">1 dari 5 cabang<\/p><ul><li>Pusat<\/li><\/ul>/);
  assert.match(bersih((await render(await h(CariCabang, { daftar, kata: '' }))).html), /5 dari 5 cabang/);
  assert.equal(bersih((await render(await h(CariCabang, { daftar, kata: 'zzz' }))).html), '<div class="cari-cabang"><p class="jumlah">0 dari 5 cabang</p><p class="kosong">Tidak ada cabang yang cocok</p></div>');
});

test('Soal 5: PanelCabang memakai AbortController dan cleanup', async () => {
  const kode = tanpaKomentar(baca('PanelCabang.tsx'));
  assert.match(kode, /useEffect\s*\(/);
  assert.match(kode, /new AbortController\s*\(\s*\)/, 'buat AbortController di dalam efek');
  assert.match(kode, /return\s*\(\s*\)\s*=>\s*(\{\s*)?\w+\.abort\s*\(\s*\)/, 'cleanup efek harus memanggil .abort()');
  assert.match(kode, /\[\s*kota\s*\]/, 'dependency array efek harus [kota]');
  assert.match(kode, /muatJson\s*(<[^>]*>)?\s*\(/, 'pakai muatJson');
  assert.match(kode, /apakahDibatalkan\s*\(/, 'abaikan error karena dibatalkan dengan apakahDibatalkan');
  assert.match(kode, /encodeURIComponent\s*\(\s*kota\s*\)/, 'encode kota di URL');
  const { PanelCabang } = await muat('PanelCabang.tsx');
  assert.equal((await render(await h(PanelCabang, { kota: 'Jakarta' }))).html, '<p role="status">Memuat...</p>', 'di server efek nggak jalan, jadi yang tampil kondisi awal');
});
