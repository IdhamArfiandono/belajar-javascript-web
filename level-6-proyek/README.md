# Level 6: Proyek Portofolio

**Outcome:** dua proyek utama yang sudah live, plus proyek tambahan, dan lu bisa jelasin setiap keputusan desainnya di interview.

## Urutan yang disarankan
1. **P1 SiMonCab** (`P1-monitoring-cabang.md`): butuh Level 4 dan 5. Paling banyak nabrak masalah dunia nyata: data, role, real-time.
2. **P2 Company Profile + CMS** (`P2-company-profile-cms.md`): butuh Level 5. Fokus Next.js, SEO, dan alur konten.
3. **P3 pilihan** (`P3-proyek-tambahan.md`): mulai dari portofolio pribadi sebagai etalase, lalu satu dari sistem pengadaan, helpdesk, atau booking.

Dua proyek yang tuntas dan rapi lebih berharga daripada enam proyek setengah jadi.

## Cara kerja tiap proyek
1. Tempel file spec proyeknya ke tutor.
2. Kerjain per **sprint** (urutannya ada di tiap spec). Sebelum mulai sprint, tulis 3-5 *user story* + kriteria selesai pakai kata-kata lu sendiri.
3. Satu fitur = satu branch Git = satu Pull Request di repo lu sendiri. Review diri sendiri sebelum merge pakai checklist di bawah.
4. Fitur dianggap selesai kalau: jalan, ada tes untuk logika inti dan hak akses, dan ter-commit dengan pesan yang jelas.
5. Akhir sprint: demo singkat ke tutor (atau teman) dan catat apa yang lu pelajari.

## Aturan AI di Level 6
Aturan Level 3 berlaku. AI boleh bantu boilerplate, konfigurasi, dan review. **Logika inti** (aturan bisnis, hak akses, query penting) lu tulis sendiri, atau minimal lu bisa jelasin tiap barisnya tanpa melihat kode. Kalau di interview lu nggak bisa jelasin bagian itu, proyeknya jadi bumerang.

## Standar "siap dipamerkan" (berlaku untuk semua proyek)
- [ ] **Live demo** dengan URL, dan akun demo per role tertulis di README.
- [ ] **Data demo realistis** lewat seed script, bukan halaman kosong.
- [ ] **Tes otomatis** hijau untuk logika inti dan hak akses (jalankan otomatis di CI kalau bisa).
- [ ] **README** berisi: masalah yang diselesaikan, screenshot/GIF, fitur, stack + alasan memilihnya, diagram arsitektur, ERD, cara jalanin lokal (maksimal 3 perintah), keputusan desain + trade-off, dan hal yang belum dikerjakan.
- [ ] **Tidak ada rahasia di repo**: `.env` di-ignore, ada `.env.example`, riwayat Git juga sudah dicek.
- [ ] **Riwayat commit** rapi dan bermakna (bukan "update" 50 kali).
- [ ] UI menangani kondisi **loading, error, dan kosong**.
- [ ] Responsif di HP dan lolos cek aksesibilitas dasar.

## Pertanyaan yang hampir pasti ditanyain interviewer
- Kenapa pilih stack ini? Apa alternatifnya?
- Bagian paling sulit apa, dan gimana lu mecahinnya?
- Gimana lu memastikan user A nggak bisa lihat data user B?
- Kalau datanya 100 kali lebih banyak, apa yang pertama kali bakal lambat?
- Kalau punya 2 minggu lagi, apa yang bakal lu ubah?

Siapin jawaban jujur buat tiap proyek, dan tulis ringkasannya di README bagian "Keputusan desain".
