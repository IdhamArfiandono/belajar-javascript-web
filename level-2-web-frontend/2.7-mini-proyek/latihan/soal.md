# Latihan 2.7: Ujian Mini Proyek Level 2 (Dashboard Cabang)

Bikin proyek Vite bernama **`dashboard-cabang`** di dalam folder `latihan/` ini. Aplikasinya menampilkan daftar cabang dari file JSON.

## Data
Aplikasi mengambil data lewat `fetch('./data/cabang.json')` (taruh filenya di `public/data/cabang.json`; contoh isinya ada di `data-contoh/cabang.json`). Bentuk datanya array:
```json
{ "kode": "JKT-01", "nama": "Jakarta Pusat", "kota": "Jakarta", "omzet": 120000000, "target": 100000000 }
```

## Kontrak HTML (id dan atribut harus persis)
| Elemen | Fungsinya |
|---|---|
| `#status` | teks state (memuat, kosong, error, tidak ada hasil) |
| `#cari` | `<input>` kolom pencarian |
| `#total-omzet` | total omzet semua cabang |
| `#jumlah-merah` | jumlah cabang berstatus merah (dari semua data) |
| `#tabel-cabang` | `<table>` dengan `<thead>` dan `<tbody>` |
| `th[data-sort]` di dalam `#tabel-cabang` | header yang bisa diklik. Nilai `data-sort`: `nama`, `kota`, `omzet`, `capaian` |

Entry JavaScript dimuat di `index.html` lewat `<script type="module" src="/src/main.js"></script>` (seperti bawaan Vite).
Tiap baris `<tr>` di `<tbody>` punya sel dengan class: **`td.nama`, `td.kota`, `td.omzet`, `td.capaian`, `td.status`**.

## Perilaku
1. **Memuat:** begitu halaman dibuka, `#status` berisi `Memuat...` sampai data datang. Saat sukses, `#status` dikosongkan.
2. **State lain:** data kosong → `Data kosong`; status HTTP bukan 2xx → `Gagal memuat (status 500)` (sesuai status); jaringan putus → `Gagal terhubung ke server`. Di semua kasus ini tabel kosong.
3. **Isi baris:** urutan awal sama dengan urutan data.
   - `td.omzet`: `Rp 120.000.000` (titik ribuan).
   - `td.capaian`: `omzet / target × 100`, **dibulatkan** ke bilangan bulat, plus `%` (misal `120%`).
   - `td.status`: teks `Hijau`, `Kuning`, atau `Merah`, **dan** class yang sama dalam huruf kecil (`hijau`, `kuning`, `merah`) di `td.status`.
4. **Aturan status** (dari rasio asli, **bukan** dari persen yang sudah dibulatkan):
   - rasio ≥ 0,9 → hijau
   - rasio ≥ 0,7 → kuning
   - selain itu → merah
5. **Ringkasan:** `#total-omzet` berisi `Rp ` + total omzet **semua** data (titik ribuan). `#jumlah-merah` berisi jumlah cabang merah di **semua** data, sebagai angka.
6. **Urut:** klik `th[data-sort]` pertama kali = **menaik**, klik lagi pada kolom yang sama = **menurun**, klik kolom lain = mulai lagi dari **menaik**. `capaian` diurutkan berdasarkan rasio asli.
7. **Cari:** mengetik di `#cari` menyaring baris yang `nama` **atau** `kota`-nya mengandung kata itu (nggak peduli huruf besar-kecil, spasi pinggir diabaikan). Kalau nggak ada yang cocok, tabel kosong dan `#status` berisi `Tidak ada hasil`. Kalau kolom dikosongkan, semua baris kembali dan `#status` kosong.
8. **Cari dan urut harus bekerja bersamaan.**
9. **Keamanan:** nilai dari data (nama, kota) tampil sebagai teks biasa. Nggak boleh dieksekusi sebagai HTML.

## Syarat kualitas (nggak dites otomatis, tutor menanyakannya)
- Responsif di layar HP dan lolos cek aksesibilitas dasar (label untuk `#cari`, heading, kontras, fokus keyboard).
- ESLint dan Prettier bersih.
- **Sudah online** (URL publik), dan Lighthouse Accessibility ≥ 90.

## Tes
Pastikan `npm install` sudah dijalankan di folder level-2. Dari folder `latihan`:
```
node test_2_7.js
```
Tes menggabungkan `index.html` dan kode lu (lewat esbuild), menjalankannya di browser palsu dengan data palsu, lalu mengecek perilakunya. Pastikan semua tes ✔ sebelum lanjut!
