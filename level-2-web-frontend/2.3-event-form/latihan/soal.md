# Latihan 2.3

Seperti 2.2: ada `halaman_1.html` dan `halaman_2.html`. Bikin skripnya, lihat hasilnya di browser, lalu jalankan tes. Skrip berjalan di browser, bukan di `node`.

## Soal 1: `jawaban_1.js`
Dengan `halaman_1.html`:
1. Tombol `#tambah` menambah angka di `#hitung` satu per klik. Tombol `#kurang` mengurangi satu, tapi **tidak boleh di bawah 0**.
2. Klik pada `<li>` mana pun di `#daftar` menambah class `selesai` ke `<li>` itu, klik lagi menghapusnya (toggle).
3. Ini harus tetap jalan untuk `<li>` yang **ditambahkan setelah skrip berjalan** (tes sengaja menambahkannya). Petunjuk: apa nama teknik di materi yang menyelesaikan ini?

## Soal 2: `jawaban_2.js`
Dengan `halaman_2.html` (form `#form-tugas`, input `#teks`, pesan `#error`, daftar `#tugas-list`):
1. Saat form di-submit: batalkan aksi bawaan browser.
2. Ambil teks dari `#teks` dan `trim()`. Kalau kosong, isi `#error` dengan `Teks tugas wajib diisi` dan jangan tambah apa pun.
3. Kalau valid: kosongkan `#error`, tambahkan `<li>` berisi teksnya ke `#tugas-list`, dan kosongkan input.
4. Daftar tugas disimpan di `localStorage` dengan kunci **`tugas`** (array string dalam bentuk JSON), dan dimuat kembali saat halaman dibuka.
5. Kalau data di `localStorage` rusak (bukan JSON valid), skrip jangan crash: anggap daftarnya kosong.

## Tes
Dari folder `latihan`:
```
node test_2_3.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
