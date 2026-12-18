// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_4.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, render, h, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const bersih = (html) => html.replace(/<!-- -->/g, '');

test('Aturan: tanpa any', () => {
  cekAturanTs('api.ts', baca('api.ts'));
  cekAturanTs('TampilanQuery.tsx', baca('TampilanQuery.tsx'));
});

test('Soal 1: ambilJson dan ErrorHttp', async () => {
  const { ambilJson, ErrorHttp } = await muat('api.ts');
  const asli = globalThis.fetch;
  const panggilan = [];
  try {
    globalThis.fetch = async (url, init) => {
      panggilan.push([url, init]);
      if (url === '/gagal') return { ok: false, status: 404, json: async () => ({}) };
      if (url === '/kosong') return { ok: true, status: 204, json: async () => { throw new Error('nggak ada body'); } };
      return { ok: true, status: 200, json: async () => ({ halo: 1 }) };
    };
    const init = { method: 'POST', body: '{}' };
    assert.deepEqual(await ambilJson('/ok', init), { halo: 1 });
    assert.equal(panggilan[0][1], init, 'init diteruskan ke fetch');
    assert.equal(await ambilJson('/kosong'), undefined, '204 No Content → undefined (jangan baca body)');
    await assert.rejects(() => ambilJson('/gagal'), (e) => {
      assert.ok(e instanceof ErrorHttp, 'lempar ErrorHttp');
      assert.ok(e instanceof Error, 'ErrorHttp turunan Error');
      assert.equal(e.status, 404);
      assert.equal(e.message, 'HTTP 404');
      return true;
    });
  } finally {
    globalThis.fetch = asli;
  }
});

test('Soal 1: kunciCabang hierarkis dan kunciYangDiinvalidasi', async () => {
  const { kunciCabang, kunciYangDiinvalidasi } = await muat('api.ts');
  assert.deepEqual(kunciCabang.semua, ['cabang']);
  assert.deepEqual(kunciCabang.daftar({ kota: 'Bandung', page: 2 }), ['cabang', 'daftar', { kota: 'Bandung', page: 2 }]);
  assert.deepEqual(kunciCabang.detail(7), ['cabang', 'detail', 7]);
  const daftar = kunciCabang.daftar({ page: 1 });
  const awalan = (key, prefix) => prefix.every((v, i) => JSON.stringify(v) === JSON.stringify(key[i]));
  assert.ok(awalan(daftar, kunciCabang.semua) && awalan(kunciCabang.detail(1), kunciCabang.semua), 'semua key cabang diawali kunciCabang.semua');
  assert.deepEqual(kunciYangDiinvalidasi({ jenis: 'buat' }), [['cabang', 'daftar']]);
  assert.deepEqual(kunciYangDiinvalidasi({ jenis: 'ubah', id: 3 }), [['cabang', 'daftar'], ['cabang', 'detail', 3]]);
  assert.deepEqual(kunciYangDiinvalidasi({ jenis: 'hapus', id: 9 }), [['cabang', 'daftar'], ['cabang', 'detail', 9]]);
});

test('Soal 1: bolehUlang', async () => {
  const { bolehUlang, ErrorHttp } = await muat('api.ts');
  for (const s of [400, 401, 403, 404, 422, 499]) assert.equal(bolehUlang(0, new ErrorHttp(`HTTP ${s}`, s)), false, `status ${s} jangan diulang`);
  assert.equal(bolehUlang(0, new ErrorHttp('HTTP 503', 503)), true);
  assert.equal(bolehUlang(2, new ErrorHttp('HTTP 500', 500)), true);
  assert.equal(bolehUlang(3, new ErrorHttp('HTTP 500', 500)), false, 'maksimal 3 kali gagal');
  assert.equal(bolehUlang(1, new TypeError('Failed to fetch')), true, 'error jaringan boleh diulang');
  assert.equal(bolehUlang(3, new TypeError('Failed to fetch')), false);
});

test('Soal 2: TampilanQuery empat state', async () => {
  const { TampilanQuery } = await muat('TampilanQuery.tsx');
  const anak = (d) => `isi:${d.length}`;
  const tampil = async (query, ekstra = {}) => bersih((await render(await h(TampilanQuery, { query, children: anak, kosong: (d) => d.length === 0, ...ekstra }))).html);
  assert.equal(await tampil({ status: 'pending', isFetching: true }), '<p role="status">Memuat...</p>');
  assert.equal(
    await tampil({ status: 'error', error: new Error('HTTP 500'), isFetching: false }),
    '<div role="alert"><p>Gagal memuat: HTTP 500</p><button type="button">Coba lagi</button></div>',
  );
  assert.equal(await tampil({ status: 'success', data: [], isFetching: false }), '<p class="kosong">Data kosong</p>');
  assert.equal(await tampil({ status: 'success', data: [1, 2], isFetching: false }), '<div class="isi">isi:2</div>');
  assert.equal(await tampil({ status: 'success', data: [1, 2], isFetching: true }), '<div class="isi"><p class="memperbarui">Memperbarui...</p>isi:2</div>', 'refetch di belakang layar: data lama tetap tampil + indikator kecil');
  assert.equal(await tampil({ status: 'success', data: [], isFetching: false }, { kosong: undefined }), '<div class="isi">isi:0</div>', 'tanpa fungsi kosong, langsung tampilkan children');
});
