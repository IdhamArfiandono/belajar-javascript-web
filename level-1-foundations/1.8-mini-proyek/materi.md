# 1.8: Mini Proyek: Pencatat Penjualan Cabang

**Outcome:** lu bikin satu aplikasi terminal utuh dari nol, tanpa bantuan LLM buat nulis kodenya, yang lulus semua tes otomatis.

> Ini versi mungil dari inti Proyek 1 (sistem monitoring cabang): data per cabang, agregasi total, dan ranking. Kalau lu paham ini, lu sudah pegang kerangkanya.

## Aturan main
- Gerbang Level 1. **Tulis kodenya sendiri.** Lu boleh tanya konsep ke tutor ("gimana cara kerja `Object.entries`?"), tapi jangan minta dibikinin fungsinya.
- Kerjain bertahap. Jangan coba nulis semuanya sekaligus.
- Jalanin tes tiap selesai satu fitur, bukan cuma di akhir.

## Peta kerja (bukan jawaban)
Pakai cara dari modul Jembatan: pecah jadi langkah kecil.
1. **Baca perintah.** `const [perintah, ...args] = process.argv.slice(2);` lalu `if / else if` buat tiap perintah. Mulai dengan cuma mencetak perintahnya.
2. **Baca & simpan data.** Fungsi `baca()` (kalau file belum ada, kembalikan `[]`) dan simpan lewat `JSON.stringify`. Boleh pakai versi sync `fs.readFileSync`/`fs.writeFileSync`.
3. **`tambah`** dengan validasi. Rapikan nama cabang seperti di modul 1.5.
4. **`ringkas`**: grouping total per cabang (pola modul 1.5), urutkan dari terbesar. Petunjuk: `Object.entries(...)` lalu `.sort(...)`. Ingat: `sort` mengubah array, dan comparator-nya harus ngurusin angka.
5. **`top`**: ambil yang pertama dari hasil urutan.
6. **Rapikan:** pecah jadi fungsi kecil dengan nama jelas.

Tip: `process.exit(1)` menghentikan program dengan kode "gagal". Terminal dan tes memakai kode ini buat tahu program berhasil atau gagal.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
