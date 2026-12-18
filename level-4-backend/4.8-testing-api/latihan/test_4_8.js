// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_8.js
// Tes ini menjalankan tes buatan lu (tugas.test.ts) ke app yang benar dan ke 8 mutan.
// Butuh sekitar 10-20 detik. ✔ = lulus, ✖ = gagal.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { siapkan, folderSementara, tanpaKomentar } from '../../_alat/uji.js';

const { FOLDER_INI, akar, baca, lokasi } = siapkan(import.meta.url);
const ASLI = fs.readFileSync(path.join(FOLDER_INI, 'app.ts'), 'utf8');

const MUTAN = [
  ['GET menampilkan tugas semua orang', 'const milik = tugas.filter((t) => t.pemilikId === res.locals.pemilikId);', 'const milik = tugas;', 'user B nggak boleh melihat tugas user A di GET /api/tugas'],
  [
    'PATCH tugas orang lain diizinkan',
    'const item = cariMilik(req, res);\n    if (!item) return;\n    const { judul, selesai }',
    "const item = tugas.find((t) => String(t.id) === req.params.id);\n    if (!item) return res.status(404).json({ error: 'x' });\n    const { judul, selesai }",
    'user B mengubah tugas user A harus 404, dan tugas A nggak berubah',
  ],
  [
    'DELETE tugas orang lain diizinkan',
    'const item = cariMilik(req, res);\n    if (!item) return;\n    tugas.splice',
    "const item = tugas.find((t) => String(t.id) === req.params.id);\n    if (!item) return res.status(404).json({ error: 'x' });\n    tugas.splice",
    'user B menghapus tugas user A harus 404, dan tugas A masih ada',
  ],
  [
    'tanpa token dianggap user 1',
    "if (id === undefined) return res.status(401).json({ error: 'Silakan login dulu' });\n    res.locals.pemilikId = id;",
    'res.locals.pemilikId = id ?? 1;',
    'request tanpa token (atau token palsu) harus 401',
  ],
  ['POST membalas 200', 'res.status(201).json(baru)', 'res.status(200).json(baru)', 'status POST yang sukses harus 201'],
  ['judul kosong diterima', 'x.trim().length >= 1', 'x.length >= 0', 'judul kosong atau spasi saja harus 400'],
  ['judul 101 karakter lolos', 'x.trim().length <= 100', 'x.trim().length <= 101', 'judul tepat 100 karakter boleh, 101 ditolak'],
  ['filter selesai terbalik', "t.selesai === (selesai === 'true')", "t.selesai !== (selesai === 'true')", 'filter ?selesai=true / ?selesai=false'],
];

function tulisApp(kode) {
  const folder = folderSementara();
  const file = path.join(folder, 'app.ts');
  fs.writeFileSync(file, kode);
  return pathToFileURL(file).href;
}

function jalankanTesMurid(kodeApp) {
  lokasi('tugas.test.ts');
  const env = { ...process.env, APP_UJI: tulisApp(kodeApp) };
  delete env.NODE_TEST_CONTEXT;
  const hasil = spawnSync(process.execPath, ['--test', '--test-reporter=spec', path.join(akar, 'tugas.test.ts')], {
    cwd: akar,
    encoding: 'utf8',
    timeout: 120000,
    env,
  });
  return { lulus: hasil.status === 0, teks: `${hasil.stdout ?? ''}${hasil.stderr ?? ''}` };
}

test('tugas.test.ts: minimal 10 tes dan memakai APP_UJI', () => {
  const kode = tanpaKomentar(baca('tugas.test.ts'));
  const jumlah = (kode.match(/\b(test|it)\s*\(/g) ?? []).length;
  assert.ok(jumlah >= 10, `Baru ada ${jumlah} tes, minimal 10`);
  assert.match(kode, /process\.env\.APP_UJI/, "Import app lewat process.env.APP_UJI ?? './app.ts' (lihat soal.md)");
});

test('Tes lu LULUS di app yang benar', () => {
  const { lulus, teks } = jalankanTesMurid(ASLI);
  assert.ok(lulus, `Ada tes lu yang gagal di app yang benar. Mungkin tes lu salah paham perilakunya:\n${teks.slice(-3500)}`);
});

for (const [nama, cari, ganti, petunjuk] of MUTAN) {
  test(`Tes lu menangkap mutan: ${nama}`, () => {
    assert.ok(ASLI.includes(cari), `mutan "${nama}" tidak bisa dibuat. app.ts jangan diedit`);
    const { lulus } = jalankanTesMurid(ASLI.replace(cari, ganti));
    assert.ok(!lulus, `Mutan "${nama}" lolos semua tes lu. Tambahkan tes: ${petunjuk}`);
  });
}
