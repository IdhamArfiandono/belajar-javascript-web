# 4.3: SQL & PostgreSQL

**Outcome:** lu bisa merancang tabel dengan relasi dan constraint, menulis query untuk dashboard (JOIN, GROUP BY, HAVING, LEFT JOIN), memakai index, dan mengelola perubahan skema lewat migrasi.

> ORM (4.4) memang bikin lu jarang nulis SQL mentah. Tapi query lambat, data dobel, dan bug laporan hampir selalu harus di-debug di level SQL. Interview backend juga hampir pasti nanya SQL.

## 1. Database relasional dalam 1 menit
Data disimpan di **tabel** (baris × kolom). Tiap baris punya **primary key** (`id`) yang unik. Tabel saling terhubung lewat **foreign key**: kolom `laporan_harian.cabang_id` menunjuk `cabang.id`.
Kenapa dipisah, bukan satu tabel besar? Supaya nama cabang ditulis **sekali**. Kalau nama berubah, cukup ubah satu baris.

## 2. Membuat tabel dengan constraint
```sql
CREATE TABLE laporan_harian (
  id         INTEGER PRIMARY KEY,
  cabang_id  INTEGER NOT NULL REFERENCES cabang (id),   -- foreign key
  tanggal    DATE    NOT NULL,
  omzet      BIGINT  NOT NULL CHECK (omzet >= 0),         -- aturan nilai
  UNIQUE (cabang_id, tanggal)                             -- satu laporan per cabang per hari
);
```
**Constraint adalah penjaga terakhir.** Validasi di aplikasi bisa kelewat (bug, dua request barengan, script impor). Constraint di database nggak bisa dilewati.
Tipe penting di PostgreSQL: `INTEGER`/`BIGINT`, `TEXT`, `BOOLEAN`, `DATE`, `TIMESTAMPTZ` (waktu + zona), `NUMERIC(14,2)` (desimal pasti). **Uang: `BIGINT` (rupiah utuh) atau `NUMERIC`, jangan `REAL`/`FLOAT`.**

## 3. SELECT dasar
```sql
SELECT kode, nama FROM cabang
WHERE kota = 'Jakarta' AND aktif = TRUE
ORDER BY kode
LIMIT 10 OFFSET 20;          -- halaman 3 kalau limit 10
```
Urutan logis eksekusi (bukan urutan tulis): `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `LIMIT`. Ini menjelaskan kenapa alias di `SELECT` bisa dipakai di `ORDER BY` tapi **nggak** di `WHERE`.

## 4. JOIN
```sql
SELECT c.kode, l.tanggal, l.omzet
FROM laporan_harian l
JOIN cabang c ON c.id = l.cabang_id;      -- INNER JOIN: hanya baris yang punya pasangan
```
- `JOIN` (INNER): hanya yang cocok di kedua tabel.
- `LEFT JOIN`: **semua** baris tabel kiri, kolom kanan `NULL` kalau nggak ada pasangan. Dipakai untuk "termasuk yang belum punya laporan".

**Jebakan klasik LEFT JOIN:** syarat untuk tabel kanan ditaruh di `WHERE` akan membuang baris yang `NULL`, jadi LEFT JOIN berubah diam-diam jadi INNER JOIN. Taruh syarat tabel kanan di `ON`:
```sql
FROM cabang c
LEFT JOIN laporan_harian l ON l.cabang_id = c.id AND l.tanggal = '2026-11-05'   -- ✅
-- WHERE l.tanggal = '2026-11-05'                                                -- ❌ cabang tanpa laporan hilang
```

## 5. Agregasi: GROUP BY dan HAVING
```sql
SELECT c.kota, COUNT(*) AS jumlah_laporan, SUM(l.omzet) AS total, AVG(l.omzet) AS rata_rata
FROM laporan_harian l JOIN cabang c ON c.id = l.cabang_id
GROUP BY c.kota
HAVING SUM(l.omzet) > 10000000          -- filter SETELAH dikelompokkan
ORDER BY total DESC;
```
- `WHERE` menyaring **baris** sebelum dikelompokkan. `HAVING` menyaring **kelompok**.
- Kolom di `SELECT` yang bukan agregat (`SUM`, `COUNT`, ...) harus ada di `GROUP BY`.
- `COUNT(*)` menghitung baris, `COUNT(kolom)` mengabaikan `NULL`. `SUM` dari nol baris = `NULL`, pakai `COALESCE(SUM(x), 0)`.

## 6. "Yang belum ada": NOT EXISTS
```sql
SELECT c.kode FROM cabang c
WHERE NOT EXISTS (SELECT 1 FROM laporan_harian l WHERE l.cabang_id = c.id AND l.tanggal = '2026-11-05');
```
Ini pertanyaan dashboard paling sering: "cabang mana yang belum lapor hari ini?"

## 7. Mengubah data
```sql
INSERT INTO cabang (kode, nama, kota) VALUES ('MDN-02', 'Cabang Polonia', 'Medan');
UPDATE cabang SET aktif = FALSE WHERE id = 3;      -- TANPA WHERE = semua baris berubah!
DELETE FROM laporan_harian WHERE id = 99;
```
Beberapa perubahan yang harus sukses semua atau batal semua dibungkus **transaksi**: `BEGIN; ... COMMIT;` (atau `ROLLBACK;`). Contoh: memindahkan stok dari gudang A ke B. Lebih lanjut di 4.4.

## 8. Index: daftar isi buku
Tanpa index, `WHERE tanggal = '2026-11-05'` membaca **seluruh** tabel. Dengan index, database langsung lompat ke baris yang dicari.
```sql
CREATE INDEX idx_laporan_harian_tanggal ON laporan_harian (tanggal);
```
- Kolom `PRIMARY KEY` dan `UNIQUE` otomatis punya index.
- Index bikin baca cepat, tapi tulis sedikit lebih lambat dan makan tempat. Pasang di kolom yang sering ada di `WHERE`, `JOIN`, `ORDER BY`.
- Cek rencana eksekusi: PostgreSQL `EXPLAIN ANALYZE SELECT ...`, SQLite `EXPLAIN QUERY PLAN SELECT ...`. Cari kata `Seq Scan` (baca semua) vs `Index Scan`.

## 9. Migrasi: riwayat perubahan skema
Skema database berubah seiring waktu (tambah tabel, tambah kolom, tambah index). **Migrasi** = file SQL bernomor yang dijalankan berurutan:
```
migrasi/001_pengguna.sql
migrasi/002_index_laporan.sql
```
Aturan: migrasi yang **sudah dijalankan di server jangan diedit**. Mau mengubah? Bikin migrasi baru. Tool ORM (4.4) membuat dan mencatat migrasi ini otomatis.

## 10. PostgreSQL sungguhan lewat Docker
Tes latihan memakai SQLite bawaan Node supaya tanpa setup. Tapi lu wajib mencoba PostgreSQL sungguhan:
```bash
docker run --name pg-belajar -e POSTGRES_PASSWORD=belajar -p 5432:5432 -d postgres:17
docker exec -it pg-belajar psql -U postgres
```
Di dalam `psql`: tempel isi `skema.sql`, `seed.sql`, lalu query lu. Perintah berguna: `\dt` (daftar tabel), `\d laporan_harian` (struktur tabel), `\q` (keluar).
(Tag `postgres:17` cuma contoh. Cek versi stabil terbaru di Docker Hub.) Docker dibahas lebih dalam di 4.10.

**Beda kecil SQLite vs PostgreSQL** (yang perlu lu tahu):
| | SQLite | PostgreSQL |
|---|---|---|
| Tipe | longgar (`'abc'` bisa masuk kolom INTEGER) | ketat |
| `BOOLEAN` | disimpan `1`/`0` | `true`/`false` |
| `DATE` | disimpan sebagai teks `'2026-11-05'` | tipe tanggal sungguhan |
| Foreign key | harus diaktifkan (`PRAGMA foreign_keys = ON`) | selalu aktif |
| Cari tanpa peka huruf | `LIKE` | `ILIKE` |

Query di latihan ini sengaja ditulis supaya jalan di keduanya.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
