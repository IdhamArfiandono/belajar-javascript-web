# 4.2: Desain REST API

**Outcome:** lu bisa merancang API yang "ketebak" oleh developer lain: URL berbasis resource, method dan status code yang tepat, pagination/filter/sort, dan dokumentasi OpenAPI.

## 1. Resource, bukan aksi
REST memandang data sebagai **resource** (benda) yang punya alamat. Aksinya ditentukan **method** HTTP.

| ❌ Gaya aksi | ✅ Gaya resource |
|---|---|
| `GET /api/ambilSemuaCabang` | `GET /api/cabang` |
| `POST /api/tambahCabang` | `POST /api/cabang` |
| `POST /api/hapusCabang?id=3` | `DELETE /api/cabang/3` |
| `GET /api/laporanCabang?cabang=3` | `GET /api/cabang/3/laporan` |

Aturan ringkas: kata benda, konsisten (pilih bentuk tunggal **atau** jamak, jangan campur), huruf kecil, pakai `-` kalau dua kata (`/api/stok-kritis`).

## 2. Method dan artinya
| Method | Untuk | Body request? | Aman diulang? |
|---|---|---|---|
| `GET` | ambil | tidak | ya, nggak mengubah data |
| `POST` | buat baru | ya | **tidak**: dua kali = dua data |
| `PUT` | ganti seluruhnya | ya | ya (*idempotent*) |
| `PATCH` | ubah sebagian | ya | biasanya ya |
| `DELETE` | hapus | tidak | ya |

*Idempotent* = dipanggil sekali atau sepuluh kali, hasil akhirnya sama. Penting saat jaringan putus dan klien mengulang request.

## 3. Status code yang tepat
| Situasi | Status |
|---|---|
| Sukses ambil/ubah | `200 OK` |
| Sukses buat | `201 Created` + header `Location: /api/cabang/7` |
| Sukses hapus, tanpa isi | `204 No Content` (body kosong) |
| Input salah format / nggak lengkap | `400 Bad Request` |
| Belum login | `401 Unauthorized` (4.6) |
| Login tapi nggak boleh | `403 Forbidden` (4.7) |
| Resource nggak ada | `404 Not Found` |
| Bentrok dengan data yang ada (kode sudah dipakai) | `409 Conflict` |
| Error tak terduga di server | `500` |

Klien (frontend, aplikasi lain) **memutuskan** dari status code. Jangan balas `200` dengan `{ "sukses": false }`.

## 4. Bentuk response yang konsisten
Pilih satu bentuk dan pakai di semua endpoint. Contoh yang dipakai di latihan:
```json
// daftar
{ "data": [ { "id": 1, "kode": "JKT-01" } ], "meta": { "page": 1, "limit": 10, "total": 23, "totalHalaman": 3 } }
// satu item
{ "id": 1, "kode": "JKT-01", "nama": "Cabang Pusat", "kota": "Jakarta", "aktif": true }
// error
{ "error": "Cabang tidak ditemukan" }
```
(Di 4.5 format error-nya dibuat lebih kaya.)

## 5. Pagination, filter, sort
Jangan pernah mengembalikan "semua data" tanpa batas: hari ini 20 cabang, tahun depan 20.000 laporan.
```
GET /api/cabang?kota=Jakarta&aktif=true&sort=-nama&page=2&limit=10
```
- **Filter**: field sebagai query (`kota`, `aktif`).
- **Sort**: `sort=nama` naik, `sort=-nama` turun. Hanya izinkan field tertentu (ingat ujian Level 3!).
- **Pagination berbasis halaman**: `page` (mulai 1) dan `limit` (dengan batas maksimal). Urutan proses: **filter → sort → potong halaman**. `total` dihitung **setelah** filter, **sebelum** dipotong.
  ```ts
  const awal = (page - 1) * limit;
  const potongan = hasil.slice(awal, awal + limit);
  const totalHalaman = Math.ceil(total / limit);
  ```
- Query string itu teks. `page=abc`, `page=0`, `limit=1000` harus ditolak dengan `400`, bukan bikin server error atau ngembaliin data aneh.
- Alternatif: pagination berbasis *cursor* (`?after=123`), lebih stabil untuk data yang terus bertambah. Cukup tahu dulu.

## 6. Validasi input secukupnya (dulu)
Di modul ini validasi masih manual (`typeof x === 'string'`). Di 4.5 kita pakai Zod supaya rapi. Prinsipnya sama: **server nggak percaya input**, walau frontend sudah memvalidasi.

## 7. Dokumentasi: OpenAPI
API tanpa dokumentasi = API yang cuma lu yang bisa pakai. **OpenAPI** (dulu Swagger) adalah format standar (JSON/YAML) untuk mendeskripsikan endpoint, parameter, body, dan response.
```json
{
  "openapi": "3.1.0",
  "info": { "title": "API Cabang", "version": "1.0.0" },
  "paths": {
    "/api/cabang/{id}": {
      "get": {
        "summary": "Ambil satu cabang",
        "parameters": [{ "name": "id", "in": "path", "required": true, "schema": { "type": "integer" } }],
        "responses": {
          "200": { "description": "Cabang ditemukan", "content": { "application/json": { "schema": { "$ref": "#/components/schemas/Cabang" } } } },
          "404": { "description": "Tidak ditemukan" }
        }
      }
    }
  },
  "components": { "schemas": { "Cabang": { "type": "object", "properties": { "id": { "type": "integer" } } } } }
}
```
Tempel file lu ke **Swagger Editor** (editor.swagger.io) buat melihat hasilnya dan mengecek error. Di proyek sungguhan, banyak tim membuat dokumen ini otomatis dari skema validasi (misal dari Zod). Cek dokumentasi library-nya kalau mau pakai cara itu.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
