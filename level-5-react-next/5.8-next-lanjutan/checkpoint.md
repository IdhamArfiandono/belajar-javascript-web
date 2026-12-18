# Checkpoint 5.8 (dijawab ke tutor)

1. Kenapa Server Action harus mengecek sesi dan peran di dalam fungsinya sendiri, walau tombolnya cuma ada di halaman admin?
2. Middleware/proxy sudah me-redirect `/admin` kalau belum login. Kenapa itu belum cukup?
3. Jelasin honeypot: kenapa balasannya `200 { ok: true }`, bukan `400`?
4. User mengunggah file `foto.jpg` dengan `type: image/jpeg`, tapi isinya HTML. Gimana `validasiUpload` lu menangkapnya? Kenapa `file.type` nggak bisa dipercaya?
5. Kenapa nama file dari user nggak dipakai untuk menyimpan? Hubungkan dengan 3.3.
6. Judul artikel berisi `</script><script>...`. Apa yang terjadi di JSON-LD tanpa `amankanJsonLd`?
7. Apa fungsi canonical URL dan Open Graph? Tunjukkan contoh hasil dari halaman lu.
8. Kenapa draft dan artikel terjadwal nggak boleh masuk sitemap? Fungsi mana yang menjaminnya, dan kenapa fungsi itu sama dengan yang dipakai halaman?
9. Di hosting serverless, file upload di disk lokal hilang. Apa solusinya di P2?
