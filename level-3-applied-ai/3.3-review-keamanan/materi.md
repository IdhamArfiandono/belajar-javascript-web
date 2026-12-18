# 3.3: Code Review & Audit Keamanan Web

**Outcome:** lu bisa membaca kode (buatan AI atau manusia) dengan kacamata keamanan, menemukan celah yang paling sering muncul di aplikasi web, dan memperbaikinya.

## 1. Cara nge-review kode: pertanyaan tetap
Tiap kali baca kode, tanya:
1. **Data dari luar masuk lewat mana?** (form, URL, header, file upload, body JSON, hasil API lain). Semua itu **nggak bisa dipercaya**.
2. **Data itu dipakai buat apa?** Ditampilkan ke HTML? Dimasukkan ke query SQL? Dipakai buat nama file? Di situlah celah biasanya muncul.
3. **Ada rahasia di kode?** (API key, password, token).
4. **Kasus batas aman?** (kosong, nol, sangat besar, karakter aneh).
5. **Dependensi apa yang ditambah, dan aman nggak?**

Celah keamanan hampir selalu berbentuk: **data dari luar** + **dipakai mentah-mentah** di tempat yang **punya makna khusus**.

## 2. Rahasia di kode (*hardcoded secret*)
```js
const API_KEY = 'sk_live_51Hx...';   // ❌ ikut ter-commit, kebaca siapa pun yang punya akses repo
const apiKey = process.env.API_KEY;  // ✅ diambil dari environment
```
- Simpan di file `.env` (lokal) dan **masukkan `.env` ke `.gitignore`**. Commit `.env.example` yang isinya nama variabel saja.
- Kalau rahasia **pernah** ter-commit, menghapusnya di commit berikutnya **nggak cukup**: masih ada di riwayat Git. Anggap bocor, **ganti (rotate)** kuncinya.
- Aplikasi sebaiknya **langsung gagal saat start** kalau rahasia wajib nggak ada, daripada error aneh di tengah jalan.
- Ingat 2.4: apa pun yang ada di JavaScript frontend itu publik.

## 3. XSS (*Cross-Site Scripting*)
Udah ketemu di 2.2. Kalau teks dari user dimasukkan ke HTML tanpa di-*escape*, teks itu bisa jadi kode:
```js
const html = `<li>${komentar.nama}</li>`;   // nama = <img src=x onerror=alert(1)> → skrip jalan
```
Perbaikan: pakai `textContent` di DOM, atau **escape** karakter spesial saat membangun string HTML:

| Karakter | Jadi |
|---|---|
| `&` | `&amp;` (harus paling dulu!) |
| `<` | `&lt;` |
| `>` | `&gt;` |
| `"` | `&quot;` |
| `'` | `&#39;` |

Framework modern (React, template engine) otomatis meng-escape, **kecuali** lu pakai jalan pintas seperti `innerHTML` atau `dangerouslySetInnerHTML`.

## 4. SQL Injection
```js
db.prepare(`SELECT * FROM cabang WHERE kota = '${kota}'`).all();   // ❌
```
Kalau `kota` berisi `' OR '1'='1`, query-nya jadi `... WHERE kota = '' OR '1'='1'` → semua baris keluar. Lebih parah lagi bisa menghapus atau mengubah data.
Perbaikan: **parameterized query** (placeholder). Database yang memasukkan nilai, bukan lu yang menyambung string:
```js
db.prepare('SELECT * FROM cabang WHERE kota = ?').all(kota);       // ✅ SQLite (node:sqlite)
await pool.query('SELECT * FROM cabang WHERE kota = $1', [kota]);  // ✅ PostgreSQL (library pg)
```
ORM seperti Prisma otomatis memakai parameter, **kecuali** fungsi "raw" yang menerima string mentah (cek dokumentasinya sebelum memakai).

Di latihan, kita pakai SQLite bawaan Node (`node:sqlite`) supaya nggak perlu install apa-apa:
```js
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');          // database di memori
db.exec('CREATE TABLE cabang (kode TEXT, kota TEXT)');
db.prepare('INSERT INTO cabang VALUES (?, ?)').run('JKT-01', 'Jakarta');
db.prepare('SELECT * FROM cabang WHERE kota = ?').all('Jakarta');   // array of object
```

## 5. Path traversal
```js
fs.readFileSync('uploads/' + namaFile);   // namaFile = '../.env' → baca rahasia server
```
Perbaikan: ubah ke path absolut, lalu pastikan hasilnya **masih di dalam** folder yang diizinkan:
```js
const folder = path.resolve('uploads');
const tujuan = path.resolve(folder, namaFile);
const relatif = path.relative(folder, tujuan);
if (relatif === '' || relatif.startsWith('..') || path.isAbsolute(relatif)) throw new Error('Nama file tidak valid');
```
Lebih aman lagi: jangan pakai nama dari user sama sekali; simpan file dengan nama acak (misal UUID) dan catat nama aslinya di database.

## 6. Dependensi: `npm audit` dan kawan-kawan
- `npm audit`: cek dependensi terhadap database celah keamanan yang diketahui. `npm audit --json` buat dibaca program.
- `npm audit fix`: naikkan versi yang aman **tanpa** perubahan mayor. Perubahan mayor (`--force`) bisa merusak aplikasi; baca changelog dan jalankan tes dulu.
- `npm outdated`: dependensi mana yang ketinggalan versi.
- **Commit `package-lock.json`** supaya semua orang (dan server) install versi yang persis sama. Di CI dan server pakai `npm ci`.
- Celah **di dependensi tidak langsung** (dependensi dari dependensi) juga dihitung. Prioritaskan yang `critical`/`high`, terutama di paket yang benar-benar dipakai saat produksi.
- Ingat 3.1: sebelum menambah paket baru, cek dulu paketnya.

## 7. Daftar cek keamanan singkat (bawa sampai Level 6)
- [ ] Nggak ada rahasia di kode atau riwayat Git; ada `.env.example`.
- [ ] Semua input dari luar divalidasi di **server** (Level 4.5).
- [ ] Query database pakai parameter.
- [ ] Output ke HTML di-escape; nggak ada `innerHTML` dengan data user.
- [ ] Path file dari user dicek atau diganti nama acak.
- [ ] Hak akses dicek di server, bukan cuma disembunyikan di UI (Level 4.7).
- [ ] `npm audit` bersih dari `critical`/`high` yang relevan.
- [ ] Pesan error ke user nggak membocorkan detail internal (stack trace, query).

Ini sebagian dari daftar **OWASP Top 10**, rujukan standar celah aplikasi web. Baca ringkasannya di situs owasp.org.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
