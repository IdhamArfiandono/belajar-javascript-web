# 7.4: Portofolio & Karier

**Outcome:** recruiter yang membuka repo, CV, dan profil GitHub lu dalam 2 menit langsung paham apa yang lu bisa; dan di interview lu bisa menjelaskan proyek sendiri, konsep dasar, dan live coding dengan tenang.

> Jujur soal ekspektasi: portofolio yang bagus **memperbesar peluang dipanggil interview**, bukan jaminan diterima. Pasar kerja dipengaruhi banyak hal di luar kendali lu. Yang bisa lu kendalikan: kualitas bukti kerja, konsistensi melamar, dan kesiapan saat dipanggil.

## 1. README proyek: halaman depan lu
Recruiter jarang membaca kode. Mereka membaca README. Standarnya ada di `level-6-proyek/README.md`. Urutan yang enak dibaca:
1. Satu kalimat: **masalah apa yang diselesaikan, untuk siapa.**
2. **Demo**: URL live + akun demo per peran + screenshot/GIF singkat.
3. Fitur utama (poin-poin, bukan esai).
4. Stack + **alasannya**.
5. Diagram arsitektur + ERD (gambar, bisa dari Mermaid atau alat diagram).
6. Cara menjalankan (≤ 3 perintah, ingat `docker compose up`).
7. Keputusan desain + trade-off. Ini bagian yang membedakan lu dari "ikut tutorial".
8. Yang belum dikerjakan (jujur = kelihatan matang).

## 2. CV satu halaman
- **Atas**: nama, kota, email, link GitHub, link portofolio (P3-D), LinkedIn.
- **Ringkasan** 2-3 kalimat: siapa lu, stack utama, apa yang sedang dicari.
- **Keahlian**: dikelompokkan (Bahasa, Frontend, Backend, Database, Tools). Hanya yang bisa lu pertanggungjawabkan di interview.
- **Proyek** (di atas pengalaman kalau pengalaman kerja masih sedikit): nama + link + 2-3 poin berisi **apa yang lu bangun dan dampaknya**, pakai angka kalau ada.
  - ❌ "Membuat sistem monitoring menggunakan React dan Express."
  - ✅ "Membangun sistem monitoring 10+ cabang dengan RBAC 3 peran dan alert real-time (SSE); 40 tes otomatis termasuk 6 skenario akses lintas cabang."
- **Pengalaman** (magang termasuk): kerjaan nyata, teknologi, hasil.
- **Pendidikan**, sertifikasi relevan.
- Format sederhana dan bisa dibaca sistem penyaring lamaran (ATS): teks biasa, tanpa tabel rumit atau teks di dalam gambar. Ekspor ke PDF.
- **Jujur soal AI.** Lu belajar dengan aturan yang jelas (Level 3): AI membantu, lu memverifikasi dan bisa menjelaskan. Itu nilai jual, bukan aib. Yang jadi masalah adalah mengaku bisa sesuatu yang nggak bisa lu jelaskan.

## 3. Profil GitHub
- Pin 4-6 repo terbaik (P1, P2, portofolio, satu proyek tambahan).
- README profil singkat (repo dengan nama sama dengan username lu).
- Riwayat commit yang wajar dan pesan commit yang jelas. Repo latihan boleh tetap ada, tapi jangan jadi yang di-pin.
- Nggak ada rahasia di riwayat repo publik (3.3).

## 4. Cerita proyek: metode STAR
Pertanyaan "ceritakan tantangan terbesar" dijawab dengan struktur:
- **S**ituasi: konteksnya.
- **T**ugas: apa yang harus lu capai.
- **A**ksi: apa yang **lu** lakukan (bukan "kami"), langkah demi langkah, termasuk yang gagal.
- **H**asil: apa yang berubah, sebaiknya dengan angka, dan apa yang lu pelajari.
Siapkan jawaban tertulis untuk 5 pertanyaan di `level-6-proyek/README.md`. Latih mengucapkannya, jangan menghafal kata per kata.

## 5. Bank soal interview junior full-stack
**JavaScript**: beda `let`/`const`/`var`; `==` vs `===`; closure; event loop dan kenapa `setTimeout(fn, 0)` jalan belakangan; Promise vs `async`/`await`; referensi vs salinan objek; `map`/`filter`/`reduce`.
**Web**: apa yang terjadi saat mengetik URL lalu Enter; status code; CORS; cookie vs localStorage; XSS dan cara mencegahnya.
**Backend**: desain endpoint REST untuk kasus tertentu; middleware; validasi; autentikasi vs otorisasi; session vs JWT; IDOR.
**Database**: JOIN vs LEFT JOIN; GROUP BY/HAVING; index dan kapan dipakai; transaksi; N+1.
**React/Next**: state vs props; kenapa `key`; kapan `useEffect`; server vs client component; SSR vs SSG vs ISR.
**Proyek lu**: semua pertanyaan di checkpoint 4.11 dan 5.9.
**Perilaku**: kenapa mau jadi developer; konflik dalam tim; menghadapi tenggat; hal yang sedang dipelajari.

Untuk tiap topik, lu harus bisa: jelaskan dalam 1 menit, kasih contoh, dan sebutkan jebakan umumnya.

## 6. Live coding
- **Ulangi soalnya** dengan kata-kata sendiri, tanya batasan (input kosong? angka negatif? ukuran data?).
- Sebut contoh input/output, termasuk kasus batas (3.2!), **sebelum** ngoding.
- **Berpikir keras-keras**: interviewer menilai cara berpikir, bukan cuma jawaban akhir.
- Mulai dari solusi sederhana yang benar, baru optimasi.
- Jalankan contoh di kepala / di editor. Cek kasus batas.
- Stuck? Bilang apa yang lu coba dan kenapa nggak jalan. Diam lima menit itu yang buruk.
Latihan: soal level mudah-menengah tentang array, string, objek (misal di situs latihan coding), 30 menit per soal, sambil bicara.

## 7. Simulasi interview dengan tutor
Format satu sesi (±45 menit), minta tutor berperan sebagai interviewer:
1. 5 menit perkenalan + "ceritakan proyek lu".
2. 15 menit pertanyaan teknis dari bank soal, **plus** pendalaman proyek ("kenapa begitu?", "kalau datanya 100x?").
3. 15 menit live coding (tutor kasih soal, lu ngoding di editor sambil menjelaskan).
4. 5 menit giliran lu bertanya ke "perusahaan".
5. 5 menit evaluasi: tutor kasih **2 hal bagus dan 2 hal yang harus diperbaiki**. Catat di `log-simulasi.md`.
Lakukan minimal 3 kali, dengan jeda untuk memperbaiki.

## 8. Strategi melamar
- **Jangan tunggu sempurna.** Begitu P1 live dengan README rapi, mulai melamar (lihat `PATHWAY.md`).
- Sesuaikan CV dengan lowongan (kata kunci stack yang memang lu kuasai).
- Catat lamaran (perusahaan, posisi, tanggal, status, catatan interview) di spreadsheet. Evaluasi tiap 2 minggu: di tahap mana lu paling sering gugur?
- Penolakan itu data, bukan vonis. Tiap interview = latihan gratis.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
