# 2.4: HTTP & fetch

**Outcome:** lu paham percakapan browser dan server (HTTP), bisa ngambil dan ngirim data pakai `fetch`, dan selalu menangani empat state layar: memuat, sukses, kosong, error.

## 1. Request dan response
Browser (klien) **meminta**, server **menjawab**. Satu permintaan terdiri dari: **URL**, **method**, **header**, dan kadang **body**. Jawabannya berisi **status code**, header, dan body.

| Method | Artinya |
|---|---|
| `GET` | ambil data |
| `POST` | buat data baru |
| `PUT` / `PATCH` | ubah data |
| `DELETE` | hapus data |

**Status code** (angka pertama menunjukkan kelompoknya):
- `2xx` sukses: `200 OK`, `201 Created`, `204 No Content`.
- `3xx` pengalihan.
- `4xx` **kesalahan di sisi klien**: `400` permintaan salah, `401` belum login, `403` dilarang, `404` tidak ada, `422` data tidak valid.
- `5xx` **kesalahan di sisi server**: `500` server error.

Data biasanya dikirim sebagai **JSON** dengan header `Content-Type: application/json`.

## 2. `fetch` dasar
```js
const res = await fetch('/api/cabang');        // 1) tunggu respons masuk
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const data = await res.json();                 // 2) tunggu body dibaca & di-parse (juga Promise!)
```
Ada **dua** `await`: satu buat respons, satu buat membaca body.

## 3. Jebakan terbesar: `fetch` nggak menolak untuk 404 atau 500
`fetch` hanya gagal (reject) kalau **jaringan putus**. Kalau server menjawab `404` atau `500`, `fetch` tetap dianggap berhasil. Cek sendiri `res.ok` (true untuk 200 sampai 299).
```js
try {
  const res = await fetch('/api/cabang');
  if (!res.ok) { /* server menjawab tapi menolak */ }
} catch {
  /* jaringan putus, server mati, atau diblokir CORS */
}
```

## 4. Mengirim data (POST)
```js
const res = await fetch('/api/cabang', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nama: 'Cabang Baru', kota: 'Medan' }),
});
```

## 5. Empat state yang wajib ada
Setiap layar yang mengambil data harus menangani semuanya:
1. **Memuat:** tampilkan `Memuat...` **sebelum** menunggu fetch, bukan sesudahnya.
2. **Sukses:** tampilkan datanya.
3. **Kosong:** server menjawab sukses tapi nggak ada data → `Data kosong`.
4. **Error:** `Gagal memuat (status 500)` atau `Gagal terhubung ke server`.
Aplikasi yang cuma menangani "sukses" itu terlihat rusak begitu internet user lambat.

## 6. DevTools tab Network
Buka F12 → **Network** → filter **Fetch/XHR**. Klik sebuah request buat melihat URL, method, status, header, payload, dan response-nya. Di bagian atas ada **Throttling** (Slow 4G, Offline) buat menguji state memuat dan error. Pakai ini sebelum menebak-nebak.

## 7. CORS: bukan bug JavaScript lu
Browser menerapkan aturan: halaman dari satu asal (domain + port) **nggak boleh membaca** respons dari asal lain, kecuali server itu mengizinkan lewat header `Access-Control-Allow-Origin`. Kalau nggak, Console menampilkan `blocked by CORS policy` dan `fetch` gagal.
- Penyebabnya di **server** (atau konfigurasi proxy dev server), bukan di kode fetch lu.
- Jangan "matikan CORS di browser". Nanti, saat bikin API sendiri (Level 4), lu yang mengatur izinnya.

## 8. Keamanan: frontend itu publik
Semua kode JavaScript di browser bisa dibaca siapa saja. Jangan pernah menaruh **API key rahasia, password, atau token server** di sini. Itu tugas backend.

## 9. Catatan: balapan respons
Kalau user mengetik cepat dan tiap ketikan memicu request, respons lama bisa datang belakangan dan menimpa yang baru. Solusinya (`AbortController`, TanStack Query) kita bahas di Level 5. Cukup tahu masalahnya ada.

## 10. Coba di browser asli: server mini
Di folder `latihan` ada `server-palsu.js`. Jalankan `node server-palsu.js`, buka `http://localhost:3000/halaman_1.html`. Coba juga:
```
node server-palsu.js --lambat=2000
node server-palsu.js --gagal=500
node server-palsu.js --kosong
```
dan lihat tiap state di halaman lu, sambil mengintip tab Network.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
