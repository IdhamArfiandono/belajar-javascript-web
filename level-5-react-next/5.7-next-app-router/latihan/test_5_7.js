// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_7.js
// Proyek Next.js lu ada di latihan/web/. Tes ini TIDAK menjalankan Next.js.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { ada, baca, muat, semuaFile } = siapkan(import.meta.url);
const W = 'web';
const isClient = (kode) => /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*\s*['"]use client['"]/.test(kode);

const DATA = [
  { slug: 'lama', judul: 'Lama', ringkasan: '', isi: '', kategori: 'berita', status: 'TERBIT', terbitPada: '2026-10-01T02:00:00.000Z' },
  { slug: 'draft', judul: 'Draft', ringkasan: '', isi: '', kategori: 'berita', status: 'DRAFT', terbitPada: '2026-11-01T02:00:00.000Z' },
  { slug: 'baru', judul: 'Baru', ringkasan: '', isi: '', kategori: 'promo', status: 'TERBIT', terbitPada: '2026-11-05T02:00:00.000Z' },
  { slug: 'nanti', judul: 'Terjadwal', ringkasan: '', isi: '', kategori: 'promo', status: 'TERBIT', terbitPada: '2026-12-25T00:00:00.000Z' },
  { slug: 'tanpa-tanggal', judul: 'Aneh', ringkasan: '', isi: '', kategori: 'promo', status: 'TERBIT', terbitPada: null },
  { slug: 'pas', judul: 'Pas', ringkasan: '', isi: '', kategori: 'promo', status: 'TERBIT', terbitPada: '2026-11-06T00:00:00.000Z' },
];
const SEKARANG = new Date('2026-11-06T00:00:00.000Z');

test('Soal 1: artikelTerbit dan cariArtikel menyembunyikan draft & terjadwal', async () => {
  cekAturanTs('lib/artikel.ts', baca(`${W}/lib/artikel.ts`));
  assert.ok(!/from\s+['"]next/.test(baca(`${W}/lib/artikel.ts`)), 'lib/artikel.ts harus fungsi murni tanpa import next');
  const { artikelTerbit, cariArtikel } = await muat(`${W}/lib/artikel.ts`);
  assert.deepEqual(artikelTerbit(DATA, SEKARANG).map((a) => a.slug), ['pas', 'baru', 'lama'], 'terbitPada tepat = sekarang sudah tampil; urut terbaru dulu');
  assert.equal(cariArtikel('baru', DATA, SEKARANG)?.judul, 'Baru');
  for (const slug of ['draft', 'nanti', 'tanpa-tanggal', 'nggak-ada']) {
    assert.equal(cariArtikel(slug, DATA, SEKARANG), null, `${slug} nggak boleh terlihat publik`);
  }
  assert.equal(cariArtikel('nanti', DATA, new Date('2026-12-25T00:00:01.000Z'))?.slug, 'nanti', 'setelah jadwalnya lewat, artikel terjadwal tampil');
  assert.equal(DATA[0].slug, 'lama', 'jangan ubah array asli (pakai salinan sebelum sort)');
});

test('Soal 1: buatSlug', async () => {
  const { buatSlug } = await muat(`${W}/lib/artikel.ts`);
  for (const [judul, slug] of [
    ['Promo Akhir Tahun 2026!', 'promo-akhir-tahun-2026'],
    ['Café & Kopi', 'cafe-kopi'],
    ['  --Halo   Dunia--  ', 'halo-dunia'],
    ['Lowongan: Staf Gudang (Bandung)', 'lowongan-staf-gudang-bandung'],
    ['ÀÉÎÕÜ', 'aeiou'],
  ]) assert.equal(buatSlug(judul), slug, judul);
});

test('Soal 2: lib/data.ts server-only dengan data contoh', () => {
  const kode = baca(`${W}/lib/data.ts`);
  assert.match(tanpaKomentar(kode).trim(), /^import\s+['"]server-only['"]/, "baris pertama lib/data.ts: import 'server-only';");
  assert.match(kode, /export\s+async\s+function\s+ambilSemuaArtikel/, 'export async function ambilSemuaArtikel');
  assert.match(kode, /['"]DRAFT['"]/, 'data contoh butuh minimal satu DRAFT');
});

test('Soal 3: file halaman wajib ada dan sesuai', () => {
  const layout = baca(`${W}/app/layout.tsx`);
  assert.ok(!isClient(layout), 'layout.tsx harus server component');
  assert.match(layout, /<html[^>]*lang=["']id["']/, '<html lang="id">');
  assert.match(layout, /export\s+const\s+metadata/, 'layout.tsx butuh export const metadata');
  const beranda = baca(`${W}/app/page.tsx`);
  assert.ok(!isClient(beranda), 'app/page.tsx harus server component');
  assert.match(beranda, /artikelTerbit\s*\(/, 'beranda memakai artikelTerbit');
  assert.match(beranda, /from\s+['"]next\/link['"]/, 'beranda memakai <Link> dari next/link');
  const detail = baca(`${W}/app/artikel/[slug]/page.tsx`);
  assert.ok(!isClient(detail), 'halaman detail harus server component');
  assert.match(detail, /export\s+async\s+function\s+generateStaticParams/, 'detail butuh export async function generateStaticParams');
  assert.match(detail, /notFound\s*\(\s*\)/, 'detail memanggil notFound() kalau artikel null');
  assert.match(detail, /cariArtikel\s*\(/, 'detail memakai cariArtikel (jangan cari manual: draft bisa bocor)');
  assert.match(detail, /TombolBagikan/, 'detail memakai TombolBagikan');
  assert.ok(ada(`${W}/app/not-found.tsx`), 'app/not-found.tsx belum ada');
  assert.ok(ada(`${W}/app/loading.tsx`) || ada(`${W}/app/artikel/[slug]/loading.tsx`), 'butuh loading.tsx (di app/ atau app/artikel/[slug]/)');
  const app = semuaFile(`${W}/app`).filter((f) => /\.(ts|tsx)$/.test(f));
  assert.ok(app.some((f) => /export\s+const\s+revalidate\s*=\s*\d+/.test(baca(f))), 'salah satu file di app/ butuh export const revalidate = <angka>');
  const tombol = baca(`${W}/components/TombolBagikan.tsx`);
  assert.ok(isClient(tombol), "TombolBagikan.tsx: baris pertama 'use client'");
  assert.match(tombol, /useState/);
  assert.match(tombol, /navigator\.clipboard\.writeText/);
  assert.match(tombol, /Tersalin!/);
});

test('Soal 3: batas server/client component dipatuhi', () => {
  const file = ['app', 'components', 'lib'].flatMap((d) => semuaFile(`${W}/${d}`)).filter((f) => /\.(ts|tsx)$/.test(f));
  assert.ok(file.length >= 6, 'belum banyak file di web/app, web/components, web/lib');
  for (const f of file) {
    const kode = baca(f);
    cekAturanTs(f, kode);
    const bersih = tanpaKomentar(kode);
    if (isClient(kode)) {
      assert.ok(!/from\s+['"][^'"]*lib\/data['"]/.test(bersih), `${f} (client) nggak boleh import lib/data (kode server bocor ke browser)`);
      assert.ok(!/['"]server-only['"]/.test(bersih), `${f} (client) nggak boleh import server-only`);
    } else if (!/\/error\.tsx$/.test(f)) {
      assert.ok(!/\b(useState|useEffect)\s*[(<]/.test(bersih), `${f} memakai hook tapi bukan client component. Tambah 'use client' atau pindahkan ke komponen client`);
      assert.ok(!/\bonClick\s*=/.test(bersih), `${f} memakai onClick tapi bukan client component`);
    }
  }
});
