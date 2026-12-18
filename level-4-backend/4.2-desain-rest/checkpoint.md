# Checkpoint 4.2 (dijawab ke tutor)

1. Ubah endpoint ini ke gaya REST: `POST /api/updateStatusLaporan?id=5`, `GET /api/getLaporanByCabang?cabang=3`, `POST /api/deleteUser`.
2. Kapan pakai `400`, `404`, `409`? Kasih satu contoh nyata dari SiMonCab untuk masing-masing.
3. Kenapa `POST` nggak idempotent tapi `PUT` idempotent? Apa akibatnya kalau klien mengulang `POST` karena jaringan putus? (Bonus: gimana cara mencegah data dobel?)
4. Kenapa `total` di `meta` dihitung **setelah** filter tapi **sebelum** dipotong halaman? Apa yang salah kalau dihitung setelah dipotong?
5. Kenapa `sort` harus dibatasi ke daftar kolom tertentu? Hubungkan dengan ujian Level 3.
6. `buatApp(dataAwal)` lu menyalin datanya. Apa yang terjadi kalau nggak disalin? Kenapa ini bikin tes saling mengganggu?
7. Buka `openapi.json` lu di editor.swagger.io. Tunjukkan satu endpoint dan jelasin apa yang bisa dipelajari developer frontend dari halaman itu.
