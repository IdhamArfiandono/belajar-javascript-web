// Tes otomatis Level 7. Jalankan dari folder ini:  node test_7_1.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, bagianMarkdown, cariBagian, jumlahKata, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const RAHASIA = 'a'.repeat(32);
const BAIK = { NODE_ENV: 'production', DATABASE_URL: 'postgresql://app:Xk92j@db.internal:5432/simoncab', SESSION_SECRET: RAHASIA, SMTP_HOST: 'smtp.mailku.id' };
const WAJIB = ['DATABASE_URL', 'SESSION_SECRET', 'SMTP_HOST'];

test('Soal 1: konfigurasi produksi yang baik → tanpa masalah', async () => {
  cekAturanTs('periksa-env.ts', baca('periksa-env.ts'));
  const { periksaEnv } = await muat('periksa-env.ts');
  assert.deepEqual(periksaEnv(BAIK, WAJIB), []);
});

test('Soal 1: tiap jenis masalah dan urutannya', async () => {
  const { periksaEnv } = await muat('periksa-env.ts');
  const cek = (ubah) => periksaEnv({ ...BAIK, ...ubah }, WAJIB);
  assert.deepEqual(cek({ SMTP_HOST: undefined }), [{ nama: 'SMTP_HOST', masalah: 'HILANG' }]);
  assert.deepEqual(cek({ SMTP_HOST: '   ' }), [{ nama: 'SMTP_HOST', masalah: 'HILANG' }]);
  for (const contoh of ['ganti-ini', 'CHANGEME', 'contoh.example.com', 'xxx']) {
    assert.deepEqual(cek({ SMTP_HOST: contoh }), [{ nama: 'SMTP_HOST', masalah: 'CONTOH' }], `nilai ${contoh}`);
  }
  assert.deepEqual(cek({ SESSION_SECRET: 'a'.repeat(31) }), [{ nama: 'SESSION_SECRET', masalah: 'TERLALU_PENDEK' }]);
  assert.deepEqual(cek({ SESSION_SECRET: 'ganti-dengan-rahasia-panjang-sekali-ya' }), [{ nama: 'SESSION_SECRET', masalah: 'CONTOH' }], 'berhenti di masalah pertama');
  assert.deepEqual(cek({ DATABASE_URL: 'postgresql://u:p@localhost:5432/db' }), [{ nama: 'DATABASE_URL', masalah: 'LOCALHOST' }]);
  assert.deepEqual(cek({ DATABASE_URL: 'postgresql://u:p@127.0.0.1/db' }), [{ nama: 'DATABASE_URL', masalah: 'LOCALHOST' }]);
  assert.deepEqual(cek({ NODE_ENV: 'development' }), [{ nama: 'NODE_ENV', masalah: 'BUKAN_PRODUCTION' }]);
  assert.deepEqual(periksaEnv({}, WAJIB), [
    { nama: 'DATABASE_URL', masalah: 'HILANG' },
    { nama: 'SESSION_SECRET', masalah: 'HILANG' },
    { nama: 'SMTP_HOST', masalah: 'HILANG' },
    { nama: 'NODE_ENV', masalah: 'BUKAN_PRODUCTION' },
  ]);
  assert.deepEqual(periksaEnv({ NODE_ENV: 'production', API_SECRET: 'pendek' }, ['API_SECRET']), [{ nama: 'API_SECRET', masalah: 'TERLALU_PENDEK' }], 'semua nama berakhiran _SECRET');
});

test('Soal 2: health check ok, gagal, dan timeout', async () => {
  cekAturanTs('kesehatan.ts', baca('kesehatan.ts'));
  const { buatCekKesehatan } = await muat('kesehatan.ts');
  assert.deepEqual(await buatCekKesehatan({ versi: '1.2.0', cekDb: async () => 1 })(), { status: 'ok', versi: '1.2.0', db: 'ok' });
  assert.deepEqual(await buatCekKesehatan({ versi: '1.2.0', cekDb: async () => { throw new Error('ECONNREFUSED'); } })(), { status: 'gagal', versi: '1.2.0', db: 'gagal' });
  const mulai = Date.now();
  const lambat = buatCekKesehatan({ versi: '1.2.0', cekDb: () => new Promise((r) => setTimeout(r, 3000)), batasMs: 100 });
  assert.deepEqual(await lambat(), { status: 'gagal', versi: '1.2.0', db: 'timeout' });
  assert.ok(Date.now() - mulai < 1000, 'jangan menunggu cekDb yang lambat: kembalikan timeout setelah batasMs');
});

test('Soal 3: DEPLOY.md lengkap', () => {
  const bagian = bagianMarkdown(baca('DEPLOY.md'));
  for (const nama of ['Prasyarat', 'Variabel lingkungan', 'Langkah deploy', 'Migrasi database', 'Backup dan restore', 'Rollback', 'Cek setelah deploy']) {
    const isi = cariBagian(bagian, nama);
    assert.ok(isi !== undefined, `DEPLOY.md belum punya bagian "## ${nama}"`);
    assert.ok(jumlahKata(isi) >= 25, `Bagian "${nama}" baru ${jumlahKata(isi)} kata, minimal 25`);
  }
  assert.match(cariBagian(bagian, 'Langkah deploy'), /```[\s\S]+?```/, 'Langkah deploy butuh blok kode berisi perintah');
  const env = cariBagian(bagian, 'Variabel lingkungan');
  assert.match(env, /DATABASE_URL/);
  assert.match(env, /NODE_ENV/);
  assert.ok(!/postgres(ql)?:\/\/[^:\s]+:[^@\s]{6,}@(?!host|db|HOST)/.test(env) || /ganti|contoh|example|xxx|<|\$\{/i.test(env), 'Jangan tulis password asli di runbook');
  assert.match(cariBagian(bagian, 'Cek setelah deploy'), /(kesehatan|health)/i, 'Cek setelah deploy harus menyebut endpoint health check');
});
