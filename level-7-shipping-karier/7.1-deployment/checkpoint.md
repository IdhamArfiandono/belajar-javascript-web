# Checkpoint 7.1 (dijawab ke tutor)

1. Kenapa kode yang sama dipakai di laptop dan produksi, dan yang beda cuma environment variable? Apa risikonya kalau ada `if (produksi) { pakai password X }` di kode?
2. Kenapa aplikasi sebaiknya menolak start kalau `SESSION_SECRET` pendek atau masih "ganti-ini"?
3. Kenapa health check punya batas waktu untuk cek database? Apa yang terjadi di platform kalau health check menggantung?
4. Kenapa cookie sesi produksi butuh HTTPS? Hubungkan dengan atribut `Secure` (4.6).
5. Lu mau menghapus kolom `catatan_lama`. Kenapa dipecah jadi beberapa deploy, dan apa hubungannya dengan rollback?
6. "Backup yang belum pernah di-restore belum tentu backup." Jelasin, lalu ceritakan latihan restore lu.
7. Kenapa image Docker diberi tag versi, bukan cuma `latest`?
8. Tunjukkan URL HTTPS proyek lu, response health check-nya, dan bacakan langkah rollback dari `DEPLOY.md`.
