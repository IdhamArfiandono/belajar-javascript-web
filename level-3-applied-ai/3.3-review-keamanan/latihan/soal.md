# Latihan 3.3

## Soal 1: `jawaban_1.js` (perbaiki kode AI)
Buka `kode_ai_3.js`. Semua fungsinya jalan, tapi tiap fungsi punya celah keamanan.
**Langkah 1 (wajib, sebelum ngoding):** tulis di catatan lu: celahnya apa, contoh input penyerang, dan akibatnya. Tutor akan nanya ini di checkpoint.
**Langkah 2:** bikin `jawaban_1.js` yang meng-export versi aman:

- **`ambilApiKey(env = process.env)`**: kembalikan `env.API_KEY`. Kalau nggak ada atau string kosong, lempar `Error` dengan pesan `'API_KEY belum diset'`. Nggak boleh ada kunci apa pun yang ditulis langsung di file.
- **`cariCabangPerKota(db, kota)`**: sama seperti versi AI (kolom `kode, nama, kota`, urut `kode`), tapi pakai **parameterized query** (`?`). Input `' OR '1'='1` harus menghasilkan array kosong.
- **`escapeHtml(teks)`**: ganti `&`, `<`, `>`, `"`, `'` jadi `&amp;`, `&lt;`, `&gt;`, `&quot;`, `&#39;`. (Ingat: `&` dulu.)
- **`renderKomentar(komentar)`**: format sama seperti versi AI, tapi `nama` dan `isi` di-escape pakai `escapeHtml`.
- **`lokasiUpload(namaFile, folder = 'uploads')`**: kembalikan **path absolut** file di dalam `folder`. Kalau hasilnya keluar dari folder itu (misal `../.env`, `a/../../x`, path absolut seperti `/etc/passwd`), atau `namaFile` kosong, lempar `Error('Nama file tidak valid')`.

## Soal 2: `audit.js` (baca laporan `npm audit`)
`contoh-audit.json` adalah contoh hasil `npm audit --json` (nama paket dan celahnya **fiktif**, buat latihan saja). Buka dan pelajari strukturnya dulu.
Export fungsi `ringkasAudit(laporan)` (`laporan` = objek hasil `JSON.parse`) yang mengembalikan:
```js
{
  total: 7,                                            // dari metadata.vulnerabilities.total
  perTingkat: { critical: 3, high: 2, moderate: 1, low: 1, info: 0 },   // dari metadata.vulnerabilities
  prioritas: [...],       // nama paket yang isDirect: true DAN severity critical atau high,
                          // urut: critical dulu, lalu high; yang setingkat urut abjad
  tanpaPerbaikan: [...],  // nama paket yang fixAvailable === false, urut abjad
  perbaikanMayor: [...],  // nama paket yang fixAvailable berupa objek dengan isSemVerMajor: true, urut abjad
}
```
Laporan tanpa celah (`vulnerabilities: {}`) harus menghasilkan semua array kosong.

## Tugas manual (dibahas di checkpoint)
1. Kalau lu sudah pernah `npm install` di `level-2-web-frontend`, jalankan `npm audit` di sana. Ceritain hasilnya ke tutor (wajar kalau bersih).
2. Cek `.gitignore` di folder belajar lu: apakah `.env` sudah masuk?

## Tes
Dari folder `latihan`:
```
node test_3_3.js
```
Pesan `ExperimentalWarning: SQLite ...` itu normal.
