// Tes otomatis Level 2 - TypeScript dasar. Jalankan dari folder ini:  node test_2_8.js
// Butuh:  npm install  di folder level-2-web-frontend.
// File yang dites: jawaban_1.ts, jawaban_2.ts, dan folder dashboard-cabang-ts/ (hasil migrasi proyek 2.7).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { transformSync } from 'esbuild';
import { JSDOM } from 'jsdom';
import { ujiDashboard } from '../../2.7-mini-proyek/latihan/uji_dashboard.js';

const FOLDER_INI = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;
const require = createRequire(import.meta.url);
const TSC = path.join(path.dirname(require.resolve('typescript/package.json')), 'bin', 'tsc');
const OPSI = ['--noEmit', '--ignoreConfig', '--strict', '--target', 'es2022', '--module', 'esnext', '--moduleResolution', 'bundler', '--lib', 'es2022,dom,dom.iterable', '--skipLibCheck'];

function lokasi(nama) {
  const p = path.join(DIR, nama);
  assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
  return p;
}
const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');

function periksaTipe(berkas, cwd) {
  const hasil = spawnSync(process.execPath, [TSC, ...OPSI, ...berkas], { encoding: 'utf8', cwd, timeout: 120000 });
  return { status: hasil.status, teks: `${hasil.stdout}${hasil.stderr}`.trim() };
}

function cekAturan(nama, kode) {
  const bersih = kode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.ok(!/(:\s*any\b|\bas\s+any\b|<any>|\bany\[\])/.test(bersih), `${nama}: jangan pakai any. Pakai tipe yang tepat, atau unknown kalau memang belum diketahui.`);
  assert.ok(!/@ts-(ignore|nocheck|expect-error)/.test(kode), `${nama}: jangan menyembunyikan error tipe dengan @ts-ignore / @ts-nocheck.`);
}

// Salin jawaban + file uji tipe ke folder sementara, lalu kompilasi pakai tsc --strict
function ujiTipe(namaJawaban, kodeUji) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'tipe28-'));
  fs.copyFileSync(lokasi(namaJawaban), path.join(folder, namaJawaban));
  fs.writeFileSync(path.join(folder, 'tes_tipe.ts'), kodeUji);
  const { status, teks } = periksaTipe([namaJawaban, 'tes_tipe.ts'], folder);
  assert.equal(
    status,
    0,
    `Ada masalah tipe:\n${teks}\n\nCatatan: "Unused '@ts-expect-error' directive" di tes_tipe.ts artinya tipe lu terlalu longgar (kode yang seharusnya error malah lolos).`,
  );
}

// Jalankan TypeScript lu: hapus tipenya (esbuild), tulis ke file sementara, lalu import
async function muatTs(nama) {
  const { code } = transformSync(baca(nama), { loader: 'ts', format: 'esm', target: 'es2022' });
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'jalan28-'));
  const berkas = path.join(folder, nama.replace(/\.ts$/, '.mjs'));
  fs.writeFileSync(berkas, code);
  return import(pathToFileURL(berkas).href);
}

const TES_TIPE_1 = `
import { hitungCapaian, hitungStatus, cariCabang, type Cabang, type StatusCabang } from './jawaban_1';

const c: Cabang = { kode: 'JKT-01', nama: 'Jakarta Pusat', kota: 'Jakarta', omzet: 90, target: 100 };
const rasio: number = hitungCapaian(c);
const status: StatusCabang = hitungStatus(c);
const ketemu = cariCabang([c], 'JKT-01');
if (ketemu) {
  const nama: string = ketemu.nama;
  console.log(nama);
}

// @ts-expect-error target wajib ada di Cabang
const kurang: Cabang = { kode: 'X', nama: 'Y', kota: 'Z', omzet: 1 };
// @ts-expect-error 'biru' bukan StatusCabang
const warna: StatusCabang = 'biru';
// @ts-expect-error hitungCapaian menerima Cabang, bukan string
hitungCapaian('abc');
// @ts-expect-error cariCabang bisa mengembalikan undefined, harus dicek dulu
ketemu.nama;
// @ts-expect-error kode harus string
cariCabang([c], 5);

console.log(rasio, status, kurang, warna);
`;

const TES_TIPE_2 = `
import { bungkus, ambilPesan, kelompokkan, type Hasil } from './jawaban_2';

const h = bungkus(() => 42);
if (h.ok) {
  const n: number = h.data;
  console.log(n);
} else {
  const pesan: string = h.error;
  console.log(pesan);
}
const teks: string = ambilPesan(h);
const grup: Record<string, number[]> = kelompokkan([1, 2, 3], (n) => (n % 2 === 0 ? 'genap' : 'ganjil'));
const contoh: Hasil<string> = { ok: true, data: 'a' };

// @ts-expect-error data hanya ada kalau ok === true (perlu narrowing)
h.data;
// @ts-expect-error hasilnya Record<string, number[]>, bukan string[]
const salah: Record<string, string[]> = kelompokkan([1, 2, 3], (n) => String(n));
// @ts-expect-error fungsi kunci harus mengembalikan string
kelompokkan([1, 2, 3], (n) => n);
// @ts-expect-error ok: true wajib punya data bertipe string
const buruk: Hasil<string> = { ok: true, data: 1 };

console.log(teks, grup, contoh, salah, buruk);
`;

test('Soal 1: tanpa any dan tanpa @ts-ignore', () => {
  cekAturan('jawaban_1.ts', baca('jawaban_1.ts'));
});

test('Soal 1: tipe lolos tsc --strict dan cukup ketat', () => {
  ujiTipe('jawaban_1.ts', TES_TIPE_1);
});

test('Soal 1: logikanya benar (batas 90% dan 70%)', async () => {
  const { hitungCapaian, hitungStatus, cariCabang } = await muatTs('jawaban_1.ts');
  const buat = (omzet) => ({ kode: 'K', nama: 'N', kota: 'Z', omzet, target: 100 });
  assert.equal(hitungCapaian(buat(90)), 0.9);
  for (const [omzet, status] of [[120, 'hijau'], [90, 'hijau'], [89.9, 'kuning'], [70, 'kuning'], [69.9, 'merah'], [0, 'merah']]) {
    assert.equal(hitungStatus(buat(omzet)), status, `omzet ${omzet} dari target 100 harusnya ${status}`);
  }
  const daftar = [{ ...buat(1), kode: 'A' }, { ...buat(2), kode: 'B' }];
  assert.equal(cariCabang(daftar, 'B')?.omzet, 2);
  assert.equal(cariCabang(daftar, 'Z'), undefined);
});

test('Soal 2: tanpa any dan tanpa @ts-ignore', () => {
  cekAturan('jawaban_2.ts', baca('jawaban_2.ts'));
});

test('Soal 2: union, narrowing, dan generics lolos tsc --strict dan cukup ketat', () => {
  ujiTipe('jawaban_2.ts', TES_TIPE_2);
});

test('Soal 2: logikanya benar', async () => {
  const { bungkus, ambilPesan, kelompokkan } = await muatTs('jawaban_2.ts');
  assert.deepEqual(bungkus(() => 42), { ok: true, data: 42 });
  assert.deepEqual(bungkus(() => { throw new Error('boom'); }), { ok: false, error: 'boom' });
  assert.deepEqual(bungkus(() => { throw 'teks biasa'; }), { ok: false, error: 'teks biasa' });
  assert.equal(ambilPesan({ ok: true, data: 1 }), 'OK');
  assert.equal(ambilPesan({ ok: false, error: 'gagal' }), 'Error: gagal');
  assert.deepEqual(kelompokkan([1, 2, 3, 4, 5], (n) => (n % 2 === 0 ? 'genap' : 'ganjil')), { ganjil: [1, 3, 5], genap: [2, 4] });
  assert.deepEqual(kelompokkan([], () => 'x'), {});
});

function semuaTs(folder) {
  if (!fs.existsSync(folder)) return [];
  return fs.readdirSync(folder, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(folder, e.name);
    if (e.isDirectory()) return semuaTs(p);
    return e.name.endsWith('.ts') && !e.name.endsWith('.d.ts') ? [p] : [];
  });
}

test('Migrasi: dashboard-cabang-ts memakai tsconfig strict, entry .ts, tanpa any, dan lolos tsc --strict', () => {
  const folder = path.join(DIR, 'dashboard-cabang-ts');
  assert.ok(fs.existsSync(path.join(folder, 'tsconfig.json')), 'dashboard-cabang-ts/tsconfig.json belum ada (buat dengan: npx tsc --init)');
  const tsconfig = fs.readFileSync(path.join(folder, 'tsconfig.json'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  assert.match(tsconfig, /"strict"\s*:\s*true/, 'tsconfig.json harus punya "strict": true');
  assert.ok(fs.existsSync(path.join(folder, 'index.html')), 'dashboard-cabang-ts/index.html belum ada');
  const src = new JSDOM(fs.readFileSync(path.join(folder, 'index.html'), 'utf8')).window.document.querySelector('script[type="module"][src]')?.getAttribute('src') ?? '';
  assert.match(src, /\.ts$/, 'index.html harus memuat entry TypeScript, misal /src/main.ts');
  const berkas = semuaTs(path.join(folder, 'src'));
  assert.ok(berkas.length >= 2, 'Pecah kode jadi minimal 2 file .ts di src/ (misal main.ts dan hitung.ts)');
  for (const b of berkas) cekAturan(path.relative(folder, b), fs.readFileSync(b, 'utf8'));
  const { status, teks } = periksaTipe(berkas, folder);
  assert.equal(status, 0, `tsc --strict menemukan error di dashboard-cabang-ts:\n${teks}`);
});

ujiDashboard(path.join(DIR, 'dashboard-cabang-ts'), '[TS] ');
