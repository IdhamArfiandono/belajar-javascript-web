# Level 4: Backend & Database

**Outcome:** lu bisa bikin REST API yang aman, punya database, autentikasi, hak akses per peran, bisa dites otomatis, dan jalan dengan satu perintah `docker compose up`.

> Ini level paling panjang dan paling "ditanyain interview". Hampir semua lowongan full-stack nanya: REST, SQL, auth, dan "gimana lu mastiin user A nggak bisa lihat data user B?". Jawabannya ada di level ini.

Prasyarat: Level 3 lulus (termasuk ujian "Audit Bug AI").

## Persiapan (sekali saja)
1. **Node.js 22.18 ke atas** (cek: `node -v`). Disarankan versi LTS terbaru. Level ini menjalankan file `.ts` **langsung** dengan Node (fitur *type stripping*), tanpa build.
2. Di folder `level-4-backend` (folder ini), jalankan:
   ```bash
   npm install
   ```
   Ini memasang Express, Zod, TypeScript, dan tipe-tipenya.
3. (Mulai modul 4.3) **Docker Desktop**, buat menjalankan PostgreSQL. Nggak wajib buat lolos tes, tapi wajib buat gerbang level.

## TypeScript tanpa build: tiga aturan
Mulai Level 4 semua kode ditulis TypeScript `strict`. Node menghapus tipe lalu menjalankan kodenya, jadi:
1. Import file lokal **pakai akhiran `.ts`**: `import { buatApp } from './app.ts';`
2. Import yang isinya **cuma tipe** pakai `import type`: `import type { Request, Response } from 'express';`
3. Hanya sintaks yang "bisa dihapus": **jangan** pakai `enum`, `namespace`, atau `constructor(private x: string)`. Ganti `enum` dengan union string: `type Peran = 'ADMIN_PUSAT' | 'ANALIS_PUSAT' | 'KEPALA_CABANG'`.

Node **nggak** mengecek tipe. Yang mengecek adalah `tsc`:
```bash
npm run cek-tipe      # tsc membaca tsconfig.json di folder ini
```
Biasakan menjalankannya sebelum commit. Tes otomatis mengecek perilaku, `cek-tipe` mengecek tipe.

## Cara tes bekerja
Sama seperti sebelumnya: `node test_4_x.js` dari folder `latihan/` tiap modul. Tes menyalakan app lu di port acak, lalu mengirim request HTTP sungguhan ke sana. Database di tes memakai **SQLite bawaan Node** (`node:sqlite`) atau data di memori supaya cepat dan tanpa setup. PostgreSQL sungguhan lu jalankan sendiri lewat Docker (dijelaskan di modul 4.3 dan 4.10).
Pesan `ExperimentalWarning: SQLite is an experimental feature` itu normal.

## Modul
- **4.1 Node.js & Express**: routing, middleware, error handling, konfigurasi `.env`.
- **4.2 Desain REST API**: resource, status code, pagination/filter/sort, dokumentasi OpenAPI.
- **4.3 SQL & PostgreSQL**: tabel, relasi, JOIN, GROUP BY, index, migrasi.
- **4.4 ORM (Prisma)**: schema, migrate, query, relasi, transaksi, seeding.
- **4.5 Validasi & error**: Zod, format error konsisten, logging.
- **4.6 Autentikasi**: hashing password, sesi cookie `httpOnly`, session vs JWT, rate limit, CORS/CSRF dasar.
- **4.7 Otorisasi**: RBAC, cek kepemilikan data (IDOR), audit log.
- **4.8 Testing API**: nulis tes API sendiri dengan `node:test` + `fetch`, diukur pakai mutan.
- **4.9 Realtime & job terjadwal**: SSE, cron, zona waktu, idempotensi.
- **4.10 Docker & Docker Compose**: app + PostgreSQL dalam satu perintah.
- **4.11 Mini proyek**: API Inventaris Cabang dengan auth + peran + tes. **Gerbang Level 4.**

## Aturan AI di level ini
Aturan Level 3 berlaku: AI boleh nulis kode kalau lu sudah nulis spec singkat, punya tes, dan bisa jelasin tiap barisnya. **Pengecualian:** logika hak akses (4.7) dan mini proyek 4.11 lu tulis sendiri.

## 🏆 Gerbang Lulus Level 4
API lengkap di GitHub (mini proyek 4.11):
1. `node test_4_11.js` hijau semua.
2. CRUD, auth + RBAC, validasi, **minimal 10 tes lu sendiri** yang hijau.
3. Jalan dengan satu perintah `docker compose up` (app + PostgreSQL), dan lu tunjukkan ke tutor.
4. README berisi cara jalanin + dokumentasi endpoint.
5. Checkpoint tiap modul lolos.
