# 4.7: Otorisasi (RBAC, IDOR, Audit Log)

**Outcome:** lu bisa memastikan tiap user hanya melakukan yang boleh ia lakukan, **di server**, termasuk mencegah user membaca data milik orang lain hanya dengan mengganti angka di URL, dan mencatat siapa mengubah apa.

> Ini pertanyaan interview favorit: *"Gimana lu memastikan kepala cabang A nggak bisa lihat data cabang B?"* Jawaban "tombolnya disembunyiin di frontend" = gagal.

## 1. Tiga lapis pertanyaan
Untuk tiap request:
1. **Siapa kamu?** (autentikasi, 4.6) → nggak tahu → `401`.
2. **Kamu boleh melihat data ini?** → nggak boleh → biasanya `404` (pura-pura nggak ada).
3. **Kamu boleh melakukan aksi ini?** → boleh lihat tapi nggak boleh ubah → `403`.

## 2. RBAC: hak akses berdasarkan peran
*Role-Based Access Control*: hak akses ditentukan peran. Contoh SiMonCab (`P1-monitoring-cabang.md`):
| Aksi pada laporan | ADMIN_PUSAT | ANALIS_PUSAT | KEPALA_CABANG |
|---|---|---|---|
| baca | semua | semua | **cabangnya sendiri** |
| buat | semua | ❌ | **cabangnya sendiri** |
| ubah | semua | ❌ | **cabangnya sendiri** |
| hapus | semua | ❌ | ❌ |

Perhatikan: kepala cabang bukan cuma dibatasi **peran**, tapi juga **kepemilikan data** (cabang mana). RBAC murni nggak cukup.

## 3. Tulis aturannya di SATU tempat
Jangan sebar `if (user.peran === ...)` di 20 handler. Bikin **fungsi kebijakan** murni yang gampang dites:
```ts
export function boleh(aktor: Aktor, aksi: Aksi, laporan: { cabangId: number }): boolean {
  if (aktor.peran === 'ADMIN_PUSAT') return true;
  if (aktor.peran === 'ANALIS_PUSAT') return aksi === 'baca';
  // KEPALA_CABANG
  return aksi !== 'hapus' && laporan.cabangId === aktor.cabangId;
}
```
Handler cukup memanggil `boleh(...)`. Kalau aturan berubah ("analis sekarang boleh export"), cuma satu fungsi yang diubah, dan tesnya menjaga.

## 4. IDOR: ganti angka di URL
*Insecure Direct Object Reference*. Kepala cabang 4 membuka `/api/laporan/17` (miliknya). Iseng ganti jadi `/api/laporan/18`, ternyata laporan cabang 5 tampil. Ini salah satu celah paling umum di aplikasi nyata.
Pencegahan: **setiap** endpoint yang menerima id harus mengecek kepemilikan, bukan cuma "sudah login".
```ts
const laporan = cari(id);
if (!laporan || !boleh(aktor, 'baca', laporan)) return 404;   // sama persis dengan "nggak ada"
if (!boleh(aktor, 'ubah', laporan)) return 403;
```
**Kenapa 404, bukan 403?** `403` memberi tahu penyerang "data ini ada, kamu cuma nggak boleh". `404` nggak membocorkan apa pun. (Beberapa tim memilih 403 demi kejelasan. Yang penting konsisten dan disadari.)

Daftar data juga harus difilter: `GET /api/laporan` untuk kepala cabang hanya mengembalikan cabangnya sendiri, **walau** ia mengirim `?cabangId=5`. Di database, filter ini dimasukkan ke `where` (jangan ambil semua lalu filter di JavaScript kalau datanya besar).

## 5. Mass assignment versi otorisasi
Kepala cabang mengirim `PATCH /api/laporan/17` dengan body `{ "omzet": 5000000, "cabangId": 5 }`. Kalau server menyalin semua field, laporannya "pindah" ke cabang lain. Atau `POST` dengan `cabangId` cabang lain. Pertahanan:
- Validasi body dengan skema yang **hanya** berisi field yang boleh diubah (4.5).
- Untuk `POST` oleh kepala cabang: `cabangId` harus sama dengan cabangnya (atau diisi server dari sesi, bukan dari body).

## 6. Audit log
Untuk data penting (laporan, target, user), catat:
```json
{ "aktorId": 2, "aksi": "UBAH", "entitas": "laporan", "entitasId": 17,
  "sebelum": { "omzet": 2500000 }, "sesudah": { "omzet": 2750000 }, "waktu": "2026-11-05T14:03:00.000Z" }
```
Gunanya: investigasi ("siapa yang mengubah omzet kemarin?"), kepatuhan, dan bahan diskusi saat data dipertanyakan. Audit log hanya boleh **ditambah**, nggak boleh diubah atau dihapus lewat API, dan biasanya hanya admin yang boleh membacanya. Idealnya ditulis dalam **transaksi yang sama** dengan perubahan datanya (4.4).

## 7. Di mana mengecek?
**Selalu di server, di tiap endpoint.** Frontend menyembunyikan tombol itu untuk kenyamanan saja. Dan tulis **tes** untuk skenario lintas cabang: itu bukti paling meyakinkan di README dan di interview.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
