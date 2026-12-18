# Checkpoint 4.6 (dijawab ke tutor)

1. Kenapa `sha256(password)` nggak cukup buat nyimpen password? Apa fungsi salt?
2. Jelasin kenapa perbandingan hash pakai `timingSafeEqual`, bukan `===`.
3. Sebutkan 4 atribut cookie sesi lu dan apa yang terjadi kalau masing-masing dihilangkan.
4. Kenapa logout harus menghapus sesi di **server**, bukan cuma cookie di browser?
5. Kenapa login gagal selalu pakai pesan "Email atau password salah"? Apa itu *user enumeration*?
6. Session vs JWT: kapan lu pilih masing-masing? Kenapa SiMonCab cocok pakai session?
7. Jelasin serangan CSRF pakai contoh form di situs jahat. Pertahanan apa saja yang ada di app lu?
8. Kenapa app lu menerima `sekarang: () => number` dan bukan langsung memanggil `Date.now()`?
9. Rate limit lu dihitung per email. Apa kelemahannya? (Petunjuk: penyerang yang mencoba 1 password ke 10.000 email.) Apa tambahannya?
