# Checkpoint 4.7 (dijawab ke tutor)

1. Jawab seperti di interview: "Gimana lu memastikan kepala cabang A nggak bisa lihat data cabang B?" Sebutkan **semua** tempat pengecekannya (daftar, detail, buat, ubah, hapus).
2. Apa itu IDOR? Tunjukkan baris di app lu yang mencegahnya.
3. Kenapa laporan cabang lain dibalas `404`, bukan `403`? Kapan `403` tetap dipakai di app lu?
4. Kenapa aturan hak akses ditulis di satu fungsi `boleh()`? Apa yang terjadi kalau aturannya disebar di tiap handler?
5. Kepala cabang mengirim `PATCH` dengan `{ "omzet": 1, "cabangId": 5 }`. Apa yang terjadi di app lu, dan kenapa itu penting?
6. Kenapa percobaan yang **ditolak** nggak masuk audit log di latihan ini? Dalam kondisi apa lu justru mau mencatat percobaan yang ditolak?
7. Frontend sudah menyembunyikan tombol "Hapus" untuk kepala cabang. Kenapa server tetap harus mengecek?
8. Di database, gimana lu membuat `GET /api/laporan` untuk kepala cabang tetap cepat walau ada sejuta laporan? (Petunjuk: `where` + index.)
