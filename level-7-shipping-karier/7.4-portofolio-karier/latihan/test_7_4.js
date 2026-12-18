// Tes otomatis Level 7. Jalankan dari folder ini:  node test_7_4.js
// Tes ini hanya mengecek KELENGKAPAN dokumen. Mutu isinya dinilai tutor.
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, bagianMarkdown, cariBagian, jumlahKata } from '../../_alat/uji.js';

const { baca } = siapkan(import.meta.url);

function wajibBagian(bagian, daftar, file) {
  for (const kunci of daftar) assert.ok(cariBagian(bagian, kunci) !== undefined, `${file} butuh bagian "## ..." yang memuat "${kunci}"`);
}

test('Soal 1: README-P1.md sesuai standar', () => {
  const b = bagianMarkdown(baca('README-P1.md'));
  wajibBagian(b, ['Masalah', 'Demo', 'Fitur', 'Stack', 'Arsitektur', 'ERD', 'Cara menjalankan', 'Keputusan desain', 'Belum dikerjakan'], 'README-P1.md');
  const demo = cariBagian(b, 'Demo');
  assert.match(demo, /https:\/\/\S+/, 'Demo butuh URL https://');
  assert.match(demo, /!\[[^\]]*\]\([^)]+\)/, 'Demo butuh minimal satu gambar/GIF ![...](...)');
  assert.match(demo, /akun|login/i, 'Demo butuh info akun demo');
  assert.match(cariBagian(b, 'Stack'), /karena|alasan/i, 'Stack harus menjelaskan alasan memilihnya');
  const blok = cariBagian(b, 'Cara menjalankan').match(/```[^\n]*\n([\s\S]*?)```/);
  assert.ok(blok, 'Cara menjalankan butuh blok kode');
  const perintah = blok[1].split('\n').map((x) => x.trim()).filter((x) => x && !x.startsWith('#'));
  assert.ok(perintah.length >= 1 && perintah.length <= 3, `Cara menjalankan: ${perintah.length} perintah, maksimal 3`);
});

test('Soal 2: cv.md', () => {
  const teks = baca('cv.md');
  const atas = teks.split(/^##\s/m)[0];
  assert.match(atas, /[^\s@]+@[^\s@]+\.[a-z]{2,}/i, 'Bagian atas CV (sebelum ## pertama) butuh email');
  assert.match(atas, /github\.com\/[A-Za-z0-9-]+/i, 'Bagian atas CV butuh link github.com/username');
  const b = bagianMarkdown(teks);
  wajibBagian(b, ['Ringkasan', 'Keahlian', 'Proyek', 'Pengalaman', 'Pendidikan'], 'cv.md');
  const proyek = cariBagian(b, 'Proyek');
  assert.ok((proyek.match(/https:\/\/\S+/g) ?? []).length >= 2, 'Proyek butuh minimal 2 link https://');
  assert.ok((proyek.match(/^\s*- /gm) ?? []).length >= 4, 'Proyek butuh minimal 4 poin');
  const kata = jumlahKata(teks);
  assert.ok(kata >= 200 && kata <= 700, `CV ${kata} kata. Target 200-700 (satu halaman)`);
  assert.ok(!/lorem|ipsum|\bTODO\b|\bxxx\b/i.test(teks), 'Masih ada teks contoh (lorem/TODO/xxx)');
});

test('Soal 3: cerita-proyek.md', () => {
  const b = bagianMarkdown(baca('cerita-proyek.md'));
  for (const kunci of ['Stack', 'Paling sulit', 'Data user B', '100 kali', '2 minggu']) {
    const isi = cariBagian(b, kunci);
    assert.ok(isi !== undefined, `cerita-proyek.md butuh bagian yang judulnya memuat "${kunci}"`);
    assert.ok(jumlahKata(isi) >= 60, `Bagian "${kunci}" baru ${jumlahKata(isi)} kata, minimal 60`);
  }
  const sulit = cariBagian(b, 'Paling sulit');
  for (const label of ['Situasi', 'Tugas', 'Aksi', 'Hasil']) assert.match(sulit, new RegExp(label, 'i'), `Bagian "Paling sulit" pakai STAR: label ${label} belum ada`);
});

test('Soal 4: log-simulasi.md berisi 3 simulasi', () => {
  const b = bagianMarkdown(baca('log-simulasi.md'));
  for (const n of [1, 2, 3]) {
    const isi = cariBagian(b, `Simulasi ${n}`);
    assert.ok(isi !== undefined, `log-simulasi.md belum punya "## Simulasi ${n}" (wajar kalau belum sampai)`);
    assert.ok(jumlahKata(isi) >= 30, `Simulasi ${n} baru ${jumlahKata(isi)} kata, minimal 30`);
    assert.match(isi, /^\s*-?\s*Bagus\s*:/im, `Simulasi ${n} butuh baris "Bagus:"`);
    assert.match(isi, /^\s*-?\s*Perbaiki\s*:/im, `Simulasi ${n} butuh baris "Perbaiki:"`);
  }
});
