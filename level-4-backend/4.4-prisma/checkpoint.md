# Checkpoint 4.4 (dijawab ke tutor)

1. Apa yang terjadi saat lu menjalankan `prisma migrate dev`? Sebutkan langkahnya, dan file apa yang muncul.
2. Tunjukkan satu relasi di skema lu dan jelasin tiap bagian: field foreign key, field `@relation`, dan field daftar di model seberangnya.
3. Jelasin masalah N+1 ke orang non-teknis pakai analogi (misal belanja ke warung).
4. Di `simpanLaporan`, kenapa audit log harus dibuat lewat `tx`, bukan `db`? Apa yang terjadi kalau create audit log gagal?
5. Kenapa seed harus pakai `upsert`? Ceritakan hasil menjalankan seed dua kali (tugas manual).
6. `omzet` bertipe `BigInt`. Apa yang terjadi kalau lu langsung `res.json(laporan)`? Gimana solusinya?
7. Kenapa fungsi di `query.ts` menerima `db` sebagai parameter, bukan import `prisma` langsung? Apa untungnya buat tes?
8. Prisma membuat client hasil generate. Kenapa folder hasil generate itu biasanya nggak di-commit, sedangkan folder `migrations/` wajib di-commit?
