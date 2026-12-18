# 7.5 (Opsional): Kontribusi Open Source

**Outcome:** lu pernah berkontribusi ke proyek orang lain lewat alur Pull Request yang benar: memilih issue, berdiskusi, mengikuti aturan proyek, dan merespons review.

> Modul ini opsional untuk gerbang wisuda, tapi sangat bagus untuk CV: membuktikan lu bisa membaca kode orang lain dan bekerja dengan aturan tim yang bukan buatan lu.

## 1. Pilih proyek dan issue
- Mulai dari alat yang **lu pakai sendiri** (library, framework, ekstensi, bahkan dokumentasi berbahasa Indonesia).
- Cari label seperti `good first issue`, `help wanted`, atau `documentation`.
- Kontribusi kecil itu sah: perbaikan dokumentasi, contoh kode, terjemahan, tes yang hilang, bug kecil yang bisa direproduksi.
- Hindari proyek yang sudah lama nggak aktif (lihat tanggal commit dan respons di PR terakhir).

## 2. Baca aturan mainnya dulu
`README`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, template issue/PR. Banyak PR ditolak bukan karena kodenya jelek, tapi karena nggak mengikuti aturan (format commit, tes wajib, tanda tangan CLA, dll).

## 3. Komunikasi sebelum ngoding
Komentar di issue: "Saya ingin mengerjakan ini. Rencana saya: ... Apakah pendekatan ini sesuai?" Tunggu respons maintainer untuk perubahan yang bukan sepele. Ini mencegah kerja keras yang ternyata nggak dibutuhkan.

## 4. Alur teknis
```bash
# fork repo di GitHub, lalu:
git clone https://github.com/<username-lu>/<repo>.git
cd <repo>
git remote add upstream https://github.com/<pemilik>/<repo>.git
git switch -c perbaiki-typo-dokumentasi
# ... ubah, jalankan tes & lint proyek itu ...
git commit -m "docs: perbaiki contoh instalasi di README"
git push origin perbaiki-typo-dokumentasi
# buka Pull Request dari branch itu ke repo asli
```
Satu PR = satu perubahan yang fokus. Jelaskan **apa** dan **kenapa**, tautkan issue-nya (`Fixes #123`), sertakan cara mengujinya.

## 5. Menghadapi review
- Review itu tentang kode, bukan tentang lu. Ucapkan terima kasih, perbaiki, push lagi ke branch yang sama.
- Kalau nggak setuju, jelaskan alasan dengan sopan dan terbuka untuk keputusan maintainer.
- Maintainer itu sukarelawan yang sibuk. Sabar; tanyakan dengan sopan kalau seminggu lebih tanpa kabar.

## 6. Etika
- Jangan "spam" PR kecil yang nggak berguna demi menambah jumlah kontribusi.
- Kalau memakai AI untuk membantu, **lu tetap yang bertanggung jawab** atas setiap baris. Banyak proyek punya aturan sendiri soal kontribusi berbantuan AI. Baca dan patuhi.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
