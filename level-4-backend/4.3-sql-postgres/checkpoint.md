# Checkpoint 4.3 (dijawab ke tutor)

1. Kenapa aturan "satu laporan per cabang per hari" ditulis sebagai `UNIQUE` di database, padahal aplikasi juga sudah ngecek? Ceritakan skenario dua request barengan.
2. Jelasin beda `WHERE` dan `HAVING` pakai contoh `q4` lu.
3. Di `q6`, apa yang terjadi kalau syarat tanggal dipindah ke `WHERE`? Cabang mana yang hilang, dan kenapa?
4. Kenapa `SUM` perlu dibungkus `COALESCE` di `q6`?
5. Tebak hasilnya: `SELECT COUNT(*), COUNT(cabang_id) FROM pengguna` kalau ada 3 baris dan 2 di antaranya `cabang_id`-nya `NULL`.
6. Kenapa uang nggak boleh pakai `FLOAT`? Coba `node -e "console.log(0.1 + 0.2)"` dan hubungkan.
7. Index bikin query cepat. Kenapa nggak pasang index di semua kolom saja?
8. Migrasi `001` sudah jalan di server. Lu sadar kolom `nama` seharusnya `nama_lengkap`. Apa yang lu lakukan?
9. Tunjukkan hasil `q6` dari PostgreSQL sungguhan (tugas manual). Ada perbedaan tampilan dibanding SQLite?
