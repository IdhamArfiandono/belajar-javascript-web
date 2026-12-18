// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_5.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, render, h, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const ADMIN = { id: 1, nama: 'Admin', peran: 'ADMIN_PUSAT' };
const ANALIS = { id: 2, nama: 'Analis', peran: 'ANALIS_PUSAT' };
const KACAB = { id: 3, nama: 'Sari', peran: 'KEPALA_CABANG' };

test('Aturan: tanpa any', () => {
  for (const f of ['rute.ts', 'store.ts', 'Navigasi.tsx']) cekAturanTs(f, baca(f));
});

test('Soal 1: cocokkanRute', async () => {
  const { cocokkanRute } = await muat('rute.ts');
  const { RUTE } = await muat('daftar-rute.ts');
  const cocok = (p) => {
    const r = cocokkanRute(p, RUTE);
    return r && [r.rute.pola, r.params];
  };
  assert.deepEqual(cocok('/'), ['/', {}]);
  assert.deepEqual(cocok('/cabang'), ['/cabang', {}]);
  assert.deepEqual(cocok('/cabang/'), ['/cabang', {}], 'garis miring di akhir diabaikan');
  assert.deepEqual(cocok('/cabang/7'), ['/cabang/:id', { id: '7' }]);
  assert.deepEqual(cocok('/cabang/7?tab=stok'), ['/cabang/:id', { id: '7' }], 'query string diabaikan');
  assert.deepEqual(cocok('/laporan/2026-11-05/3'), ['/laporan/:tanggal/:cabangId', { tanggal: '2026-11-05', cabangId: '3' }]);
  assert.deepEqual(cocok('/cabang/Kota%20Tua'), ['/cabang/:id', { id: 'Kota Tua' }], 'params di-decode');
  assert.equal(cocok('/cabang/7/edit'), null, 'jumlah segmen harus sama');
  assert.equal(cocok('/tidak-ada'), null);
  assert.equal(cocok('/laporan/2026-11-05'), null);
});

test('Soal 1: cekAkses dan menuUntuk', async () => {
  const { cekAkses, menuUntuk } = await muat('rute.ts');
  const { RUTE } = await muat('daftar-rute.ts');
  const r = (pola) => RUTE.find((x) => x.pola === pola);
  assert.equal(cekAkses(null, r('/login')), 'boleh');
  assert.equal(cekAkses(null, r('/')), 'ke-login');
  assert.equal(cekAkses(null, r('/pengguna')), 'ke-login', 'belum login dicek duluan sebelum peran');
  assert.equal(cekAkses(KACAB, r('/laporan')), 'boleh');
  assert.equal(cekAkses(KACAB, r('/cabang')), 'dilarang');
  assert.equal(cekAkses(ANALIS, r('/cabang/:id')), 'boleh');
  assert.equal(cekAkses(ANALIS, r('/pengguna')), 'dilarang');
  assert.equal(cekAkses(ADMIN, r('/pengguna')), 'boleh');
  const judul = (u) => menuUntuk(u, RUTE).map((x) => x.judul);
  assert.deepEqual(judul(ADMIN), ['Dashboard', 'Cabang', 'Laporan', 'Pengguna']);
  assert.deepEqual(judul(ANALIS), ['Dashboard', 'Cabang', 'Laporan']);
  assert.deepEqual(judul(KACAB), ['Dashboard', 'Laporan']);
  assert.deepEqual(judul(null), []);
});

test('Soal 2: buatStore', async () => {
  const { buatStore } = await muat('store.ts');
  const awal = { tema: 'terang', sidebar: true, jumlah: 0 };
  const s = buatStore(awal);
  let dipanggil = 0;
  const berhenti = s.subscribe(() => dipanggil++);
  const lama = s.getState();
  s.setState({ tema: 'gelap' });
  assert.deepEqual(s.getState(), { tema: 'gelap', sidebar: true, jumlah: 0 });
  assert.notEqual(s.getState(), lama, 'setState harus membuat objek baru');
  assert.deepEqual(lama, { tema: 'terang', sidebar: true, jumlah: 0 }, 'objek state lama nggak boleh diubah');
  assert.equal(awal.tema, 'terang', 'objek awal nggak boleh diubah');
  assert.equal(dipanggil, 1);
  s.setState((st) => ({ jumlah: st.jumlah + 5 }));
  assert.equal(s.getState().jumlah, 5);
  assert.equal(dipanggil, 2);
  const sebelum = s.getState();
  s.setState({ tema: 'gelap', sidebar: true });
  assert.equal(dipanggil, 2, 'nilai yang sama → pendengar nggak dipanggil');
  assert.equal(s.getState(), sebelum, 'nilai yang sama → state nggak diganti');
  berhenti();
  s.setState({ sidebar: false });
  assert.equal(dipanggil, 2, 'pendengar yang sudah berhenti nggak dipanggil lagi');
  assert.equal(s.getState().sidebar, false);
});

test('Soal 2: useStore memakai useSyncExternalStore', async () => {
  const kode = tanpaKomentar(baca('store.ts'));
  assert.match(kode, /useSyncExternalStore\s*\(/, 'useStore harus memakai useSyncExternalStore');
  const { buatStore, useStore } = await muat('store.ts');
  const s = buatStore({ nama: 'Sari', jumlah: 3 });
  const Uji = () => `${useStore(s, (x) => x.nama)}-${useStore(s, (x) => x.jumlah)}`;
  assert.equal((await render(await h(Uji, {}))).html, 'Sari-3');
});

test('Soal 3: Navigasi sesuai peran dengan aria-current', async () => {
  const { Navigasi } = await muat('Navigasi.tsx');
  const tampil = async (user, path) => (await render(await h(Navigasi, { user, path }))).html;
  assert.equal(await tampil(null, '/'), '<nav aria-label="Utama"><a href="/login">Masuk</a></nav>');
  const r = await render(await h(Navigasi, { user: KACAB, path: '/laporan' }));
  assert.ok(!r.peringatan.some((p) => /key/i.test(p)), 'tiap <li> butuh key');
  assert.equal(r.html, '<nav aria-label="Utama"><ul><li><a href="/">Dashboard</a></li><li><a href="/laporan" aria-current="page">Laporan</a></li></ul></nav>');
  assert.equal(
    await tampil(ADMIN, '/cabang/7'),
    '<nav aria-label="Utama"><ul><li><a href="/">Dashboard</a></li><li><a href="/cabang" aria-current="page">Cabang</a></li><li><a href="/laporan">Laporan</a></li><li><a href="/pengguna">Pengguna</a></li></ul></nav>',
    '/cabang/7 membuat menu Cabang aktif, Dashboard tidak',
  );
  assert.match(await tampil(ANALIS, '/'), /<a href="\/" aria-current="page">Dashboard<\/a>/);
  assert.ok(!(await tampil(ANALIS, '/laporan/2026-11-05/3')).includes('href="/" aria-current'), 'Dashboard nggak aktif di halaman lain');
});
