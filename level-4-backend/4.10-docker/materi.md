# 4.10: Docker & Docker Compose

**Outcome:** lu bisa membungkus API lu jadi *image* Docker, lalu menjalankan API + PostgreSQL bersamaan dengan **satu perintah** `docker compose up`. Ini syarat gerbang Level 4 dan dipakai lagi saat deploy (Level 7).

> Windows: install **Docker Desktop** (pakai backend WSL2). Cek dengan `docker --version` dan `docker compose version`.

## 1. Kenapa Docker?
"Di laptop gue jalan kok" adalah kalimat paling mahal di dunia software. Docker membungkus aplikasi **bersama lingkungannya** (versi Node, dependensi, perintah start) supaya jalan sama persis di laptop lu, laptop reviewer, dan server.
- **Image**: cetakan yang nggak berubah (seperti file installer).
- **Container**: image yang sedang berjalan (seperti aplikasi yang sudah diinstall dan dibuka). Satu image bisa jadi banyak container.
- Container itu ringan: berbagi kernel dengan host, bukan komputer virtual penuh.

## 2. Dockerfile untuk API Node
```dockerfile
# Image dasar. JANGAN "latest": versinya bisa berubah diam-diam
FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production

# 1) Salin daftar dependensi dulu, 2) install.
#    Layer install di-cache selama dua file ini nggak berubah.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
# 3) Baru salin kode
COPY . .

# Jangan jalan sebagai root
USER node
EXPOSE 3000
# Bentuk array (exec form): sinyal stop diterima Node dengan benar
CMD ["node", "server.ts"]
```
Catatan: komentar di Dockerfile harus di **baris sendiri** yang diawali `#`. Komentar di ujung baris instruksi (`FROM node:22 # ...`) bikin build error.

- **Urutan menentukan kecepatan build.** Docker menyimpan hasil tiap langkah (*layer*). Kalau `COPY . .` ditaruh sebelum `npm ci`, tiap ubah satu baris kode → install ulang semua dependensi.
- **`npm ci`**, bukan `npm install`: install persis sesuai `package-lock.json`, lebih cepat dan bisa diulang.
- **`USER node`**: image Node resmi menyediakan user `node`. Kalau ada celah di app, penyerang nggak langsung jadi root di container.
- Kode `.ts` dijalankan langsung oleh Node (type stripping), jadi versi Node di image harus mendukungnya (22.18+). Kalau tim lu memilih build ke JavaScript dulu, pakai *multi-stage build*: tahap 1 build, tahap 2 hanya membawa hasilnya.
- **Rahasia nggak boleh masuk image** (`ENV PASSWORD=...` di Dockerfile = ikut tersimpan di image). Rahasia diberikan saat container jalan.

## 3. `.dockerignore`
Mirip `.gitignore`, untuk `COPY . .`:
```
node_modules
.env
.git
*.log
```
Tanpa ini, `node_modules` dari Windows ikut tersalin (bisa rusak di Linux), dan `.env` lu ikut masuk image.

## 4. Docker Compose: beberapa container sekaligus
```yaml
# compose.yaml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: simoncab
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}      # diambil dari file .env di folder yang sama
      POSTGRES_DB: simoncab
    volumes:
      - data-db:/var/lib/postgresql/data             # data tetap ada walau container dihapus
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U simoncab -d simoncab"]
      interval: 5s
      timeout: 3s
      retries: 10

  app:
    build: .
    ports:
      - "3000:3000"                                   # port-laptop:port-container
    environment:
      DATABASE_URL: postgresql://simoncab:${POSTGRES_PASSWORD}@db:5432/simoncab
    depends_on:
      db:
        condition: service_healthy                    # tunggu database SIAP, bukan sekadar menyala

volumes:
  data-db:
```
Hal yang paling sering bikin bingung:
- **Nama host database = nama service (`db`)**, bukan `localhost`. Di dalam container, `localhost` adalah container itu sendiri.
- **`depends_on` biasa hanya menunggu container dibuat**, bukan databasenya siap menerima koneksi. Pakai `healthcheck` + `condition: service_healthy`.
- **Volume** menyimpan data di luar container. `docker compose down` aman; `docker compose down -v` **menghapus volume (datanya hilang)**.
- Lokasi data di image `postgres` resmi bisa berubah antar versi mayor. Cek bagian *PGDATA* di halaman image `postgres` di Docker Hub untuk versi yang lu pakai.

## 5. Rahasia dan `.env`
Compose otomatis membaca file `.env` di folder yang sama untuk mengganti `${POSTGRES_PASSWORD}`. Jadi:
- `.env` (di-ignore Git): `POSTGRES_PASSWORD=password-lokal-lu`
- `.env.example` (di-commit): `POSTGRES_PASSWORD=ganti-ini`
- `compose.yaml` **nggak** berisi password asli.

## 6. Migrasi saat start
Database baru kosong. Jalankan migrasi sebelum app melayani request, misal:
```yaml
    command: sh -c "npx prisma migrate deploy && node server.ts"
```
atau jalankan manual: `docker compose exec app npx prisma migrate deploy`. (Sesuaikan dengan cara migrasi yang lu pakai di 4.4.)

## 7. Perintah sehari-hari
```bash
docker compose up --build        # build image lalu nyalakan semua (Ctrl+C untuk stop)
docker compose up -d             # jalan di belakang layar
docker compose ps                # status (perhatikan "healthy")
docker compose logs -f app       # lihat log app
docker compose exec db psql -U simoncab    # masuk ke database
docker compose down              # matikan (data di volume tetap ada)
docker compose config            # cek hasil compose.yaml setelah ${...} diganti (cek typo!)
```

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
