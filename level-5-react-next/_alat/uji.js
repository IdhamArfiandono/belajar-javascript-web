// Alat bantu tes Level 5. Murid nggak perlu mengubah file ini.
// Isinya: cari file jawaban, bundel file .ts/.tsx lu dengan esbuild, lalu render komponen React jadi HTML (tanpa browser).
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const LEVEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function cekInstall() {
  assert.ok(
    fs.existsSync(path.join(LEVEL, 'node_modules', 'react')) && fs.existsSync(path.join(LEVEL, 'node_modules', 'esbuild')),
    'Dependensi belum terpasang. Jalankan sekali di folder level-5-react-next:  npm install',
  );
}

function folderSementara() {
  const folder = path.join(LEVEL, '.uji-tmp', crypto.randomUUID());
  fs.mkdirSync(folder, { recursive: true });
  process.on('exit', () => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

export function siapkan(urlTes) {
  cekInstall();
  const FOLDER_INI = path.dirname(fileURLToPath(urlTes));
  const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;

  function lokasi(nama) {
    const p = path.join(DIR, nama);
    assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
    return p;
  }
  const ada = (nama) => fs.existsSync(path.join(DIR, nama));
  const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');

  /** Bundel file .ts/.tsx lu (beserta import lokalnya) lalu import hasilnya. react, react-dom, zod, next tetap dari node_modules.
   *  opsi.akarAlias: folder (relatif DIR) yang dipetakan ke '@/' (misal 'web' untuk proyek Next.js). */
  async function muat(nama, opsi = {}) {
    const masuk = lokasi(nama);
    const { build } = await import('esbuild');
    const keluar = path.join(folderSementara(), 'modul.mjs');
    try {
      await build({
        entryPoints: [masuk],
        bundle: true,
        format: 'esm',
        platform: 'node',
        target: 'node22',
        jsx: 'automatic',
        jsxDev: true,
        outfile: keluar,
        logLevel: 'silent',
        external: ['react', 'react/*', 'react-dom', 'react-dom/*', 'zod', 'zod/*', 'next', 'next/*', 'server-only'],
        alias: { '@': opsi.akarAlias ? path.join(DIR, opsi.akarAlias) : path.dirname(masuk) },
      });
    } catch (e) {
      const pesan = (e.errors ?? []).map((x) => `${x.location?.file ?? ''}:${x.location?.line ?? ''} ${x.text}`).join('\n') || e.message;
      assert.fail(`${nama} gagal dibundel (cek syntax / import):\n${pesan}`);
    }
    return import(pathToFileURL(keluar).href);
  }

  /** Daftar semua file di bawah folder (relatif terhadap DIR). */
  function semuaFile(folder) {
    const akar = path.join(DIR, folder);
    if (!fs.existsSync(akar)) return [];
    const hasil = [];
    (function jalan(d) {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (e.name === 'node_modules' || e.name === '.next' || e.name.startsWith('.uji-tmp')) continue;
        const p = path.join(d, e.name);
        if (e.isDirectory()) jalan(p);
        else hasil.push(path.relative(DIR, p).split(path.sep).join('/'));
      }
    })(akar);
    return hasil;
  }

  return { FOLDER_INI, DIR, LEVEL, lokasi, ada, baca, muat, semuaFile };
}

/** Render elemen React jadi HTML statis, sekaligus menangkap peringatan React (misal key hilang). */
export async function render(elemen) {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const peringatan = [];
  const asli = console.error;
  console.error = (...arg) => peringatan.push(arg.map(String).join(' '));
  try {
    return { html: renderToStaticMarkup(elemen), peringatan };
  } finally {
    console.error = asli;
  }
}

export async function h(komponen, props) {
  const { createElement } = await import('react');
  return createElement(komponen, props);
}

export const tanpaKomentar = (kode) => kode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
export const teks = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/\s+/g, ' ').trim();
export const hitung = (html, pola) => (html.match(pola) ?? []).length;

export function cekAturanTs(nama, kode) {
  const bersih = tanpaKomentar(kode);
  assert.ok(!/(:\s*any\b|\bas\s+any\b|<any>|\bany\[\])/.test(bersih), `${nama}: jangan pakai any.`);
  assert.ok(!/@ts-(ignore|nocheck|expect-error)/.test(kode), `${nama}: jangan menyembunyikan error tipe dengan @ts-ignore.`);
}
