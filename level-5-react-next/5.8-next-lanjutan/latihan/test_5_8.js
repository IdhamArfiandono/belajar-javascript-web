// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_8.js
// Proyek Next.js lu ada di latihan/web/. Tes ini TIDAK menjalankan Next.js.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { ada, baca, muat } = siapkan(import.meta.url);
const W = 'web';
const m = (f) => muat(`${W}/${f}`, { akarAlias: W });

const ARTIKEL = { slug: 'promo-akhir-tahun', judul: 'Promo </script> Akhir Tahun', ringkasan: 'Diskon 30%', isi: '...', kategori: 'promo', status: 'TERBIT', terbitPada: '2026-11-05T02:00:00.000Z' };

function minta(body, mentah) {
  return new Request('http://localhost/api/kontak', { method: 'POST', headers: { 'content-type': 'application/json' }, body: mentah ?? JSON.stringify(body) });
}
const BENAR = { nama: '  Budi  ', email: ' budi@contoh.id ', pesan: '  Halo, saya ingin bertanya soal kerja sama.  ' };

test('Aturan: tanpa any di lib', () => {
  for (const f of ['lib/kontak.ts', 'lib/seo.ts', 'lib/upload.ts']) cekAturanTs(f, baca(`${W}/${f}`));
});

test('Soal 1: handler kontak sukses dan honeypot', async () => {
  const { buatHandlerKontak } = await m('lib/kontak.ts');
  const tersimpan = [];
  const handler = buatHandlerKontak(async (d) => { tersimpan.push(d); });
  const r = await handler(minta(BENAR));
  assert.ok(r instanceof Response, 'handler harus mengembalikan Response (pakai Response.json)');
  assert.equal(r.status, 201);
  assert.deepEqual(await r.json(), { ok: true });
  assert.deepEqual(tersimpan, [{ nama: 'Budi', email: 'budi@contoh.id', pesan: 'Halo, saya ingin bertanya soal kerja sama.' }]);
  const bot = await handler(minta({ ...BENAR, website: 'http://spam.example' }));
  assert.equal(bot.status, 200, 'honeypot terisi → 200 diam-diam');
  assert.deepEqual(await bot.json(), { ok: true });
  assert.equal(tersimpan.length, 1, 'pesan bot nggak boleh disimpan');
  await handler(minta({ ...BENAR, website: '' }));
  assert.equal(tersimpan.length, 2, 'website kosong = manusia, simpan');
  assert.ok(!('website' in tersimpan[1]), 'field website jangan ikut disimpan');
});

test('Soal 1: handler kontak menolak input salah dan menyembunyikan error', async () => {
  const { buatHandlerKontak } = await m('lib/kontak.ts');
  const handler = buatHandlerKontak(async () => {});
  const rusak = await handler(minta(null, '{"nama":'));
  assert.equal(rusak.status, 400);
  assert.deepEqual(await rusak.json(), { error: { kode: 'JSON_RUSAK', pesan: 'Body bukan JSON valid' } });
  const salah = await handler(minta({ nama: 'B', email: 'bukan-email', pesan: 'pendek' }));
  assert.equal(salah.status, 400);
  const isi = await salah.json();
  assert.equal(isi.error.kode, 'VALIDASI_GAGAL');
  assert.equal(isi.error.pesan, 'Data tidak valid');
  assert.deepEqual([...new Set(isi.error.detail.map((d) => d.field))].sort(), ['email', 'nama', 'pesan']);
  const gagal = buatHandlerKontak(async () => { throw new Error('koneksi db: password=rahasia'); });
  const r500 = await gagal(minta(BENAR));
  assert.equal(r500.status, 500);
  const teks = await r500.text();
  assert.deepEqual(JSON.parse(teks), { error: { kode: 'KESALAHAN_SERVER', pesan: 'Terjadi kesalahan di server' } });
  assert.ok(!teks.includes('rahasia'));
  assert.match(baca(`${W}/app/api/kontak/route.ts`), /export\s+const\s+POST\s*=\s*buatHandlerKontak\s*\(/, 'route.ts: export const POST = buatHandlerKontak(...)');
});

test('Soal 2: metadataArtikel, jsonLdArtikel, amankanJsonLd', async () => {
  const { metadataArtikel, jsonLdArtikel, amankanJsonLd } = await m('lib/seo.ts');
  const kanonik = 'https://contoh.id/artikel/promo-akhir-tahun';
  assert.deepEqual(metadataArtikel(ARTIKEL, 'https://contoh.id/'), {
    title: ARTIKEL.judul,
    description: 'Diskon 30%',
    alternates: { canonical: kanonik },
    openGraph: { title: ARTIKEL.judul, description: 'Diskon 30%', url: kanonik, type: 'article', publishedTime: ARTIKEL.terbitPada },
  });
  assert.deepEqual(jsonLdArtikel(ARTIKEL, 'https://contoh.id'), {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: ARTIKEL.judul,
    description: 'Diskon 30%',
    datePublished: ARTIKEL.terbitPada,
    url: kanonik,
  });
  const aman = amankanJsonLd({ a: '</script><script>alert(1)</script>' });
  assert.ok(!aman.includes('<'), 'nggak boleh ada karakter < di hasil');
  assert.equal(aman, '{"a":"\\u003c/script>\\u003cscript>alert(1)\\u003c/script>"}');
  assert.deepEqual(JSON.parse(aman), { a: '</script><script>alert(1)</script>' }, 'hasilnya tetap JSON valid dengan isi yang sama');
});

test('Soal 2: buatSitemap dan buatRobots', async () => {
  const { buatSitemap, buatRobots } = await m('lib/seo.ts');
  const sekarang = new Date('2026-11-06T00:00:00.000Z');
  const semua = [
    { ...ARTIKEL, slug: 'lama', terbitPada: '2026-10-01T00:00:00.000Z' },
    { ...ARTIKEL, slug: 'draft', status: 'DRAFT' },
    { ...ARTIKEL, slug: 'baru', terbitPada: '2026-11-05T00:00:00.000Z' },
    { ...ARTIKEL, slug: 'nanti', terbitPada: '2027-01-01T00:00:00.000Z' },
  ];
  assert.deepEqual(buatSitemap(semua, 'https://contoh.id/', sekarang), [
    { url: 'https://contoh.id', lastModified: '2026-11-06T00:00:00.000Z' },
    { url: 'https://contoh.id/artikel', lastModified: '2026-11-06T00:00:00.000Z' },
    { url: 'https://contoh.id/artikel/baru', lastModified: '2026-11-05T00:00:00.000Z' },
    { url: 'https://contoh.id/artikel/lama', lastModified: '2026-10-01T00:00:00.000Z' },
  ], 'draft dan artikel terjadwal jangan masuk sitemap');
  assert.deepEqual(buatRobots('https://contoh.id'), {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/api'] }],
    sitemap: 'https://contoh.id/sitemap.xml',
  });
});

const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0x10, 0x4a, 0x46, 0x49, 0x46, 0, 1];
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d];
const WEBP = [0x52, 0x49, 0x46, 0x46, 0x24, 0, 0, 0, 0x57, 0x45, 0x42, 0x50];
const HTML = [...Buffer.from('<html><script>')];

test('Soal 3: validasiUpload', async () => {
  const { validasiUpload, UKURAN_MAKS } = await m('lib/upload.ts');
  assert.equal(UKURAN_MAKS, 2 * 1024 * 1024);
  const f = (tipe, awal, ukuran = 1000, nama = 'foto.jpg') => validasiUpload({ nama, tipe, ukuran, awal: Uint8Array.from(awal) });
  const nama = (hasil, ext) => {
    assert.equal(hasil.ok, true, JSON.stringify(hasil));
    assert.match(hasil.namaAman, new RegExp(`^[0-9a-f-]{36}\\.${ext}$`), 'namaAman = UUID + ekstensi dari tipe');
  };
  nama(f('image/jpeg', JPEG), 'jpg');
  nama(f('image/png', PNG, 1000, '../../etc/passwd.png'), 'png');
  nama(f('image/webp', WEBP), 'webp');
  assert.notEqual(f('image/jpeg', JPEG).namaAman, f('image/jpeg', JPEG).namaAman, 'nama acak tiap kali');
  assert.deepEqual(f('image/svg+xml', HTML), { ok: false, alasan: 'TIPE_DITOLAK' });
  assert.deepEqual(f('text/html', HTML), { ok: false, alasan: 'TIPE_DITOLAK' });
  assert.deepEqual(f('image/jpeg', JPEG, UKURAN_MAKS + 1), { ok: false, alasan: 'TERLALU_BESAR' });
  nama(f('image/jpeg', JPEG, UKURAN_MAKS), 'jpg');
  assert.deepEqual(f('image/jpeg', HTML), { ok: false, alasan: 'ISI_TIDAK_COCOK' }, 'tipe bisa dipalsukan: cek byte awal');
  assert.deepEqual(f('image/png', JPEG), { ok: false, alasan: 'ISI_TIDAK_COCOK' });
  assert.deepEqual(f('image/webp', [0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x41, 0x56, 0x49, 0x20]), { ok: false, alasan: 'ISI_TIDAK_COCOK' }, 'RIFF tapi bukan WEBP');
  assert.deepEqual(f('image/png', [0x89, 0x50]), { ok: false, alasan: 'ISI_TIDAK_COCOK' }, 'byte terlalu sedikit');
});

test('Soal 4: halaman, sitemap, robots, middleware/proxy, server action', () => {
  const detail = tanpaKomentar(baca(`${W}/app/artikel/[slug]/page.tsx`));
  assert.match(detail, /export\s+async\s+function\s+generateMetadata/, 'detail butuh generateMetadata');
  assert.match(detail, /metadataArtikel\s*\(/);
  assert.match(detail, /application\/ld\+json/);
  assert.match(detail, /amankanJsonLd\s*\(\s*jsonLdArtikel\s*\(/, 'JSON-LD disisipkan lewat amankanJsonLd(jsonLdArtikel(...))');
  const sitemap = tanpaKomentar(baca(`${W}/app/sitemap.ts`));
  assert.match(sitemap, /export\s+default/);
  assert.match(sitemap, /buatSitemap\s*\(/);
  const robots = tanpaKomentar(baca(`${W}/app/robots.ts`));
  assert.match(robots, /export\s+default/);
  assert.match(robots, /buatRobots\s*\(/);
  const namaMw = ['middleware.ts', 'proxy.ts', 'src/middleware.ts', 'src/proxy.ts'].find((n) => ada(`${W}/${n}`));
  assert.ok(namaMw, 'butuh web/middleware.ts atau web/proxy.ts (sesuai versi Next.js lu)');
  const mw = tanpaKomentar(baca(`${W}/${namaMw}`));
  assert.match(mw, /\/admin/, 'middleware/proxy harus menangani /admin');
  assert.match(mw, /cookies?/i, 'cek cookie sesi');
  assert.match(mw, /redirect/i, 'redirect ke /login kalau belum login');
  assert.match(mw, /\/login/);
  const aksi = baca(`${W}/app/admin/artikel/actions.ts`);
  assert.match(tanpaKomentar(aksi).trim(), /^['"]use server['"]/, "actions.ts: baris pertama 'use server'");
  assert.match(aksi, /safeParse\s*\(/, 'validasi input di action');
  assert.match(aksi, /revalidatePath\s*\(/, 'revalidatePath setelah menyimpan');
  assert.match(aksi, /(sesi|session|auth)/i, 'cek sesi/peran di dalam action (action = endpoint publik)');
});
