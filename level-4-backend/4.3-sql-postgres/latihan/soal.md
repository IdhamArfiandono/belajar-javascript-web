# Latihan 4.3

Data latihan: `skema.sql` (tabel `cabang`, `target_bulanan`, `laporan_harian`) dan `seed.sql` (data fiktif). Baca keduanya dulu. Perhatikan: ada cabang nonaktif, cabang tanpa target, cabang yang bolong lapor, dan laporan di luar November.

## Soal 1: query dashboard (`q1.sql` sampai `q6.sql`)
Tiap file berisi **satu** query `SELECT` (boleh diawali `WITH`). Nama kolom hasil dan urutannya harus **persis** seperti diminta (pakai `AS` untuk alias).
"November" = `tanggal` dari `'2026-11-01'` sampai `'2026-11-30'`.

| File | Pertanyaan | Kolom | Urutan |
|---|---|---|---|
| `q1.sql` | Cabang **aktif** di kota Jakarta | `kode`, `nama` | `kode` naik |
| `q2.sql` | Total omzet November per cabang (hanya cabang yang punya laporan November) | `kode`, `total_omzet` | `total_omzet` turun, lalu `kode` |
| `q3.sql` | Cabang **aktif** yang **belum** lapor tanggal `2026-11-05` | `kode`, `nama` | `kode` |
| `q4.sql` | Rata-rata omzet laporan November per **kota**, dibulatkan (`ROUND`), hanya kota yang rata-ratanya **di atas** 1.500.000 | `kota`, `rata_rata` | `rata_rata` turun |
| `q5.sql` | 3 laporan November dengan omzet tertinggi | `kode`, `tanggal`, `omzet` | `omzet` turun, lalu `tanggal` naik |
| `q6.sql` | Capaian November semua cabang yang **punya target** November 2026, **termasuk** yang belum lapor sama sekali (total 0) | `kode`, `target_omzet`, `total_omzet`, `persen` | `persen` turun, lalu `kode` |

Untuk `q6`: `persen = ROUND(total_omzet * 100.0 / target_omzet, 1)`. Ingat jebakan LEFT JOIN di materi poin 4.

## Soal 2: migrasi (`migrasi/001_pengguna.sql`, `migrasi/002_index_laporan.sql`)
**`001_pengguna.sql`**: buat tabel `pengguna`:
- `id` INTEGER primary key, `email` TEXT wajib dan unik, `nama` TEXT wajib,
- `peran` TEXT wajib, hanya boleh `'ADMIN_PUSAT'`, `'ANALIS_PUSAT'`, atau `'KEPALA_CABANG'` (pakai `CHECK`),
- `cabang_id` INTEGER, foreign key ke `cabang(id)`, boleh `NULL`,
- aturan: `KEPALA_CABANG` **wajib** punya `cabang_id`; peran lain **wajib** `NULL`. Tulis sebagai `CHECK` di tingkat tabel.

**`002_index_laporan.sql`**: buat index di `laporan_harian(tanggal)` supaya query "laporan per tanggal" nggak membaca seluruh tabel.

## Soal 3 (manual): coba di PostgreSQL
Nyalakan PostgreSQL lewat Docker (materi poin 10), jalankan `skema.sql`, `seed.sql`, migrasi, lalu `q6.sql`. Screenshot atau salin hasilnya ke tutor. Coba juga `EXPLAIN` untuk query per tanggal sebelum dan sesudah index.

## Tes
Modul ini **nggak butuh** `npm install` (pakai SQLite bawaan Node). Dari folder `latihan`:
```
node test_4_3.js
```
