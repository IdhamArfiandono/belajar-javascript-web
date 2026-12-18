// Alat bantu tes Level 7. Murid nggak perlu mengubah file ini.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export function siapkan(urlTes) {
  const [mayor, minor] = process.versions.node.split('.').map(Number);
  assert.ok(mayor > 22 || (mayor === 22 && minor >= 18), `Level 7 butuh Node.js 22.18 ke atas (lu pakai ${process.versions.node})`);
  const FOLDER_INI = path.dirname(fileURLToPath(urlTes));
  const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;
  function lokasi(nama) {
    const p = path.join(DIR, nama);
    assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
    return p;
  }
  const ada = (nama) => fs.existsSync(path.join(DIR, nama));
  const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');
  const muat = async (nama) => {
    try {
      return await import(pathToFileURL(lokasi(nama)).href);
    } catch (e) {
      assert.fail(`${nama} gagal dimuat: ${e.message}\n(Ingat aturan Level 4: import lokal pakai akhiran .ts, tipe pakai "import type")`);
    }
  };
  return { FOLDER_INI, DIR, lokasi, ada, baca, muat };
}

/** Pecah markdown jadi { 'Judul bagian': 'isi' } berdasarkan judul ## */
export function bagianMarkdown(teks) {
  const hasil = {};
  let sekarang = null;
  for (const baris of teks.split(/\r?\n/)) {
    const m = baris.match(/^##\s+(.+?)\s*$/);
    if (m) {
      sekarang = m[1].trim();
      hasil[sekarang] = '';
    } else if (sekarang) hasil[sekarang] += `${baris}\n`;
  }
  return hasil;
}

export const jumlahKata = (teks) => teks.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter((k) => /[\p{L}\p{N}]/u.test(k)).length;

/** Cari bagian yang judulnya memuat kata kunci (nggak peka huruf besar/kecil). */
export function cariBagian(bagian, kunci) {
  const nama = Object.keys(bagian).find((j) => j.toLowerCase().includes(kunci.toLowerCase()));
  return nama === undefined ? undefined : bagian[nama];
}

export function cekAturanTs(nama, kode) {
  const bersih = kode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  assert.ok(!/(:\s*any\b|\bas\s+any\b|<any>|\bany\[\])/.test(bersih), `${nama}: jangan pakai any.`);
}
