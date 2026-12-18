# Checkpoint 4.10 (dijawab ke tutor)

1. Jelasin beda image dan container pakai analogi sendiri.
2. Kenapa `COPY package.json` ditaruh sebelum `COPY . .`? Apa yang terjadi kalau urutannya dibalik, setiap kali lu ubah satu baris kode?
3. Kenapa `npm ci`, bukan `npm install`, di Dockerfile?
4. Kenapa container sebaiknya nggak jalan sebagai root?
5. Di dalam container `app`, kenapa `DATABASE_URL` memakai host `db`, bukan `localhost`?
6. Apa beda `depends_on: [db]` dengan `depends_on: { db: { condition: service_healthy } }`? Ceritakan error yang muncul tanpa healthcheck.
7. Apa beda `docker compose down` dan `docker compose down -v`? Kapan `-v` berbahaya?
8. Kenapa password nggak boleh ditulis di Dockerfile, walau repo-nya private?
9. Tunjukkan output `docker compose ps` dan satu response API dari container lu (tugas manual).
