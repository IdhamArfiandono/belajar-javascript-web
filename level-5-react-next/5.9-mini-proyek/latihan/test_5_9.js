// Tes otomatis GERBANG Level 5. Jalankan dari folder ini:  node test_5_9.js
// Proyek Next.js lu ada di latihan/proyek/. Tes ini TIDAK menjalankan Next.js; yang dicek struktur, aturan, README, dan tes lu sendiri.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { siapkan, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';
import { jalankanTesProyek } from '../../_alat/jalankan-tes.js';

const { DIR, ada, baca, semuaFile } = siapkan(import.meta.url);
const P = 'proyek';
const isClient = (kode) => /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*\s*['"]use client['"]/.test(kode);
const isServerAction = (kode) => /^\s*(?:\/\/[^\n]*\n|\/\*[\s\S]*?\*\/\s*)*\s*['"]use server['"]/.test(kode);
const kodeSemua = () => ['app', 'components', 'lib'].flatMap((d) => semuaFile(`${P}/${d}`)).filter((f) => /\.(ts|tsx)$/.test(f));

test('Struktur Next.js', () => {
  const pkg = JSON.parse(baca(`${P}/package.json`));
  const dep = { ...pkg.dependencies, ...pkg.devDependencies };
  for (const d of ['next', 'react', 'zod']) assert.ok(dep[d], `package.json belum punya dependensi ${d}`);
  const layout = baca(`${P}/app/layout.tsx`);
  assert.match(layout, /<html[^>]*lang=["']id["']/, 'app/layout.tsx: <html lang="id">');
  for (const f of ['app/page.tsx', 'app/not-found.tsx', 'app/sitemap.ts', 'app/robots.ts', 'app/login/page.tsx']) assert.ok(ada(`${P}/${f}`), `${P}/${f} belum ada`);
  const app = semuaFile(`${P}/app`);
  assert.ok(app.some((f) => f.endsWith('/loading.tsx')), 'butuh minimal satu loading.tsx');
  assert.ok(app.some((f) => /\/app\/admin\/(.+\/)?page\.tsx$/.test(f)), 'butuh halaman di app/admin/');
  const detail = app.filter((f) => /\[slug\]\/page\.tsx$/.test(f));
  assert.ok(detail.length >= 1, 'butuh halaman detail dinamis app/**/[slug]/page.tsx');
  const isiDetail = detail.map((f) => tanpaKomentar(baca(f))).join('\n');
  assert.match(isiDetail, /export\s+async\s+function\s+generateMetadata/, 'halaman [slug] butuh generateMetadata');
  assert.match(isiDetail, /notFound\s*\(\s*\)/, 'halaman [slug] butuh notFound()');
  const mw = ['middleware.ts', 'proxy.ts', 'src/middleware.ts', 'src/proxy.ts'].find((n) => ada(`${P}/${n}`));
  assert.ok(mw && baca(`${P}/${mw}`).includes('/admin'), 'butuh middleware.ts / proxy.ts yang melindungi /admin');
  const aksi = kodeSemua().filter((f) => isServerAction(baca(f)));
  assert.ok(aksi.length >= 1, "butuh minimal satu file 'use server'");
  const isiAksi = aksi.map((f) => baca(f)).join('\n');
  assert.match(isiAksi, /safeParse\s*\(/, 'Server Action harus memvalidasi (safeParse)');
  assert.match(isiAksi, /revalidatePath\s*\(/, 'Server Action harus memanggil revalidatePath setelah menyimpan');
});

test('Batas server/client dan tanpa any', () => {
  for (const f of kodeSemua()) {
    const kode = baca(f);
    cekAturanTs(f, kode);
    const bersih = tanpaKomentar(kode);
    if (isClient(kode)) {
      assert.ok(!/from\s+['"][^'"]*(\/data|server-only|prisma)[^'"]*['"]/.test(bersih), `${f} (client) nggak boleh import modul data/server-only/prisma`);
    } else if (!/\/error\.tsx$/.test(f)) {
      assert.ok(!/\b(useState|useEffect)\s*[(<]/.test(bersih), `${f} memakai hook tapi bukan client component`);
      assert.ok(!/\bonClick\s*=/.test(bersih), `${f} memakai onClick tapi bukan client component`);
    }
  }
});

test('Database dan rahasia', () => {
  const skema = baca(`${P}/prisma/schema.prisma`).replace(/\/\/.*$/gm, '');
  assert.match(skema, /provider\s*=\s*"postgresql"/, 'schema.prisma: provider = "postgresql"');
  assert.match(skema, /\bslug\s+String\b[^\n]*@unique/, 'butuh field slug String @unique');
  assert.match(baca(`${P}/.env.example`), /^DATABASE_URL=/m, '.env.example butuh DATABASE_URL=');
  const gi = baca(`${P}/.gitignore`);
  assert.match(gi, /^\/?\.env\*?\/?$/m, '.gitignore harus berisi .env (atau .env*)');
  assert.match(gi, /node_modules/, '.gitignore harus berisi node_modules');
});

test('Tes lu sendiri: minimal 8 dan semuanya lulus', async () => {
  const file = semuaFile(`${P}/tes`).filter((f) => /\.test\.tsx?$/.test(f));
  assert.ok(file.length >= 1, `Belum ada tes di ${P}/tes/*.test.ts`);
  const jumlah = file.reduce((n, f) => n + (tanpaKomentar(baca(f)).match(/\b(test|it)\s*\(/g) ?? []).length, 0);
  assert.ok(jumlah >= 8, `Baru ${jumlah} tes, minimal 8`);
  const { status, teks } = await jalankanTesProyek(path.join(DIR, P));
  assert.equal(status, 0, `Tes lu gagal:\n${teks.slice(-3000)}`);
});

test('README: bagian wajib, URL demo, skor Lighthouse ≥ 90', () => {
  const readme = baca(`${P}/README.md`);
  const judul = [...readme.matchAll(/^##\s+(.+)$/gm)].map((m) => m[1].toLowerCase());
  for (const kata of ['demo', 'fitur', 'cara menjalankan', 'keputusan desain', 'lighthouse']) {
    assert.ok(judul.some((j) => j.includes(kata)), `README.md butuh bagian "## ..." yang memuat "${kata}"`);
  }
  assert.match(readme, /https:\/\/[^\s)]+/, 'README butuh URL demo https://...');
  for (const kategori of ['SEO', 'Accessibility']) {
    const m = readme.match(new RegExp(`${kategori}\\s*:\\s*(\\d+)`, 'i'));
    assert.ok(m, `README bagian Lighthouse butuh baris "${kategori}: <angka>"`);
    assert.ok(Number(m[1]) >= 90 && Number(m[1]) <= 100, `${kategori} ${m[1]}: target minimal 90`);
  }
});
