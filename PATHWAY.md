# PATHWAY: Peta Belajar JavaScript untuk Web (dibaca tutor dan murid)

Aturan: murid **tidak naik level** sebelum lolos gerbang levelnya.
Status materi: ✅ ada | 📝 outline saja (belum ditulis).
Perkiraan waktu dihitung untuk 3-4 jam belajar per hari. Ini perkiraan kasar, bukan janji.

## Tujuan akhir
Dua proyek portofolio yang sudah di-deploy dan bisa lu jelasin baris per baris:
1. **SiMonCab**: sistem monitoring cabang perusahaan (laporan harian, dashboard, role, alert real-time).
2. **Company Profile + CMS**: website resmi perusahaan dengan panel admin buat ngelola konten.

Plus proyek tambahan pilihan (Level 6).

## Pintu masuk (placement)
| Kondisi murid | Mulai dari |
|---|---|
| Belum pernah nulis JavaScript | Level 1 (modul 1.0) |
| Pernah nulis JS tapi bingung "terus ngapain?" | Modul Jembatan (Level 1) ✅ lalu tes 1.8 |
| Lancar fungsi, array/object, async/await, JSON | Level 2 (tes dulu: 3 tugas kecil) |
| Bisa DOM + fetch, bikin halaman interaktif tanpa framework | Level 3 atau 4 (tes dulu) |
| Bisa bikin REST API + SQL sendiri | Level 5 (tes dulu) |

Placement itu perkiraan. Kalau ternyata terlalu sulit, turun satu pintu, nggak perlu malu.
Prasyarat Level 2: HTML/CSS dasar (struktur halaman, box model, flexbox, grid). Kalau belum, review dulu.

## Level 1: Foundations (JavaScript) ✅ (±3-4 minggu)
Outcome: nulis program JS kecil sendiri dan bisa jelasin cara kerjanya.

| Modul | Isi | Status |
|---|---|---|
| 1.0 | Setup Node.js, terminal, program pertama, jalanin tes | ✅ |
| 1.1 | Variabel, tipe data, input `process.argv`, jebakan `'5' + 3` | ✅ |
| 1.2 | Kondisi, `===`, logika boolean, truthy/falsy | ✅ |
| 1.3 | Loop | ✅ |
| 1.4 | Fungsi, arrow function, `return` vs `console.log`, scope, `module.exports` | ✅ |
| 1.5 | Array, object, string, `map`/`filter`/`reduce`, referensi vs salinan | ✅ |
| 1.6 | Baca error & stack trace, debugging, `?.` `??`, `try/catch` | ✅ |
| 1.7 | Async: Promise, `async`/`await`, JSON, baca/tulis file | ✅ |
| 1.8 | Mini proyek: CLI pencatat penjualan cabang | ✅ |
| Jembatan | Dari syntax ke proyek: pecah masalah, MVP, baca dokumentasi, keluar dari stuck | ✅ |

**Gerbang:** checkpoint tiap modul + mini proyek 1.8 lulus tes tanpa bantuan LLM.

## Level 2: Web Frontend (JS di browser, tanpa framework) ✅ (±4-5 minggu)
Outcome: halaman web interaktif yang ambil data dari API, rapi dan aksesibel, tanpa framework. Setelah itu naik ke TypeScript dengan dasar JavaScript yang sudah kokoh.
Prasyarat: Level 1 lulus + HTML/CSS dasar. Persiapan: `npm install` di folder `level-2-web-frontend` (dijelaskan di modul 2.1).

| Modul | Isi | Status |
|---|---|---|
| 2.1 | Tooling & Git workflow: npm, `package.json`, Vite, ESLint, Prettier, branch + Pull Request | ✅ |
| 2.2 | DOM: seleksi, ubah teks/class/atribut, bikin elemen, XSS dan `innerHTML` | ✅ |
| 2.3 | Event & form: `addEventListener`, event delegation, validasi form, `localStorage` | ✅ |
| 2.4 | HTTP & `fetch`: status code, state memuat/sukses/kosong/error, CORS | ✅ |
| 2.5 | ES Modules & struktur proyek | ✅ |
| 2.6 | CSS & aksesibilitas: custom properties, mobile-first, HTML semantik, fokus keyboard | ✅ |
| 2.7 | Mini proyek: Dashboard Cabang (JavaScript murni) + deploy. **Gerbang JavaScript** | ✅ |
| 2.8 | TypeScript dasar + migrasi dashboard 2.7 ke TypeScript `strict` | ✅ |

**Syarat siap TypeScript (cek sebelum 2.8).** Mulai 2.8 hanya kalau semua benar:
- Lancar `map`/`filter`/`reduce` dan destructuring tanpa contekan.
- Paham Promise, `async`/`await`, dan `try/catch`.
- Bisa baca error dan stack trace sendiri.
- Nyaman dengan `import`/`export` dan memecah kode ke beberapa file.
- Mini proyek 2.7 lulus semua tes **dan** sudah online.
Kalau ada yang belum, ulang modul terkait dulu. Tutor wajib mengecek ini sebelum membuka 2.8.

**Gerbang Level 2:** (1) mini proyek 2.7 lulus semua tes tanpa bantuan LLM buat nulis kodenya, dan online; (2) migrasi 2.8 lulus (`tsc --strict`, tanpa `any`); (3) checkpoint tiap modul lolos.

## Level 3: Applied with AI ✅ (±1 minggu)
Outcome: pakai AI sebagai pair programmer tanpa jadi tergantung dan tanpa ketipu.
Folder: `level-3-applied-ai/`. Nggak butuh `npm install` (Node.js 22.13+).

| Modul | Isi | Status |
|---|---|---|
| 3.1 | Anatomi & batasan LLM: halusinasi, API usang, paket palsu, zero-trust | ✅ |
| 3.2 | Spec & context prompting (R-C-I-E), tes dulu, mutation testing | ✅ |
| 3.3 | Code review & audit keamanan web: secret/`.env`, XSS, injection, path traversal, `npm audit`, cek dependensi | ✅ |

**Gerbang: ujian "Audit Bug AI"** (`level-3-applied-ai/ujian-gerbang/`). Murid dikasih satu file JS buatan AI dengan 3 kelemahan sengaja: (1) satu celah keamanan, (2) satu bug di boundary condition, (3) satu fungsi tidak efisien. Tugas: temukan, jelasin bahayanya, tulis tes yang menangkapnya, lalu perbaiki. Tanpa bantuan LLM.

## Level 4: Backend & Database ✅ (±5-6 minggu)
Outcome: REST API yang aman, bisa dites, punya database, autentikasi, dan role.
Folder: `level-4-backend/`. Persiapan: Node.js 22.18+ dan `npm install` di folder itu.
Mulai Level 4, kode ditulis dengan TypeScript (`strict`) dan dijalankan langsung oleh Node (tanpa build). Tes latihan memakai SQLite bawaan Node atau data di memori; PostgreSQL sungguhan dijalankan lewat Docker.

| Modul | Isi | Status |
|---|---|---|
| 4.1 | Node.js & Express: routing, middleware, error handling, konfigurasi `.env` | ✅ |
| 4.2 | Desain REST API: resource, status code, pagination/filter/sort, dokumentasi (OpenAPI) | ✅ |
| 4.3 | SQL & PostgreSQL: tabel, relasi, JOIN, GROUP BY, index, migrasi | ✅ |
| 4.4 | ORM (Prisma): schema, migrate, query, relasi, transaksi, seeding | ✅ |
| 4.5 | Validasi (Zod), format error konsisten, logging | ✅ |
| 4.6 | Autentikasi: hashing password, session vs JWT, cookie `httpOnly`, rate limit, CORS/CSRF dasar | ✅ |
| 4.7 | Otorisasi: RBAC, cek kepemilikan data (hindari IDOR), audit log | ✅ |
| 4.8 | Testing API: `node:test` + `fetch` (konsepnya sama dengan Vitest + Supertest), isolasi tes, diukur dengan mutan | ✅ |
| 4.9 | Realtime & job terjadwal: SSE, cron idempoten, zona waktu (bahan alert Proyek 1) | ✅ |
| 4.10 | Docker & Docker Compose: app + database | ✅ |
| 4.11 | Mini proyek: API Inventaris Cabang dengan auth + role + tes | ✅ |

**Gerbang:** API lengkap di GitHub (mini proyek 4.11): CRUD, auth + RBAC, validasi, minimal 10 tes hijau, jalan dengan satu perintah `docker compose up`, README + dokumentasi endpoint.

## Level 5: React & Next.js ✅ (±5 minggu)
Outcome: bikin UI modern yang terhubung ke API, dan website yang ramah SEO.
Folder: `level-5-react-next/`. Persiapan: `npm install` di folder itu (untuk tes). Proyek Vite/Next.js sungguhan dibuat terpisah sesuai materi.

| Modul | Isi | Status |
|---|---|---|
| 5.1 | React dasar: komponen, JSX, props, state, event | ✅ |
| 5.2 | Hooks & efek: `useState`, `useEffect`, custom hook, kapan tidak perlu `useEffect` | ✅ |
| 5.3 | Form & validasi: React Hook Form + Zod | ✅ |
| 5.4 | Data fetching & cache: TanStack Query (loading, error, refetch, invalidate) | ✅ |
| 5.5 | Routing, layout, state global | ✅ |
| 5.6 | UI & visualisasi: Tailwind CSS, komponen UI, tabel, chart (Recharts), peta (Leaflet) | ✅ |
| 5.7 | Next.js App Router: server vs client component, layout, data fetching, caching/ISR | ✅ |
| 5.8 | Next.js lanjutan: Route Handlers/Server Actions, auth, middleware, upload, metadata & SEO, optimasi gambar | ✅ |
| 5.9 | Mini proyek: blog atau katalog dengan Next.js + database | ✅ |

**Gerbang:** aplikasi Next.js online dengan halaman publik ter-render di server (SSR/ISR), form + validasi, login, metadata + sitemap, skor Lighthouse SEO dan Accessibility ≥ 90.

## Level 6: Proyek Portofolio ✅ (spec) / 📝 (modul pendamping)
Outcome: dua proyek utama live, plus proyek tambahan, dan lu bisa jelasin setiap keputusan desainnya.
Detail ada di folder `level-6-proyek/`. Aturan AI di Level 3 berlaku.

| Proyek | Intinya | Perkiraan | Spec |
|---|---|---|---|
| P1 SiMonCab | Monitoring cabang: laporan harian, dashboard KPI, peta, alert real-time, RBAC | 5-6 minggu | ✅ `P1-monitoring-cabang.md` |
| P2 Company Profile + CMS | Website resmi perusahaan + panel admin (artikel, layanan, media, SEO) | 4-5 minggu | ✅ `P2-company-profile-cms.md` |
| P3 Pilihan | Portofolio pribadi (disarankan), sistem pengadaan, helpdesk, booking + pembayaran sandbox | 1-3 minggu per proyek | ✅ `P3-proyek-tambahan.md` |

**Gerbang per proyek:** kriteria "siap dipamerkan" di `level-6-proyek/README.md` terpenuhi (live demo, seed data, tes, README dengan arsitektur + ERD).

## Level 7: Shipping & Karier ✅ (±2 minggu, boleh paralel dengan akhir Level 6)
Folder: `level-7-shipping-karier/`. Persiapan: `npm install` di folder itu (untuk tes 7.2).

| Modul | Isi | Status |
|---|---|---|
| 7.1 | Deployment: Docker di server/PaaS, environment variables (12-factor), health check, domain & HTTPS, database managed, backup, rollback, runbook | ✅ |
| 7.2 | CI/CD dengan GitHub Actions: lint, test, build, deploy | ✅ |
| 7.3 | Performa & observability: Lighthouse/Core Web Vitals, latensi p95, logging, error tracking | ✅ |
| 7.4 | Portofolio & karier: README standar, demo singkat, CV dan profil GitHub, persiapan interview (konsep JS, REST, SQL, auth, live coding, jelasin proyek sendiri) | ✅ |
| 7.5 | (Opsional) Kontribusi open source: alur Pull Request | ✅ |

**Gerbang Wisuda:** 2 proyek utama live dengan README lengkap + CV dan profil GitHub siap + minimal 3 simulasi interview bareng tutor. (Opsional: 1 Pull Request yang ke-merge di open source.)

## Saran soal waktu melamar
Jangan nunggu semua level selesai. Begitu **P1 sudah live** dan README-nya rapi, mulai kirim lamaran sambil lanjut P2. Pengalaman interview itu bagian dari belajar.

## Catatan versi
Library web berubah cepat. Tutor dan materi bisa ketinggalan. Untuk apa pun yang spesifik versi (Next.js, React, Prisma, library autentikasi), cek dokumentasi resminya dulu.
