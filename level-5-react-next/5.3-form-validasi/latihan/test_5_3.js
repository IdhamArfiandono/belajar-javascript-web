// Tes otomatis Level 5. Jalankan dari folder ini:  node test_5_3.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, render, h, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);

const BENAR = { kode: ' bdg-02 ', nama: ' Cabang Buah Batu ', kota: 'Bandung', targetOmzet: ' 45000000 ', emailPic: 'sari@contoh.id' };
const FIELD = [
  ['kode', 'Kode cabang'],
  ['nama', 'Nama cabang'],
  ['kota', 'Kota'],
  ['targetOmzet', 'Target omzet bulanan'],
  ['emailPic', 'Email PIC'],
];

test('Aturan: tanpa any', () => {
  cekAturanTs('skema.ts', baca('skema.ts'));
  cekAturanTs('FormCabang.tsx', baca('FormCabang.tsx'));
});

test('Soal 1: validasiForm menerima dan merapikan data benar', async () => {
  const { validasiForm } = await muat('skema.ts');
  assert.deepEqual(validasiForm(BENAR), {
    ok: true,
    data: { kode: 'BDG-02', nama: 'Cabang Buah Batu', kota: 'Bandung', targetOmzet: 45000000, emailPic: 'sari@contoh.id' },
  });
  assert.equal(validasiForm({ ...BENAR, targetOmzet: '0' }).data?.targetOmzet, 0);
});

test('Soal 1: pesan error per field persis', async () => {
  const { validasiForm } = await muat('skema.ts');
  const kasus = [
    [{ kode: 'BDG02' }, { kode: 'Format kode: ABC-01' }],
    [{ kode: 'BD-002' }, { kode: 'Format kode: ABC-01' }],
    [{ nama: '  ab  ' }, { nama: 'Nama minimal 3 karakter' }],
    [{ kota: '   ' }, { kota: 'Kota wajib diisi' }],
    [{ targetOmzet: '' }, { targetOmzet: 'Target harus angka bulat ≥ 0' }],
    [{ targetOmzet: '12a' }, { targetOmzet: 'Target harus angka bulat ≥ 0' }],
    [{ targetOmzet: '-5' }, { targetOmzet: 'Target harus angka bulat ≥ 0' }],
    [{ targetOmzet: '1.5' }, { targetOmzet: 'Target harus angka bulat ≥ 0' }],
    [{ emailPic: 'sari@' }, { emailPic: 'Email tidak valid' }],
  ];
  for (const [ubah, harap] of kasus) {
    assert.deepEqual(validasiForm({ ...BENAR, ...ubah }), { ok: false, error: harap }, JSON.stringify(ubah));
  }
  const semua = validasiForm({ kode: '', nama: '', kota: '', targetOmzet: '', emailPic: '' });
  assert.equal(semua.ok, false);
  assert.deepEqual(Object.keys(semua.error).sort(), ['emailPic', 'kode', 'kota', 'nama', 'targetOmzet']);
  for (const v of Object.values(semua.error)) assert.equal(typeof v, 'string', 'satu pesan (string) per field, bukan array');
});

function bagianField(html) {
  return html.split('<div class="field">').slice(1).map((b) => b.slice(0, b.indexOf('</div>')));
}

test('Soal 2: FormCabang tanpa error', async () => {
  const { FormCabang } = await muat('FormCabang.tsx');
  const { html } = await render(await h(FormCabang, { nilai: BENAR, error: {}, mengirim: false }));
  assert.match(html, /^<form[^>]*novalidate=""/i, '<form> butuh noValidate');
  const bagian = bagianField(html);
  assert.equal(bagian.length, 5, 'harus ada 5 <div class="field">');
  bagian.forEach((b, i) => {
    const [id, label] = FIELD[i];
    assert.ok(b.includes(`<label for="${id}">${label}</label>`), `field ke-${i + 1}: <label for="${id}">${label}</label>`);
    assert.match(b, new RegExp(`<input[^>]*id="${id}"`), `input dengan id="${id}"`);
    assert.match(b, new RegExp(`<input[^>]*name="${id}"`), `input dengan name="${id}"`);
    assert.ok(b.includes(`value="${BENAR[id]}"`), `input ${id} menampilkan nilai`);
    assert.ok(!/aria-invalid/.test(b) && !/aria-describedby/.test(b) && !/class="error"/.test(b), `${id} tanpa error: jangan ada aria-invalid / pesan error`);
  });
  assert.match(bagian[4], /type="email"/, 'emailPic pakai type="email"');
  assert.match(bagian[3], /inputmode="numeric"/i, 'targetOmzet pakai inputMode="numeric"');
  assert.match(html, /<button type="submit">Simpan<\/button>/);
});

test('Soal 2: FormCabang dengan error dan saat mengirim', async () => {
  const { FormCabang } = await muat('FormCabang.tsx');
  const error = { nama: 'Nama minimal 3 karakter', emailPic: 'Email tidak valid' };
  const { html } = await render(await h(FormCabang, { nilai: { ...BENAR, nama: 'ab', emailPic: 'x' }, error, mengirim: true }));
  const bagian = bagianField(html);
  for (const [i, id] of [[1, 'nama'], [4, 'emailPic']]) {
    assert.match(bagian[i], new RegExp(`<input[^>]*aria-invalid="true"`), `${id}: aria-invalid="true"`);
    assert.match(bagian[i], new RegExp(`<input[^>]*aria-describedby="${id}-error"`), `${id}: aria-describedby="${id}-error"`);
    assert.ok(bagian[i].includes(`<p id="${id}-error" class="error">${error[id]}</p>`), `${id}: <p id="${id}-error" class="error">...</p>`);
  }
  for (const i of [0, 2, 3]) assert.ok(!/aria-invalid/.test(bagian[i]), 'field tanpa error jangan ditandai invalid');
  assert.match(html, /<button type="submit" disabled="">Menyimpan\.\.\.<\/button>/, 'saat mengirim: tombol disabled + "Menyimpan..."');
});
