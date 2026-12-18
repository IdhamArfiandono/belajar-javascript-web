// Menjalankan tes node:test yang ditulis dalam TypeScript di proyek Next.js (import tanpa akhiran, alias '@/').
// Cara pakai dari folder latihan 5.9:   node ../../_alat/jalankan-tes.js proyek
// Isinya: bundel tiap file tes/*.test.ts dengan esbuild, lalu jalankan `node --test` ke hasilnya.
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LEVEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function jalankanTesProyek(folderProyek) {
  const folderTes = path.join(folderProyek, 'tes');
  const file = fs.existsSync(folderTes) ? fs.readdirSync(folderTes).filter((f) => /\.test\.tsx?$/.test(f)) : [];
  if (file.length === 0) return { status: 1, teks: `Nggak ada file *.test.ts di ${folderTes}`, file };
  const { build } = await import('esbuild');
  const keluar = path.join(LEVEL, '.uji-tmp', crypto.randomUUID());
  process.on('exit', () => fs.rmSync(keluar, { recursive: true, force: true }));
  try {
    await build({
      entryPoints: file.map((f) => path.join(folderTes, f)),
      outdir: keluar,
      outExtension: { '.js': '.mjs' },
      bundle: true,
      format: 'esm',
      platform: 'node',
      target: 'node22',
      jsx: 'automatic',
      packages: 'external',
      alias: { '@': folderProyek },
      logLevel: 'silent',
    });
  } catch (e) {
    const pesan = (e.errors ?? []).map((x) => `${x.location?.file ?? ''}:${x.location?.line ?? ''} ${x.text}`).join('\n') || e.message;
    return { status: 1, teks: `Tes gagal dibundel:\n${pesan}`, file };
  }
  const env = { ...process.env };
  delete env.NODE_TEST_CONTEXT;
  const hasil = spawnSync(process.execPath, ['--test', '--test-reporter=spec', ...fs.readdirSync(keluar).map((f) => path.join(keluar, f))], {
    cwd: LEVEL,
    encoding: 'utf8',
    timeout: 180000,
    env,
  });
  return { status: hasil.status, teks: `${hasil.stdout ?? ''}${hasil.stderr ?? ''}`, file };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = path.resolve(process.argv[2] ?? 'proyek');
  const { status, teks } = await jalankanTesProyek(target);
  console.log(teks);
  process.exit(status ?? 1);
}
