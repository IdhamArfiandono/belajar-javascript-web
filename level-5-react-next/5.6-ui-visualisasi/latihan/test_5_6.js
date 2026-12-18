// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_6.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, render, h, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const bersih = (html) => html.replace(/<!-- -->/g, '');

test('Aturan: tanpa any', () => {
  for (const f of ['data-grafik.ts', 'tabel.ts', 'TabelCabang.tsx']) cekAturanTs(f, baca(f));
});

test('Soal 1: isiTanggalKosong', async () => {
  const { isiTanggalKosong } = await muat('data-grafik.ts');
  const laporan = [
    { tanggal: '2026-11-03', omzet: 300 },
    { tanggal: '2026-10-31', omzet: 999 },
    { tanggal: '2026-11-01', omzet: 100 },
    { tanggal: '2026-11-03', omzet: 50 },
    { tanggal: '2026-11-06', omzet: 999 },
  ];
  assert.deepEqual(isiTanggalKosong(laporan, '2026-11-01', '2026-11-05'), [
    { tanggal: '2026-11-01', omzet: 100 },
    { tanggal: '2026-11-02', omzet: 0 },
    { tanggal: '2026-11-03', omzet: 350 },
    { tanggal: '2026-11-04', omzet: 0 },
    { tanggal: '2026-11-05', omzet: 0 },
  ]);
  const lintas = isiTanggalKosong([], '2026-02-27', '2026-03-02').map((x) => x.tanggal);
  assert.deepEqual(lintas, ['2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02'], 'lintas bulan (Februari 2026 = 28 hari)');
  assert.deepEqual(isiTanggalKosong([], '2026-12-31', '2027-01-01').map((x) => x.tanggal), ['2026-12-31', '2027-01-01']);
  assert.equal(isiTanggalKosong([], '2026-11-01', '2026-11-30').length, 30);
});

test('Soal 1: ringkasStatus dan WARNA_STATUS', async () => {
  const { ringkasStatus, WARNA_STATUS } = await muat('data-grafik.ts');
  assert.deepEqual(WARNA_STATUS, { hijau: '#16a34a', kuning: '#ca8a04', merah: '#dc2626' });
  assert.deepEqual(ringkasStatus([{ status: 'merah' }, { status: 'hijau' }, { status: 'merah' }]), [
    { status: 'hijau', jumlah: 1, warna: '#16a34a' },
    { status: 'kuning', jumlah: 0, warna: '#ca8a04' },
    { status: 'merah', jumlah: 2, warna: '#dc2626' },
  ]);
  assert.deepEqual(ringkasStatus([]).map((x) => x.jumlah), [0, 0, 0]);
});

test('Soal 1: keMarker melewati koordinat rusak', async () => {
  const { keMarker } = await muat('data-grafik.ts');
  const daftar = [
    { kode: 'JKT-01', nama: 'Cabang Pusat', lat: -6.2, lng: 106.8, status: 'merah' },
    { kode: 'X-1', nama: 'Tanpa Lat', lat: null, lng: 106.8, status: 'hijau' },
    { kode: 'X-2', nama: 'Tanpa Lng', lat: -6.2, lng: null, status: 'hijau' },
    { kode: 'X-3', nama: 'Lat Ngaco', lat: 106.8, lng: -6.2, status: 'hijau' },
    { kode: 'X-4', nama: 'NaN', lat: Number.NaN, lng: 10, status: 'hijau' },
    { kode: 'BDG-01', nama: 'Cabang Dago', lat: -6.89, lng: 107.61, status: 'hijau' },
    { kode: 'X-5', nama: 'Lng Ngaco', lat: 0, lng: 181, status: 'kuning' },
  ];
  assert.deepEqual(keMarker(daftar), [
    { id: 'JKT-01', posisi: [-6.2, 106.8], warna: '#dc2626', label: 'Cabang Pusat (merah)' },
    { id: 'BDG-01', posisi: [-6.89, 107.61], warna: '#16a34a', label: 'Cabang Dago (hijau)' },
  ]);
});

test('Soal 2: urutkan dan arahBerikut', async () => {
  const { urutkan, arahBerikut } = await muat('tabel.ts');
  const data = [
    { nama: 'Dago', omzet: 9 },
    { nama: 'kemang', omzet: null },
    { nama: 'Blok M', omzet: 10 },
    { nama: 'Ancol', omzet: 9 },
    { nama: 'Cikini', omzet: 100 },
  ];
  const salinan = JSON.stringify(data);
  assert.deepEqual(urutkan(data, 'omzet', 'naik').map((x) => x.nama), ['Dago', 'Ancol', 'Blok M', 'Cikini', 'kemang'], 'angka sebagai angka, stable, null di akhir');
  assert.deepEqual(urutkan(data, 'omzet', 'turun').map((x) => x.nama), ['Cikini', 'Blok M', 'Dago', 'Ancol', 'kemang'], 'turun: null tetap di akhir, yang sama tetap urutan asal');
  assert.deepEqual(urutkan(data, 'nama', 'naik').map((x) => x.nama), ['Ancol', 'Blok M', 'Cikini', 'Dago', 'kemang'], 'teks pakai localeCompare (huruf kecil nggak dilempar ke akhir)');
  assert.equal(JSON.stringify(data), salinan, 'urutkan nggak boleh mengubah array asli');
  assert.equal(arahBerikut(null, 'naik', 'nama'), 'naik');
  assert.equal(arahBerikut('nama', 'naik', 'nama'), 'turun');
  assert.equal(arahBerikut('nama', 'turun', 'nama'), 'naik');
  assert.equal(arahBerikut('nama', 'turun', 'omzet'), 'naik');
});

test('Soal 3: TabelCabang', async () => {
  const { TabelCabang } = await muat('TabelCabang.tsx');
  const daftar = [
    { kode: 'B', nama: 'Cabang Dago', kota: 'Bandung', omzet: 1500000, status: 'kuning' },
    { kode: 'A', nama: 'Cabang Pusat', kota: 'Jakarta', omzet: 2500000, status: 'hijau' },
    { kode: 'C', nama: 'Cabang Baru', kota: 'Medan', omzet: null, status: 'merah' },
  ];
  const r = await render(await h(TabelCabang, { daftar, urut: { kolom: 'omzet', arah: 'turun' } }));
  assert.ok(!r.peringatan.some((p) => /key/i.test(p)), 'tiap <tr> butuh key');
  const html = bersih(r.html);
  assert.match(html, /^<table><caption>Daftar cabang<\/caption><thead><tr>/);
  assert.ok(html.includes('<th scope="col" aria-sort="none"><button type="button">Nama</button></th><th scope="col" aria-sort="none"><button type="button">Kota</button></th><th scope="col" aria-sort="descending"><button type="button">Omzet</button></th><th scope="col">Status</th>'));
  const baris = [...html.matchAll(/<tr><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><td>(.*?)<\/td><\/tr>/g)].map((m) => m.slice(1));
  assert.deepEqual(baris, [
    ['Cabang Pusat', 'Jakarta', '2.500.000', '<span class="status status-hijau">hijau</span>'],
    ['Cabang Dago', 'Bandung', '1.500.000', '<span class="status status-kuning">kuning</span>'],
    ['Cabang Baru', 'Medan', '-', '<span class="status status-merah">merah</span>'],
  ]);
  const naikNama = bersih((await render(await h(TabelCabang, { daftar, urut: { kolom: 'nama', arah: 'naik' } }))).html);
  assert.ok(naikNama.includes('aria-sort="ascending"><button type="button">Nama</button>'));
  assert.ok(naikNama.indexOf('Cabang Baru') < naikNama.indexOf('Cabang Dago'));
  const asli = bersih((await render(await h(TabelCabang, { daftar, urut: null }))).html);
  assert.equal((asli.match(/aria-sort="none"/g) ?? []).length, 3);
  assert.ok(asli.indexOf('Cabang Dago') < asli.indexOf('Cabang Pusat'), 'urut null → urutan asli');
});
