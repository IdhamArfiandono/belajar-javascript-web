// Tes otomatis Level 3. Jalankan dari folder ini:  node test_3_2.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
// Catatan: tes ini menjalankan tes buatan lu (tes_format_rupiah.js) ke beberapa versi kode.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const FOLDER_INI = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;

function lokasi(nama) {
  const p = path.join(DIR, nama);
  assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
  return p;
}
const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');

// Kode benar (rahasia kecil: jangan dicontek, tulis versi lu sendiri di Soal 3)
const BENAR = `
export function formatRupiah(nominal, opsi = {}) {
  if (typeof nominal !== 'number' || !Number.isInteger(nominal)) throw new TypeError('Nominal harus bilangan bulat');
  const tanda = nominal < 0 ? '-' : '';
  const abs = Math.abs(nominal);
  if (opsi.singkat) {
    for (const [batas, akhiran] of [[1e9, 'M'], [1e6, 'jt'], [1e3, 'rb']]) {
      if (abs >= batas) {
        const persepuluh = Math.floor((abs * 10) / batas);
        const utuh = Math.floor(persepuluh / 10);
        const desimal = persepuluh % 10;
        return tanda + 'Rp ' + utuh + (desimal ? ',' + desimal : '') + ' ' + akhiran;
      }
    }
  }
  const angka = String(abs).replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.');
  return tanda + 'Rp ' + angka;
}
`;

const MUTAN = [
  ['minus ditaruh setelah "Rp"', "return tanda + 'Rp ' + angka;", "return 'Rp ' + tanda + angka;", 'format negatif normal, misal -25000'],
  ['bilangan desimal diterima', '!Number.isInteger(nominal)', 'Number.isNaN(nominal)', 'input desimal (misal 1.5) harus melempar TypeError'],
  ['batas singkatan pakai > bukan >=', 'if (abs >= batas)', 'if (abs > batas)', 'nilai TEPAT di batas singkatan (misal 1000000 dengan singkat)'],
  ['singkatan dibulatkan, bukan dipotong', 'Math.floor((abs * 10) / batas)', 'Math.round((abs * 10) / batas)', 'angka yang hasilnya beda kalau dibulatkan (misal 1590000 → 1,5 jt, bukan 1,6 jt)'],
  ['pemisah ribuan pakai koma', "'.');", "',');", 'pemisah ribuan harus titik'],
  ['nol dianggap negatif', "nominal < 0 ? '-'", "nominal <= 0 ? '-'", 'nominal 0'],
  ['",0" tidak dihilangkan', "(desimal ? ',' + desimal : '')", "(',' + desimal)", 'singkatan bulat (misal 2000000000 → "Rp 2 M")'],
];

function tulisModul(kode) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'uji32-'));
  const file = path.join(folder, 'impl.mjs');
  fs.writeFileSync(file, kode);
  return pathToFileURL(file).href;
}

function jalankanTesMurid(urlImpl) {
  const env = { ...process.env, IMPL_RUPIAH: urlImpl };
  delete env.NODE_TEST_CONTEXT;
  const hasil = spawnSync(process.execPath, ['--test', '--test-reporter=spec', lokasi('tes_format_rupiah.js')], {
    cwd: DIR,
    encoding: 'utf8',
    timeout: 60000,
    env,
  });
  return { lulus: hasil.status === 0, teks: `${hasil.stdout}${hasil.stderr}` };
}

test('Soal 1: prompt_1.md punya empat bagian R-C-I-E yang terisi', () => {
  const isi = baca('prompt_1.md');
  const bagian = {};
  let sekarang = null;
  for (const baris of isi.split(/\r?\n/)) {
    const judul = baris.match(/^##\s+(.+?)\s*$/);
    if (judul) {
      sekarang = judul[1].trim();
      bagian[sekarang] = '';
    } else if (sekarang) {
      bagian[sekarang] += `${baris}\n`;
    }
  }
  for (const nama of ['Role', 'Context', 'Instruction', 'Example']) {
    assert.ok(nama in bagian, `Judul "## ${nama}" belum ada di prompt_1.md`);
    const kata = bagian[nama].replace(/```/g, ' ').split(/\s+/).filter(Boolean).length;
    assert.ok(kata >= 10, `Bagian ${nama} baru ${kata} kata, minimal 10`);
  }
  assert.match(bagian.Example, /```[\s\S]+?```/, 'Bagian Example wajib punya blok kode berisi contoh input → output');
  assert.match(bagian.Example, /singkat/, 'Example wajib punya contoh dengan opsi singkat');
  assert.match(bagian.Example, /TypeError|error|lempar|throw/i, 'Example wajib punya contoh kasus error');
});

test('Soal 2: tes_format_rupiah.js punya minimal 6 tes dan memakai IMPL_RUPIAH', () => {
  const kode = baca('tes_format_rupiah.js');
  const jumlah = (kode.match(/\btest\s*\(/g) ?? []).length;
  assert.ok(jumlah >= 6, `Baru ada ${jumlah} test(...), minimal 6`);
  assert.match(kode, /process\.env\.IMPL_RUPIAH/, 'Import formatRupiah lewat process.env.IMPL_RUPIAH (lihat soal.md)');
});

test('Soal 2: tes lu LULUS di kode yang benar', () => {
  const { lulus, teks } = jalankanTesMurid(tulisModul(BENAR));
  assert.ok(lulus, `Ada tes lu yang gagal padahal kodenya benar. Cek lagi spec-nya:\n${teks.slice(-3000)}`);
});

for (const [nama, cari, ganti, petunjuk] of MUTAN) {
  test(`Soal 2: tes lu menangkap mutan "${nama}"`, () => {
    assert.ok(BENAR.includes(cari), `mutan ${nama} tidak valid (laporkan ke maintainer)`);
    const { lulus } = jalankanTesMurid(tulisModul(BENAR.replace(cari, ganti)));
    assert.ok(!lulus, `Mutan "${nama}" lolos semua tes lu. Tambahkan tes untuk: ${petunjuk}`);
  });
}

test('Soal 3: format_rupiah.js lulus tes tersembunyi', async () => {
  const { formatRupiah } = await import(pathToFileURL(lokasi('format_rupiah.js')).href);
  assert.equal(typeof formatRupiah, 'function', 'export bernama formatRupiah belum ada');
  const kasus = [
    [1500000, undefined, 'Rp 1.500.000'], [0, undefined, 'Rp 0'], [999, undefined, 'Rp 999'], [1000, undefined, 'Rp 1.000'],
    [-25000, undefined, '-Rp 25.000'], [1234567890, undefined, 'Rp 1.234.567.890'],
    [1590000, { singkat: true }, 'Rp 1,5 jt'], [2000000000, { singkat: true }, 'Rp 2 M'], [25000, { singkat: true }, 'Rp 25 rb'],
    [999999, { singkat: true }, 'Rp 999,9 rb'], [1000000, { singkat: true }, 'Rp 1 jt'], [-1500000, { singkat: true }, '-Rp 1,5 jt'],
    [500, { singkat: true }, 'Rp 500'], [1000, { singkat: true }, 'Rp 1 rb'], [1500000000000, { singkat: true }, 'Rp 1500 M'],
    [1500000, { singkat: false }, 'Rp 1.500.000'],
  ];
  for (const [n, opsi, harap] of kasus) {
    assert.equal(formatRupiah(n, opsi), harap, `formatRupiah(${n}${opsi ? `, ${JSON.stringify(opsi)}` : ''})`);
  }
  for (const salah of [1.5, NaN, Infinity, '1000', null]) {
    assert.throws(() => formatRupiah(salah), { name: 'TypeError', message: 'Nominal harus bilangan bulat' }, `formatRupiah(${String(salah)}) harus melempar TypeError`);
  }
});
