# Latihan 4.8

`app.ts` di folder ini adalah **API Tugas** yang sudah benar. Baca kodenya sampai paham perilakunya. Jangan diedit.

Ringkasan perilaku:
- Semua endpoint butuh `Authorization: Bearer token-budi` (user 1) atau `Bearer token-sari` (user 2). Lainnya → `401`.
- `GET /api/tugas` → tugas **milik sendiri** saja. `?selesai=true|false` untuk filter (nilai lain → `400`).
- `POST /api/tugas` `{ judul, tenggat? }` → `201` `{ id, judul, selesai: false, tenggat, pemilikId }`. Judul di-trim, panjang 1-100. `tenggat` format `YYYY-MM-DD` atau nggak dikirim (`null`).
- `PATCH /api/tugas/:id` `{ judul?, selesai? }` → `200`. Tugas orang lain atau nggak ada → `404`.
- `DELETE /api/tugas/:id` → `204`. Tugas orang lain atau nggak ada → `404`.

## Soal: `tugas.test.ts`
Tulis tes API untuk `app.ts` memakai `node:test` dan `fetch`. Syarat:
1. Baris import app-nya **wajib** seperti ini (supaya tes lu bisa dijalankan ke versi lain):
   ```ts
   const { buatApp } = await import(process.env.APP_UJI ?? './app.ts');
   ```
2. Minimal **10** tes (`test(...)` atau `it(...)`).
3. Tiap tes memakai app baru (`buatApp()` di dalam tes atau `beforeEach`).
4. Tes lu harus **lulus** di `app.ts` yang benar, dan **gagal** di tiap 8 mutan yang dibuat `test_4_8.js`. Mutan menyerang: hak akses (baca, ubah, hapus milik orang lain), autentikasi, validasi (termasuk batas panjang judul), status code, dan filter.

Jalankan tes lu sendiri:
```bash
node --test tugas.test.ts
```
Lalu nilai kualitasnya:
```bash
node test_4_8.js
```
Kalau ada mutan yang "selamat", pesan tes memberi petunjuk area yang belum lu tes dengan teliti.

## Tips
- Bikin fungsi bantu `minta()` dan `buatTugas()` di file tes lu. Tes jadi pendek.
- Untuk hak akses: Budi membuat tugas, lalu Sari mencoba membaca/mengubah/menghapus. Periksa status **dan** bahwa tugas Budi nggak berubah.
- Untuk batas: judul 100 karakter (`'a'.repeat(100)`) dan 101 karakter.
