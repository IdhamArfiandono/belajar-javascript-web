# Modul Jembatan: Dari Paham Syntax ke Bikin Proyek

**Outcome:** lu keluar dari *"tutorial hell"* (tahu syntax tapi bengong pas buka layar kosong), bisa memecah ide besar jadi tugas kecil, bisa baca dokumentasi, dan tahu cara keluar saat mentok.

---

## 1. Masalah terbesar setelah paham syntax: layar kosong
Banyak orang selesai belajar loop, fungsi, dan array, lalu bilang: *"Oke, gue paham syntax-nya... terus sekarang gue harus ngapain?"*

Masalahnya bukan lu kurang jago. Lu mencoba mikirin **seluruh proyek sekaligus**. Komputer nggak bisa ngerjain *"bikinin gue sistem monitoring cabang"*. Komputer cuma bisa instruksi mikro: simpan nilai, bandingkan, ulangi.

## 2. Rumus 4 langkah: pecah masalah
Sebelum ngetik satu baris kode pun:

### Langkah 1: Tentukan MVP paling kerdil
Buang semua fitur khayalan. Tanya: **"Apa satu fungsi inti yang kalau jalan, aplikasinya sudah berguna?"**
- Ide: aplikasi catatan tugas.
- MVP: program terminal yang bisa nambah tugas dan menampilkan daftarnya, disimpan ke file JSON.

### Langkah 2: Tulis pseudocode (bahasa manusia, berurutan)
```text
1. Baca perintah dari terminal
2. Kalau "tambah": ambil teks tugas, masukkan ke daftar, simpan ke tugas.json
3. Kalau "lihat": baca tugas.json, tampilkan nomor dan teks tiap tugas
4. Selain itu: tampilkan bantuan
```

### Langkah 3: Petakan pseudocode ke syntax JS yang lu kenal
- "Baca perintah" → `process.argv`
- "Kalau tambah..." → `if (perintah === 'tambah')`
- "Simpan ke file" → `fs.writeFileSync` + `JSON.stringify`
- "Tampilkan tiap tugas" → `for (const [i, t] of daftar.entries())`

### Langkah 4: Ngoding dari bagian paling gampang
Jangan mulai dari yang paling rumit. Mulai dari yang paling lu bisa (misal cuma mencetak perintah yang diterima). Begitu jalan, lu dapat dorongan buat lanjut.

## 3. Cara baca dokumentasi (skill yang bedain pemula dan yang mandiri)
- **MDN Web Docs** (developer.mozilla.org) adalah kamus JavaScript yang paling bisa diandalkan. Cari pakai pola: `mdn array filter`.
- **Dokumentasi Node** (nodejs.org/docs) buat modul seperti `fs` dan `path`.
- Cara baca halaman MDN: (1) kalimat pertama = fungsinya apa, (2) bagian **Syntax** = parameter apa saja, (3) bagian **Return value** = hasil apa, (4) contoh di bawahnya. Coba contohnya di file kecil sebelum dipakai di proyek.

## 4. Protokol keluar saat mentok
Semua programmer mentok. Bedanya cuma cara menanganinya:
1. **Rubber duck:** jelasin masalah baris per baris ke benda di meja (atau ke tutor): *"Gue pengen total nambah, tapi pas dicetak malah NaN..."*. Sering banget jawabannya ketemu pas lu ngomong.
2. **Isolasi di file kecil:** jangan utak-atik proyek 100 baris. Bikin `coba.js` 5 baris cuma buat ngetes potongan yang bikin pusing.
3. **Baca errornya pelan-pelan** (modul 1.6) sebelum nanya siapa pun.
4. **Aturan 45 menit:** kalau mentok di satu hal lebih dari 45 menit tanpa kemajuan, kecilkan masalahnya atau minta hint ke tutor (ikuti tangga hint di `TUTOR.md`).
5. **Commit kecil-kecil:** tiap fitur kecil yang jalan, commit. Kalau lu ngerusak sesuatu, lu bisa balik ke titik aman.

## 5. Diskusi dengan AI: teman mikir, bukan mesin contekan
Contoh pertanyaan yang bagus: *"Ini pseudocode gue buat ngitung total per cabang. Menurut lu ada skenario yang kelewat? Jangan tulis kodenya."*
Contoh yang bikin lu nggak belajar: *"Bikinin aplikasinya."*

---

## Checkpoint
Buka `checkpoint.md` dan jawab langsung ke tutor.
