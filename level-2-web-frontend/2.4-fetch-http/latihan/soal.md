# Latihan 2.4

## Soal 1: `jawaban_1.js` (skrip untuk `halaman_1.html`)
Halaman punya `<p id="status">` dan `<ul id="hasil">`. Skrip lu mengambil `/api/cabang` (array `{ nama, kota }`) saat halaman dibuka:
1. **Sebelum menunggu**, set teks `#status` jadi `Memuat...`.
2. Sukses dan ada data: kosongkan `#status`, lalu isi `#hasil` dengan satu `<li>` per cabang, teksnya `Cabang Pusat (Jakarta)` (format: `nama (kota)`).
3. Sukses tapi array kosong: `#status` jadi `Data kosong`.
4. Server menjawab status bukan 2xx: `#status` jadi `Gagal memuat (status 500)` (angkanya sesuai status).
5. Jaringan putus (`fetch` melempar error): `#status` jadi `Gagal terhubung ke server`.

## Soal 2: `jawaban_2.js` (dua fungsi)
Tulis dua fungsi `async` (cukup sebagai fungsi biasa di skrip, tanpa DOM):
- **`ambilJson(url)`**: `fetch(url)`, kalau status bukan 2xx **lempar** `new Error('HTTP <status>')` (misal `HTTP 404`), kalau sukses kembalikan JSON-nya.
- **`kirimJson(url, data)`**: kirim `POST` dengan header `Content-Type: application/json` dan body `JSON.stringify(data)`. Kembalikan JSON respons, atau lempar `Error('HTTP <status>')` kalau gagal.

## Lihat di browser asli
Dari folder `latihan`: `node server-palsu.js`, lalu buka `http://localhost:3000/halaman_1.html`. Coba opsi `--lambat=2000`, `--gagal=500`, dan `--kosong` (lihat materi).

## Tes
Dari folder `latihan` (tes memakai fetch palsu, jadi server mini **tidak** perlu menyala):
```
node test_2_4.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
