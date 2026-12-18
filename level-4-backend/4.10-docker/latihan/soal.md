# Latihan 4.10

Tes modul ini **membaca** file Docker lu dan mengecek praktik pentingnya. Tes **nggak** menjalankan Docker. Menjalankan sungguhan adalah Soal 3 (wajib untuk gerbang).

Pakai app dari modul sebelumnya (misal 4.5 atau 4.7) sebagai isi container: salin `app.ts`, `server.ts`, dan file pendukungnya ke folder `latihan` ini, plus `package.json` dan `package-lock.json` (salin dari `level-4-backend`).

## Soal 1: `Dockerfile` dan `.dockerignore`
`Dockerfile`:
1. `FROM node:<versi>` dengan versi **tertulis** (bukan `latest`, bukan tanpa tag).
2. Ada `WORKDIR`.
3. `ENV NODE_ENV=production`.
4. `COPY package.json` (dan lock file) **sebelum** `COPY . .`.
5. Install pakai `npm ci`.
6. `USER node` sebelum `CMD`.
7. `EXPOSE` port app.
8. `CMD` dalam bentuk array: `CMD ["node", "server.ts"]`.
9. **Tanpa rahasia**: nggak ada `ENV`/`ARG` berisi `PASSWORD`, `SECRET`, `TOKEN`, `KEY`, atau `DATABASE_URL`.

`.dockerignore` minimal berisi `node_modules`, `.env`, dan `.git`.

## Soal 2: `compose.yaml` dan `.env.example`
`compose.yaml` dengan dua service:
- **`db`**:
  - `image: postgres:<versi>` (bukan `latest`).
  - `POSTGRES_PASSWORD` diisi dari variabel (`${POSTGRES_PASSWORD}`), **bukan** ditulis langsung.
  - Volume bernama yang dipasang ke folder data PostgreSQL (target diawali `/var/lib/postgresql`), dan volume itu dideklarasikan di bagian `volumes:` paling bawah.
  - `healthcheck` yang memakai `pg_isready`.
- **`app`**:
  - `build: .`
  - `ports` yang memetakan port app.
  - `depends_on` → `db` dengan `condition: service_healthy`.
  - `DATABASE_URL` yang menunjuk host **`db`** (bukan `localhost`), dan password-nya juga dari variabel.

`.env.example` berisi `POSTGRES_PASSWORD=` dengan nilai contoh (palsu).

## Soal 3 (manual, wajib untuk gerbang)
1. `docker compose config` → pastikan nggak ada error.
2. `docker compose up --build` → app dan db menyala, `docker compose ps` menunjukkan db `healthy`.
3. Akses `http://localhost:3000/...` dari browser atau `curl`.
4. `docker compose down` lalu `up` lagi → data di database masih ada?
5. Tunjukkan ke tutor: output `docker compose ps` dan satu response API.

## Tes
```
node test_4_10.js
```
