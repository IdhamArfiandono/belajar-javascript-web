// Tes otomatis Level 7. Jalankan dari folder ini:  node test_7_2.js
// Butuh: npm install di folder level-7-shipping-karier (untuk membaca YAML).
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan } from '../../_alat/uji.js';

const { baca } = siapkan(import.meta.url);
let parse;
try {
  ({ parse } = await import('yaml'));
} catch {
  throw new Error('Paket yaml belum terpasang. Jalankan sekali di folder level-7-shipping-karier:  npm install');
}

function workflow() {
  try {
    return parse(baca('.github/workflows/ci.yml'));
  } catch (e) {
    assert.fail(`ci.yml bukan YAML valid: ${e.message}`);
  }
}
const langkah = (job) => (job.steps ?? []).map((s) => ({ uses: String(s.uses ?? ''), run: String(s.run ?? ''), with: s.with ?? {} }));
const jobCi = (wf) => Object.entries(wf.jobs ?? {}).find(([, j]) => langkah(j).some((s) => s.uses.startsWith('actions/checkout')) && !j.needs);

test('Trigger dan permissions', () => {
  const wf = workflow();
  const on = wf.on ?? wf[true];
  assert.ok(on, 'ci.yml butuh bagian on:');
  assert.ok(on.push, 'on.push belum ada');
  const cabang = [].concat(on.push?.branches ?? []);
  assert.ok(cabang.includes('main'), 'on.push.branches harus memuat main');
  assert.ok('pull_request' in on, 'on.pull_request belum ada');
  assert.deepEqual(wf.permissions, { contents: 'read' }, 'permissions di level atas: contents: read');
});

test('Job CI: checkout, setup-node + cache, npm ci, lint → test → build', () => {
  const wf = workflow();
  const ci = jobCi(wf);
  assert.ok(ci, 'Belum ada job CI (job yang memakai actions/checkout dan tanpa needs)');
  const [nama, job] = ci;
  assert.ok(job['runs-on'], `${nama}: runs-on belum ada`);
  assert.ok(Number(job['timeout-minutes']) > 0, `${nama}: tambahkan timeout-minutes`);
  const s = langkah(job);
  const i = (pred, pesan) => {
    const idx = s.findIndex(pred);
    assert.ok(idx >= 0, pesan);
    return idx;
  };
  const iCheckout = i((x) => x.uses.startsWith('actions/checkout@'), 'butuh uses: actions/checkout@<versi>');
  const iNode = i((x) => x.uses.startsWith('actions/setup-node@'), 'butuh uses: actions/setup-node@<versi>');
  assert.ok(s[iNode].with['node-version'], 'setup-node butuh with.node-version');
  assert.equal(s[iNode].with.cache, 'npm', 'setup-node butuh with.cache: npm');
  const iCi = i((x) => /\bnpm ci\b/.test(x.run), 'butuh run: npm ci (bukan npm install)');
  const iLint = i((x) => /lint/.test(x.run), 'butuh langkah lint');
  const iTest = i((x) => /\btest\b/.test(x.run), 'butuh langkah test');
  const iBuild = i((x) => /\bbuild\b/.test(x.run), 'butuh langkah build');
  assert.ok(iCheckout < iNode && iNode < iCi && iCi < iLint && iLint < iTest && iTest < iBuild, 'urutan: checkout → setup-node → npm ci → lint → test → build');
});

test('Job deploy: needs, hanya push ke main, secrets, concurrency', () => {
  const wf = workflow();
  const [namaCi] = jobCi(wf) ?? [];
  const deploy = wf.jobs?.deploy;
  assert.ok(deploy, 'job deploy belum ada');
  assert.ok([].concat(deploy.needs ?? []).includes(namaCi), `deploy.needs harus memuat job CI (${namaCi})`);
  const kondisi = String(deploy.if ?? '');
  assert.match(kondisi, /github\.ref\s*==\s*'refs\/heads\/main'/, "deploy.if harus mengecek github.ref == 'refs/heads/main'");
  assert.match(kondisi, /github\.event_name\s*==\s*'push'/, "deploy.if harus mengecek github.event_name == 'push' (PR nggak boleh deploy)");
  assert.ok(deploy.concurrency, 'deploy butuh concurrency');
  assert.match(JSON.stringify(deploy), /\$\{\{\s*secrets\.[A-Z0-9_]+\s*\}\}/, 'deploy harus memakai rahasia lewat ${{ secrets.NAMA }}');
});

test('Tanpa rahasia tertulis di workflow', () => {
  const teks = baca('.github/workflows/ci.yml');
  for (const [pola, nama] of [[/ghp_[A-Za-z0-9]{20,}/, 'token GitHub'], [/sk_(live|test)_[A-Za-z0-9]+/, 'kunci API'], [/postgres(ql)?:\/\/[^\s:]+:[^@\s$]{4,}@/, 'URL database berisi password'], [/\b[a-f0-9]{40,}\b/i, 'string heksadesimal panjang (token?)']]) {
    assert.ok(!pola.test(teks), `ci.yml memuat ${nama}. Simpan di GitHub Secrets`);
  }
});

test('Template PR', () => {
  const teks = baca('.github/pull_request_template.md');
  const cek = teks.match(/^\s*- \[ \] .+$/gm) ?? [];
  assert.ok(cek.length >= 4, `Baru ${cek.length} checklist "- [ ]", minimal 4`);
  assert.ok(cek.some((c) => /tes|test/i.test(c)), 'butuh checklist tentang tes');
  assert.ok(cek.some((c) => /rahasia|secret|\.env|kunci/i.test(c)), 'butuh checklist tentang rahasia/secret');
});
