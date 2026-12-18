# Checkpoint 4.11: Gerbang Level 4 (dijawab ke tutor TANPA melihat kode)

Sebelum checkpoint: `node test_4_11.js` hijau, `docker compose up` jalan, repo sudah di GitHub.

1. Demo ke tutor: `docker compose up`, login sebagai kepala cabang, catat mutasi `KELUAR`, lalu coba keluarkan melebihi stok. Tunjukkan response tiap langkah.
2. Jelasin alur login dari request masuk sampai cookie terpasang, dan alur request berikutnya sampai server tahu siapa yang login.
3. Kepala cabang 1 mencoba: melihat daftar barang cabang 2, membuka `/api/barang/3`, mengubahnya, dan mencatat mutasi. Untuk tiap percobaan: status apa, dan di bagian kode mana dicegah?
4. Kenapa stok hanya berubah lewat mutasi? Apa yang hilang kalau ada endpoint `PATCH stok` langsung?
5. Dua kepala gudang menekan "keluarkan 5" bersamaan saat stok 7. Gimana implementasi Prisma lu mencegah stok jadi -3? Kenapa "baca stok → cek → tulis" nggak aman?
6. Kenapa `app.ts` bergantung pada interface `Repo`, bukan Prisma langsung? Apa untungnya untuk tes, dan apa harganya?
7. Sebutkan 3 tes lu yang paling penting dan kenapa.
8. Kalau datanya jadi 1 juta barang, query mana yang pertama kali lambat? Index apa yang lu tambahkan?
9. Apa yang belum dikerjakan (tertulis di README)? Kalau punya seminggu lagi, apa yang lu tambah duluan?

Tutor: lulus gerbang kalau murid bisa menjawab 1-6 dengan yakin dan benar. Kalau ragu, minta murid menunjukkan atau mengubah bagian kodenya langsung di depan tutor.
