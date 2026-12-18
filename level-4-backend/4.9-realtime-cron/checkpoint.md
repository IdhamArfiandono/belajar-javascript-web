# Checkpoint 4.9 (dijawab ke tutor)

1. Polling, SSE, WebSocket: kenapa SSE dipilih untuk alert SiMonCab? Kapan lu bakal pindah ke WebSocket?
2. Tulis format satu event SSE lengkap dari ingatan. Apa yang terjadi kalau `\n\n` di akhir lupa ditulis?
3. Kenapa klien SSE harus dihapus saat `close`? Apa akibatnya kalau dibiarkan?
4. Kenapa `cekTerlambat` harus idempoten? Sebutkan dua situasi nyata yang bikin cron jalan dua kali.
5. Selain pengecekan di kode, apa penjaga idempotensi di database? Tulis constraint-nya.
6. Jam 00:30 WIB tanggal 6. `new Date().toISOString().slice(0, 10)` menghasilkan tanggal berapa, dan kenapa itu bug di sistem laporan harian?
7. Kenapa laporan yang dikirim tepat 21:00:00 dianggap tepat waktu? Tunjukkan tes yang menjaganya.
8. Server lu di-scale jadi 2 instance. Apa yang rusak di fitur SSE, dan apa solusinya (cukup gambaran)?
