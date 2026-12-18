// Tes otomatis Level 7 (opsional). Jalankan dari folder ini:  node test_7_5.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, bagianMarkdown, cariBagian, jumlahKata } from '../../_alat/uji.js';

const { baca } = siapkan(import.meta.url);

test('kontribusi.md lengkap', () => {
  const b = bagianMarkdown(baca('kontribusi.md'));
  const ambil = (kunci) => {
    const isi = cariBagian(b, kunci);
    assert.ok(isi !== undefined, `kontribusi.md butuh bagian "## ..." yang memuat "${kunci}"`);
    return isi;
  };
  assert.match(ambil('Proyek'), /https:\/\/github\.com\/[\w.-]+\/[\w.-]+/, 'Proyek butuh link repo GitHub');
  assert.match(ambil('Issue'), /https:\/\/\S+\/(issues|discussions)\/\d+/, 'Issue butuh link issue/diskusi bernomor');
  const pr = ambil('Pull Request');
  assert.match(pr, /https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+/, 'Pull Request butuh link PR bernomor');
  assert.match(pr, /open|merged|closed|terbuka|digabung|ditutup/i, 'tulis status PR');
  for (const kunci of ['Apa yang saya ubah', 'Pelajaran']) {
    const n = jumlahKata(ambil(kunci));
    assert.ok(n >= 40, `Bagian "${kunci}" baru ${n} kata, minimal 40`);
  }
});
