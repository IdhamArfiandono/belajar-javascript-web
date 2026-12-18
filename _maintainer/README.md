# _maintainer

Folder ini buat yang merawat materi. **Murid: abaikan dan jangan buka `solusi/`** (isinya jawaban).

- `solusi/<modul>/`: jawaban yang benar. Semua tes harus **lulus** di sini.
- `salah/<modul>/`: jawaban dengan kesalahan umum. Tes harus **gagal** di sini (kalau lulus, tesnya terlalu lemah).
- `verify.sh`: menjalankan semua pengecekan di atas (Level 1-5 dan 7). Butuh Node.js 22.18+. Untuk Level 2, 4, 5, dan 7 ia menjalankan `npm install` di folder level itu kalau `node_modules` belum ada (butuh internet).
- Folder `solusi/2.5`, `salah/2.5`, dan folder Level 3 / Level 7 punya `package.json` berisi `"type": "module"` supaya Node bisa mengimpor file jawabannya sebagai ES Module.
- Level 4 dan 5: tes menyalin/membundel jawaban dari `_maintainer` ke `level-*/.uji-tmp/` supaya `express`, `react`, dll ketemu di `node_modules` level itu. Folder `.uji-tmp` dihapus otomatis dan sudah di-ignore.
- `solusi/ujian-3` adalah jawaban ujian gerbang Level 3. `solusi/4.11/inventaris`, `solusi/5.7/web`, `solusi/5.8/web`, `solusi/5.9/proyek` adalah contoh proyek (bukan untuk dijalankan dengan Next.js/Prisma sungguhan tanpa setup tambahan).

```bash
bash _maintainer/verify.sh
```

Tiap file tes membaca folder jawaban dari variabel `JAWABAN_DIR`; kalau kosong, memakai folder `latihan/` tempat tes itu berada.
Setiap kali mengubah soal atau tes, jalankan `verify.sh` lagi.
