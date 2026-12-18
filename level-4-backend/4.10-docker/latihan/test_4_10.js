// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_10.js
// Tes ini MEMBACA Dockerfile, .dockerignore, compose.yaml, dan .env.example. Docker nggak dijalankan.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'yaml';
import { siapkan } from '../../_alat/uji.js';

const { DIR, baca } = siapkan(import.meta.url);

function instruksi() {
  const teks = baca('Dockerfile').replace(/\\\r?\n/g, ' ');
  return teks
    .split(/\r?\n/)
    .map((b) => b.trim())
    .filter((b) => b && !b.startsWith('#'))
    .map((b) => {
      const [perintah, ...sisa] = b.split(/\s+/);
      return { perintah: perintah.toUpperCase(), isi: sisa.join(' '), baris: b };
    });
}

function bacaCompose() {
  const nama = ['compose.yaml', 'compose.yml', 'docker-compose.yml', 'docker-compose.yaml'].find((n) => fs.existsSync(path.join(DIR, n)));
  assert.ok(nama, 'compose.yaml belum ada');
  try {
    return parse(baca(nama));
  } catch (e) {
    assert.fail(`${nama} bukan YAML valid: ${e.message}`);
  }
}

const daftarEnv = (env) => (Array.isArray(env) ? Object.fromEntries(env.map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; })) : env ?? {});

test('Dockerfile: base image, urutan COPY, npm ci', () => {
  const ins = instruksi();
  const from = ins.filter((i) => i.perintah === 'FROM');
  assert.ok(from.length >= 1, 'Dockerfile belum punya FROM');
  const terakhir = from.at(-1).isi.split(/\s+/)[0];
  assert.match(terakhir, /^node:/, 'Tahap terakhir harus berbasis image node:<versi>');
  assert.ok(/^node:[^:\s]+$/.test(terakhir) && !/:latest$/.test(terakhir), `Tulis versi image dengan jelas (misal node:22-alpine), bukan "${terakhir}"`);
  assert.ok(ins.some((i) => i.perintah === 'WORKDIR'), 'WORKDIR belum ada');
  assert.ok(ins.some((i) => i.perintah === 'ENV' && /NODE_ENV[= ]\s*"?production/.test(i.isi)), 'ENV NODE_ENV=production belum ada');
  const iPkg = ins.findIndex((i) => i.perintah === 'COPY' && /package(\*|\.json)/.test(i.isi));
  const iSemua = ins.findIndex((i) => i.perintah === 'COPY' && /^(--\S+\s+)*\.\s+\.\/?$/.test(i.isi));
  assert.ok(iPkg >= 0, 'COPY package.json (dan package-lock.json) belum ada');
  assert.ok(iSemua >= 0, 'COPY . . belum ada');
  assert.ok(iPkg < iSemua, 'COPY package.json harus SEBELUM COPY . . supaya layer install di-cache');
  const iCi = ins.findIndex((i) => i.perintah === 'RUN' && /\bnpm\s+ci\b/.test(i.isi));
  assert.ok(iCi >= 0, 'Install dependensi pakai npm ci');
  assert.ok(iPkg < iCi && iCi < iSemua, 'Urutan yang benar: COPY package*.json → RUN npm ci → COPY . .');
  assert.ok(!ins.some((i) => i.perintah === 'RUN' && /\bnpm\s+install\b/.test(i.isi)), 'Jangan pakai npm install di Dockerfile, pakai npm ci');
});

test('Dockerfile: non-root, EXPOSE, CMD array, tanpa rahasia', () => {
  const ins = instruksi();
  const iUser = ins.findIndex((i) => i.perintah === 'USER' && i.isi.trim() !== 'root' && i.isi.trim() !== '0');
  const iCmd = ins.findIndex((i) => i.perintah === 'CMD');
  assert.ok(iCmd >= 0, 'CMD belum ada');
  assert.ok(iUser >= 0 && iUser < iCmd, 'Tambahkan USER node sebelum CMD (jangan jalan sebagai root)');
  assert.ok(ins.some((i) => i.perintah === 'EXPOSE' && /\d+/.test(i.isi)), 'EXPOSE <port> belum ada');
  let cmd;
  try {
    cmd = JSON.parse(ins[iCmd].isi);
  } catch {
    assert.fail('CMD harus bentuk array JSON, misal CMD ["node", "server.ts"]');
  }
  assert.ok(Array.isArray(cmd) && cmd.length >= 2, 'CMD harus bentuk array, misal CMD ["node", "server.ts"]');
  for (const i of ins.filter((x) => x.perintah === 'ENV' || x.perintah === 'ARG')) {
    assert.ok(!/(PASSWORD|SECRET|TOKEN|KEY|DATABASE_URL)/i.test(i.isi), `Rahasia jangan ditulis di Dockerfile: "${i.baris}"`);
  }
});

test('.dockerignore', () => {
  const isi = baca('.dockerignore').split(/\r?\n/).map((b) => b.trim().replace(/^\/|\/$/g, ''));
  for (const wajib of ['node_modules', '.env', '.git']) {
    assert.ok(isi.includes(wajib), `.dockerignore belum berisi ${wajib}`);
  }
});

test('compose: service db (image, password, volume, healthcheck)', () => {
  const c = bacaCompose();
  const db = c?.services?.db;
  assert.ok(db, 'service "db" belum ada di compose.yaml');
  assert.match(String(db.image ?? ''), /^postgres:[^:\s]+$/, 'db.image harus postgres:<versi>');
  assert.ok(!/:latest$/.test(db.image), 'Jangan pakai postgres:latest');
  const env = daftarEnv(db.environment);
  assert.ok('POSTGRES_PASSWORD' in env, 'db butuh POSTGRES_PASSWORD');
  assert.match(String(env.POSTGRES_PASSWORD), /\$\{[A-Z_]+[^}]*\}/, 'POSTGRES_PASSWORD harus dari variabel, misal ${POSTGRES_PASSWORD}, bukan ditulis langsung');
  const vol = (db.volumes ?? []).map((v) => (typeof v === 'string' ? v : `${v.source}:${v.target}`));
  const bernama = vol.find((v) => /^[A-Za-z0-9_-]+:\/var\/lib\/postgresql/.test(v));
  assert.ok(bernama, 'db butuh volume bernama ke folder data PostgreSQL, misal data-db:/var/lib/postgresql/data');
  const namaVol = bernama.split(':')[0];
  assert.ok(c.volumes && namaVol in c.volumes, `Volume "${namaVol}" harus dideklarasikan di bagian volumes: paling bawah`);
  const hc = db.healthcheck?.test;
  assert.ok(hc && JSON.stringify(hc).includes('pg_isready'), 'db butuh healthcheck dengan pg_isready');
});

test('compose: service app (build, ports, depends_on healthy, DATABASE_URL ke db)', () => {
  const c = bacaCompose();
  const [nama, app] = Object.entries(c.services ?? {}).find(([, s]) => s.build) ?? [];
  assert.ok(app, 'Belum ada service app dengan build: .');
  assert.ok(app.ports?.length >= 1, `${nama} butuh ports, misal "3000:3000"`);
  const dep = app.depends_on;
  assert.ok(dep && !Array.isArray(dep) && dep.db?.condition === 'service_healthy', `${nama}.depends_on.db.condition harus service_healthy (bukan sekadar daftar)`);
  const env = daftarEnv(app.environment);
  let url = env.DATABASE_URL;
  if (url === undefined && app.env_file) url = '(dari env_file)';
  assert.ok(url, `${nama} butuh DATABASE_URL (di environment)`);
  if (url !== '(dari env_file)') {
    assert.match(url, /@db(:\d+)?\//, 'DATABASE_URL harus menunjuk host "db" (nama service), bukan localhost');
    assert.ok(!/localhost|127\.0\.0\.1/.test(url), 'Di dalam container, localhost = container itu sendiri. Pakai host "db"');
    assert.match(url, /\$\{[A-Z_]+[^}]*\}/, 'Password di DATABASE_URL juga harus dari variabel');
  }
});

test('.env.example', () => {
  assert.match(baca('.env.example'), /^POSTGRES_PASSWORD=.+/m, '.env.example butuh POSTGRES_PASSWORD=<contoh>');
});
