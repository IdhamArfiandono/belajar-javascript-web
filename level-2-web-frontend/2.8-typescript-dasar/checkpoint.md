# Checkpoint 2.8 (dijawab ke tutor)

1. Tipe TypeScript dihapus sebelum kode dijalankan. Apa konsekuensinya buat data yang datang dari API? Kasih contoh kasus di mana TS "diam saja" padahal datanya salah bentuk.
2. Apa bedanya `any` dan `unknown`? Kapan lu memilih `unknown`?
3. Tulis fungsi `deskripsi(x: string | number | null): string` yang menangani ketiga kemungkinan, memakai narrowing (tanpa `any` dan tanpa `!`).
4. `daftar.find(...)` bisa mengembalikan `undefined`. Bandingkan menangani lewat `if (hasil)` dengan memakai `hasil!`. Kenapa yang kedua berisiko?
5. Kapan lu memakai `interface`, dan kapan harus `type`?
6. Kenapa `(await res.json()) as Cabang[]` itu janji, bukan jaminan? Apa yang akan lu lakukan di aplikasi sungguhan?
7. Tunjukkan satu pesan error TypeScript yang lu temui saat migrasi, jelasin artinya dengan kata-kata lu, dan gimana lu memperbaikinya.
8. Waktu migrasi, pengetahuan JavaScript apa yang paling kepakai? Ada yang masih terasa kurang kokoh?
