// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_1.js
// Belum pernah? Di folder level-5-react-next jalankan dulu:  npm install
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, render, h, hitung, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const bersih = (html) => html.replace(/<!-- -->/g, '');

const PUSAT = { kode: 'JKT-01', nama: 'Cabang Pusat', kota: 'Jakarta', omzet: 95, target: 100, aktif: true };
const DAGO = { kode: 'BDG-01', nama: 'Cabang Dago', kota: 'Bandung', omzet: 70, target: 100, aktif: true };
const KOTA = { kode: 'JKT-03', nama: 'Cabang Kota Tua', kota: 'Jakarta', omzet: 69.6, target: 100, aktif: false };

test('Aturan: tanpa any dan tanpa dangerouslySetInnerHTML', () => {
  for (const f of ['logika.ts', 'KartuCabang.tsx', 'DaftarCabang.tsx', 'Penghitung.tsx']) {
    cekAturanTs(f, baca(f));
    assert.ok(!/dangerouslySetInnerHTML/.test(baca(f)), `${f}: jangan pakai dangerouslySetInnerHTML`);
  }
});

test('Soal 1: hitungStatus, persen, langkah', async () => {
  const { hitungStatus, persen, langkah } = await muat('logika.ts');
  const c = (omzet) => ({ ...PUSAT, omzet });
  for (const [omzet, s] of [[120, 'hijau'], [90, 'hijau'], [89.9, 'kuning'], [70, 'kuning'], [69.9, 'merah'], [0, 'merah']]) {
    assert.equal(hitungStatus(c(omzet)), s, `omzet ${omzet}/100`);
  }
  assert.equal(persen(c(95)), 95);
  assert.equal(persen(c(69.6)), 70, 'persen dibulatkan (Math.round)');
  assert.equal(hitungStatus(c(69.6)), 'merah', 'status dari rasio asli, bukan dari persen yang dibulatkan');
  const b = { min: 0, max: 3 };
  assert.equal(langkah(1, 'tambah', b), 2);
  assert.equal(langkah(3, 'tambah', b), 3, 'nggak boleh lewat max');
  assert.equal(langkah(1, 'kurangi', b), 0);
  assert.equal(langkah(0, 'kurangi', b), 0, 'nggak boleh kurang dari min');
});

test('Soal 2: KartuCabang', async () => {
  const { KartuCabang } = await muat('KartuCabang.tsx');
  const { html } = await render(await h(KartuCabang, { cabang: PUSAT }));
  assert.equal(bersih(html), '<article class="kartu-cabang status-hijau"><h3>Cabang Pusat</h3><p>Jakarta</p><p class="capaian">95%</p></article>');
  const kota = bersih((await render(await h(KartuCabang, { cabang: KOTA }))).html);
  assert.equal(kota, '<article class="kartu-cabang status-merah"><h3>Cabang Kota Tua</h3><p>Jakarta</p><p class="capaian">70%</p><span class="badge">Nonaktif</span></article>');
  const jahat = (await render(await h(KartuCabang, { cabang: { ...DAGO, nama: '<img src=x onerror=alert(1)>' } }))).html;
  assert.ok(jahat.includes('&lt;img src=x onerror=alert(1)&gt;'), 'nama harus tampil sebagai teks (di-escape), bukan jadi tag');
});

test('Soal 3: DaftarCabang dengan key, ringkasan, dan state kosong', async () => {
  const { DaftarCabang } = await muat('DaftarCabang.tsx');
  const { html, peringatan } = await render(await h(DaftarCabang, { daftar: [PUSAT, DAGO, KOTA] }));
  assert.ok(!peringatan.some((p) => /key/i.test(p)), 'Ada peringatan React soal key: tiap <li> butuh key yang unik (pakai kode cabang)');
  const isi = bersih(html);
  assert.match(isi, /^<section><h2>Daftar Cabang<\/h2><ul class="daftar-cabang">/);
  assert.equal(hitung(isi, /<li><article class="kartu-cabang /g), 3, 'tiap cabang dibungkus <li> berisi KartuCabang');
  assert.ok(isi.indexOf('Cabang Pusat') < isi.indexOf('Cabang Dago'), 'urutan mengikuti array');
  assert.match(isi, /<\/ul><p class="ringkasan">3 cabang, 1 merah<\/p><\/section>$/);
  const judul = bersih((await render(await h(DaftarCabang, { daftar: [DAGO], judul: 'Cabang Bandung' }))).html);
  assert.match(judul, /^<section><h2>Cabang Bandung<\/h2>/);
  assert.match(judul, /<p class="ringkasan">1 cabang, 0 merah<\/p>/);
  const kosong = bersih((await render(await h(DaftarCabang, { daftar: [] }))).html);
  assert.equal(kosong, '<section><h2>Daftar Cabang</h2><p class="kosong">Belum ada cabang</p></section>');
});

test('Soal 4: Penghitung memakai useState dan tombol disabled di batas', async () => {
  const { Penghitung } = await muat('Penghitung.tsx');
  const kode = tanpaKomentar(baca('Penghitung.tsx'));
  assert.match(kode, /useState/, 'Penghitung harus menyimpan nilai dengan useState');
  assert.match(kode, /onClick/, 'tombol butuh onClick');
  assert.match(kode, /langkah\s*\(/, 'pakai fungsi langkah() dari logika.ts');
  const tengah = bersih((await render(await h(Penghitung, { awal: 3 }))).html);
  assert.equal(tengah, '<div class="penghitung"><button type="button" aria-label="Kurangi">-</button><output>3</output><button type="button" aria-label="Tambah">+</button></div>');
  const bawah = bersih((await render(await h(Penghitung, {}))).html);
  assert.match(bawah, /<button type="button" aria-label="Kurangi" disabled="">-<\/button><output>0<\/output>/, 'awal default 0 = min → Kurangi disabled');
  const atas = bersih((await render(await h(Penghitung, { awal: 5, min: 2, max: 5 }))).html);
  assert.match(atas, /<output>5<\/output><button type="button" aria-label="Tambah" disabled="">\+<\/button>/, 'nilai = max → Tambah disabled');
  assert.ok(!/aria-label="Kurangi" disabled/.test(atas));
});
