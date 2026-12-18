# 🚀 PANDUAN MULAI: Baca Ini Dulu!

Selamat datang. Folder ini bakal nemenin lu dari nol JavaScript sampai punya portofolio web yang bisa dipamerkan.

---

## ⚠️ KONTRAK BELAJAR
1. **Ini bukan kursus video dan bukan les privat manusia.** Lu kapten perjalanan belajar lu sendiri.
2. **AI adalah guru lu, lu adalah muridnya, folder ini adalah silabusnya.** `TUTOR.md` bikin AI jadi guru yang membimbing logika, bukan mesin contekan.
3. **Paham atau nggaknya lu bergantung pada keaktifan lu.** Kalau penjelasan AI terasa kaku, paksa: *"Jelasin lagi pakai analogi warung makan!"*
4. **Hakim kebenaran kode lu adalah tes otomatis.** Kalau terminal bilang ✔, kode lu benar. Kalau ✖, bedah pesan errornya bareng AI.

---

## Peta kilat
- `TUTOR.md`: otak tutor AI (wajib dipasang).
- `PATHWAY.md`: peta 7 level + gerbang lulus.
- `level-1-foundations/`: tempat lu mulai (kalau belum pernah nulis JS).
- `level-2-web-frontend/`: JavaScript di browser (DOM, fetch, dll), lalu TypeScript dasar. Sebelum mulai, jalankan `npm install` sekali di folder itu.
- `level-3-applied-ai/`: cara pakai AI tanpa ketipu (nggak perlu `npm install`).
- `level-4-backend/`: API, database, auth, Docker. Butuh Node.js 22.18+ dan `npm install` sekali di folder itu.
- `level-5-react-next/`: React dan Next.js. `npm install` sekali di folder itu.
- `level-6-proyek/`: spesifikasi proyek portofolio. Lu belum perlu buka ini sampai Level 6, tapi boleh intip biar tahu tujuannya.
- `level-7-shipping-karier/`: deploy, CI/CD, portofolio, interview. `npm install` sekali di folder itu.

---

## Langkah 1: Siapin alat
- **Node.js LTS** (panduan install di modul 1.0).
- **VS Code** sebagai editor.
- **Git + akun GitHub** (disarankan): bikin repo pribadi buat nyimpen jawaban lu. Commit tiap selesai satu modul. Itu sekaligus jadi latihan Git.
- Kalau lu pakai **WSL2**, taruh folder belajar di dalam WSL dan install Node di dalam WSL.

## Langkah 2: Ambil folder ini
Extract file ZIP-nya ke tempat yang gampang dicari, lalu buka foldernya di VS Code.

## Langkah 3: Pasang tutor AI

### Pilihan A: Chat biasa
1. Buka chat **baru** di Claude, ChatGPT, atau Gemini.
2. Salin seluruh isi `TUTOR.md`, tempel, kirim.
3. Salin seluruh isi `PATHWAY.md`, tempel, kirim.
4. Ketik: `Gue mau belajar JavaScript buat web. Mulai dari placement.`

### Pilihan B: Claude Project (disarankan, aktif di setiap chat)
1. Bikin Project baru di Claude.
2. Tempel isi `TUTOR.md` ke kolom instruksi Project.
3. Upload `PATHWAY.md` ke knowledge Project.
4. Mulai chat di Project itu dengan kalimat yang sama seperti Pilihan A.

(Langkah persisnya bisa beda tiap versi aplikasi. Kalau menu-nya nggak sama, cek bantuan di platform lu.)

### Tips
- Chat yang terlalu panjang bikin AI lupa aturan. Kalau tutor mulai ngasih jawaban langsung, tempel `TUTOR.md` lagi.
- Tiap mulai modul baru, tempel isi `materi.md` modul itu.
- Di akhir sesi, simpan ringkasan dari tutor, tempel di awal sesi berikutnya.

---

## Langkah 4: Ritual belajar tiap modul (The Game Loop)
1. **Pelajari konsep:** tempel `materi.md` ke tutor, diskusikan sampai lu bener-bener ngeh.
2. **Bikin file jawaban:** buka `latihan/soal.md`, bikin file jawaban (`jawaban_1.js`, dst) **di folder `latihan/`**.
3. **Jalanin tes:** buka terminal di folder `latihan` (di VS Code: klik kanan folder → *Open in Integrated Terminal*), lalu:
   ```
   node test_1_x.js
   ```
   (ganti `1_x` sesuai modul, misal `node test_1_1.js`)
   - ✔ = lulus. ✖ = gagal: baca pesan di bawahnya, lalu tanya tutor: *"Tes gue gagal di bagian ini, maksud errornya apa?"*
   - Kalau yang muncul tulisan `TAP version 13` dan teks panjang, tambahkan flag: `node --test-reporter=spec test_1_x.js`
4. **Gerbang checkpoint:** buka `checkpoint.md`, jawab ke tutor pakai kata-kata lu sendiri. Kalau tutor yakin lu paham, lanjut ke modul berikutnya.

### Jebakan yang sering kejadian
- **Windows + Notepad:** file bisa tersimpan jadi `jawaban_1.js.txt`. Pakai VS Code, atau aktifkan tampilan ekstensi file.
- **Terminal di folder yang salah:** `node` bilang file nggak ketemu. Cek pakai `pwd` dan `ls`.
- **Input dengan spasi:** apit pakai kutip: `node jawaban_2.js "Budi Santoso" 30`.
- **Jangan edit file `test_*.js`.** Kalau lu merasa tesnya salah, tanya tutor dulu.

---

## Ritme harian contoh (3-4 jam)
- 15 menit: ulang checkpoint kemarin tanpa lihat catatan.
- 90 menit: materi + latihan modul hari ini.
- 60-90 menit: lanjut latihan atau ngerjain proyek/mini proyek.
- 15 menit: minta tutor bikin ringkasan sesi, simpan, dan commit ke GitHub.

## 💡 Mindset
- **Error merah itu biasa.** Itu petunjuk, bukan tanda lu bodoh.
- **Pahami 1 konsep sampai dalam** lebih berharga daripada ngebut 5 modul tapi bengong pas disuruh ngetik sendiri.
- **Portofolio dibangun dari kebiasaan kecil:** commit rutin, README rapi, tes yang hijau.

👉 **Sekarang buka `level-1-foundations/1.0-setup/materi.md` dan sapa tutor lu!**
