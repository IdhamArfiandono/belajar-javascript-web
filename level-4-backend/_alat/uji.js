// Alat bantu tes Level 4. Murid nggak perlu mengubah file ini.
// Isinya: cari file jawaban, muat file .ts lu, nyalakan app Express di port acak, dan kirim request HTTP.
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const LEVEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function cekNode() {
  const [mayor, minor] = process.versions.node.split('.').map(Number);
  assert.ok(
    mayor > 22 || (mayor === 22 && minor >= 18),
    `Level 4 butuh Node.js 22.18 ke atas (lu pakai ${process.versions.node}). Install versi LTS terbaru dari nodejs.org`,
  );
}

function cekInstall() {
  assert.ok(
    fs.existsSync(path.join(LEVEL, 'node_modules', 'express')),
    'Dependensi belum terpasang. Jalankan sekali di folder level-4-backend:  npm install',
  );
}

function salinFolder(dari, ke) {
  fs.mkdirSync(ke, { recursive: true });
  for (const e of fs.readdirSync(dari, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name.startsWith('.uji-tmp')) continue;
    const a = path.join(dari, e.name);
    const b = path.join(ke, e.name);
    if (e.isDirectory()) salinFolder(a, b);
    else fs.copyFileSync(a, b);
  }
}

/**
 * Siapkan alat untuk satu file tes.
 * DIR = folder jawaban: dari variabel JAWABAN_DIR, atau folder latihan tempat tes berada.
 */
export function siapkan(urlTes, { butuhInstall = true } = {}) {
  cekNode();
  if (butuhInstall) cekInstall();
  const FOLDER_INI = path.dirname(fileURLToPath(urlTes));
  const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;

  // Kalau folder jawaban ada di luar level-4-backend (misal _maintainer), salin dulu ke dalam
  // supaya import 'express' / 'zod' ketemu di level-4-backend/node_modules.
  let akar = DIR;
  const relatif = path.relative(LEVEL, DIR);
  if (relatif.startsWith('..') || path.isAbsolute(relatif)) {
    akar = path.join(LEVEL, '.uji-tmp', crypto.randomUUID());
    if (fs.existsSync(DIR)) salinFolder(DIR, akar);
    const sementara = akar;
    process.on('exit', () => fs.rmSync(sementara, { recursive: true, force: true }));
  }

  function lokasi(nama) {
    const p = path.join(DIR, nama);
    assert.ok(fs.existsSync(p), `File ${nama} belum ada di folder ${DIR}`);
    return p;
  }
  const baca = (nama) => fs.readFileSync(lokasi(nama), 'utf8');
  async function muat(nama) {
    lokasi(nama);
    try {
      return await import(pathToFileURL(path.join(akar, nama)).href);
    } catch (e) {
      assert.fail(`${nama} gagal dimuat: ${e.message}\n(Ingat: import file lokal wajib pakai akhiran .ts, dan import tipe pakai "import type")`);
    }
  }
  return { FOLDER_INI, DIR, LEVEL, akar, lokasi, baca, muat };
}

/** Folder sementara DI DALAM level-4-backend (supaya import 'express' ketemu). Dihapus otomatis. */
export function folderSementara() {
  const folder = path.join(LEVEL, '.uji-tmp', crypto.randomUUID());
  fs.mkdirSync(folder, { recursive: true });
  process.on('exit', () => fs.rmSync(folder, { recursive: true, force: true }));
  return folder;
}

/** Nyalakan app (Express app atau handler (req, res)) di port acak. */
export async function nyalakan(app) {
  assert.equal(typeof app, 'function', 'Yang dikembalikan harus app Express (hasil express())');
  const server = http.createServer(app);
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const { port } = server.address();
  return {
    url: `http://127.0.0.1:${port}`,
    tutup: () => new Promise((r) => { server.closeAllConnections?.(); server.close(() => r()); }),
  };
}

/** Klien HTTP kecil yang ingat cookie, mirip browser. */
export function klien(url) {
  const kue = new Map();
  async function minta(metode, jalur, { body, headers = {}, token, mentah } = {}) {
    const h = { ...headers };
    if (token) h.authorization = `Bearer ${token}`;
    if (kue.size && !('cookie' in h)) h.cookie = [...kue].map(([k, v]) => `${k}=${v}`).join('; ');
    let isi;
    if (mentah !== undefined) isi = mentah;
    else if (body !== undefined) {
      isi = JSON.stringify(body);
      h['content-type'] ??= 'application/json';
    }
    const res = await fetch(url + jalur, { method: metode, headers: h, body: isi, redirect: 'manual' });
    for (const baris of res.headers.getSetCookie?.() ?? []) {
      const [pasangan, ...atribut] = baris.split(';');
      const i = pasangan.indexOf('=');
      const nama = pasangan.slice(0, i).trim();
      const nilai = pasangan.slice(i + 1).trim();
      const kadaluarsa = atribut.some((a) => /^\s*max-age=0\s*$/i.test(a) || /^\s*expires=thu, 01 jan 1970/i.test(a));
      if (kadaluarsa || nilai === '') kue.delete(nama);
      else kue.set(nama, nilai);
    }
    const teks = await res.text();
    let json;
    try { json = teks ? JSON.parse(teks) : undefined; } catch { json = undefined; }
    return { status: res.status, headers: res.headers, body: json, teks, setCookie: res.headers.getSetCookie?.() ?? [] };
  }
  return {
    kue,
    get: (j, o) => minta('GET', j, o),
    post: (j, b, o = {}) => minta('POST', j, { ...o, body: b }),
    put: (j, b, o = {}) => minta('PUT', j, { ...o, body: b }),
    patch: (j, b, o = {}) => minta('PATCH', j, { ...o, body: b }),
    delete: (j, o) => minta('DELETE', j, o),
    minta,
  };
}

/** Nyalakan app, jalankan fn(klien), lalu matikan lagi (walau fn gagal). */
export async function denganServer(app, fn) {
  const { url, tutup } = await nyalakan(app);
  try {
    return await fn(klien(url), url);
  } finally {
    await tutup();
  }
}

export const tanpaKomentar = (kode) => kode.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');

/** Aturan TypeScript di Level 4: tanpa any, tanpa @ts-ignore. */
export function cekAturanTs(nama, kode) {
  const bersih = tanpaKomentar(kode);
  assert.ok(!/(:\s*any\b|\bas\s+any\b|<any>|\bany\[\])/.test(bersih), `${nama}: jangan pakai any. Pakai tipe yang tepat, atau unknown.`);
  assert.ok(!/@ts-(ignore|nocheck|expect-error)/.test(kode), `${nama}: jangan menyembunyikan error tipe dengan @ts-ignore.`);
}
