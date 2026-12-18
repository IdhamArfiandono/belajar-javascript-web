# 4.11: Mini Proyek "API Inventaris Cabang" (Gerbang Level 4)

**Outcome:** satu API lengkap yang lu bangun sendiri dari nol: autentikasi, hak akses per peran, validasi, transaksi stok, tes, Docker, dan dokumentasi. Ini contoh kecil P1 dan materi bagus buat cerita di interview.

> **Aturan AI:** logika inti (hak akses, aturan stok, validasi) **lu tulis sendiri**. AI boleh membantu boilerplate (Dockerfile, README, konfigurasi) dan review, dengan aturan Level 3.

## Cerita
Kantor pusat ingin tahu stok barang di tiap cabang dan diberi tahu saat stok menipis. Kepala cabang mencatat barang masuk/keluar. Analis pusat memantau. Admin pusat mengelola semuanya.

## Peran
| Aksi | ADMIN_PUSAT | ANALIS_PUSAT | KEPALA_CABANG |
|---|---|---|---|
| Lihat barang & mutasi | semua cabang | semua cabang | cabangnya saja |
| Tambah/ubah barang | semua | ❌ | cabangnya saja |
| Hapus barang | ✅ | ❌ | ❌ |
| Catat mutasi (masuk/keluar) | semua | ❌ | cabangnya saja |

## Data
```
cabang   (id, kode UNIQUE, nama)
pengguna (id, email UNIQUE, nama, password_hash, peran, cabang_id NULL)
barang   (id, cabang_id, sku, nama, stok >= 0, stok_minimum >= 0)      UNIQUE(cabang_id, sku)
mutasi   (id, barang_id, jenis MASUK|KELUAR, jumlah > 0, catatan, oleh_id, waktu)
```
- **Stok hanya berubah lewat mutasi.** Nggak ada endpoint yang mengubah `stok` langsung. Jejaknya selalu ada.
- **Stok kritis** = `stok <= stok_minimum`.
- **Stok nggak boleh negatif.** `KELUAR` melebihi stok → ditolak `409`.

## Arsitektur yang diminta: repository
Supaya bisa dites tanpa database **dan** jalan dengan PostgreSQL di produksi:
```
src/
  app.ts            buatApp({ repo, sekarang? }): routing, auth, hak akses, validasi
  repo.ts           interface Repo (kontrak: fungsi apa saja yang dibutuhkan app)
  repo-memori.ts    buatRepoMemori(seed): implementasi di memori (untuk tes)
  repo-prisma.ts    implementasi dengan Prisma + PostgreSQL (untuk produksi)
  password.ts       hashPassword / verifikasiPassword (dari 4.6)
  server.ts         baca config, pilih repo-prisma, listen
tes/
  *.test.ts         tes lu sendiri (minimal 10)
```
`app.ts` hanya bergantung pada **interface** `Repo`, bukan Prisma langsung. Ini sama dengan pola `db` di 4.4 dan `logger` di 4.5: lu bisa menukar implementasinya.
Interface `Repo` lu rancang sendiri (misal `cariBarang(id)`, `daftarBarang(filter)`, `tambahMutasi(...)`). Rancang dulu di kertas sebelum ngoding.

**Mutasi di PostgreSQL harus aman dari balapan:** dua kepala gudang mengeluarkan barang bersamaan. Jangan "baca stok → cek di JavaScript → tulis". Pakai transaksi + update bersyarat, misal `UPDATE barang SET stok = stok - 5 WHERE id = 1 AND stok >= 5` lalu cek jumlah baris yang berubah (di Prisma: `updateMany` dengan `where: { id, stok: { gte: jumlah } }`). Catat mutasinya di transaksi yang sama.

## Langkah kerja yang disarankan
1. Tulis spec 1 halaman: user story tiap peran + kriteria selesai (pakai kata-kata lu).
2. Rancang `Repo` dan bentuk response tiap endpoint (tulis di README bagian Endpoint).
3. `repo-memori.ts` + `app.ts`, sambil menulis tes. Jalankan `node test_4_11.js` sering-sering.
4. Skema Prisma + `repo-prisma.ts` + seed.
5. Dockerfile + `compose.yaml` → `docker compose up` jalan.
6. README rapi. Commit dengan pesan yang jelas. Push ke GitHub.

## Yang dinilai di checkpoint
Bukan cuma tes hijau. Lu harus bisa menjelaskan **tanpa melihat kode**: alur login, gimana kepala cabang A dicegah menyentuh barang cabang B, kenapa stok hanya berubah lewat mutasi, dan gimana mutasi aman dari balapan.

## Detail teknis
Lihat `latihan/soal.md` (kontrak API lengkap) dan `checkpoint.md`.
