# Checkpoint 4.1 (dijawab ke tutor)

1. Kenapa `buatApp()` dipisah dari `server.ts`? Apa yang susah kalau app langsung `listen` di file yang sama?
2. Jelasin urutan middleware di app lu dari atas ke bawah. Apa yang terjadi kalau 404 handler ditaruh **paling atas**?
3. Tebak: `GET /api/halo?nama=Budi&nama=Sari`, `req.query.nama` isinya apa? Gimana kode lu menanganinya?
4. Kenapa error handler wajib punya 4 parameter, walau `next` nggak dipakai?
5. Kenapa pesan error asli nggak boleh dikirim ke klien? Kasih contoh pesan error yang berbahaya kalau bocor.
6. Kenapa `bacaConfig` sebaiknya dipanggil sekali saat start, dan apa untungnya kalau aplikasi langsung gagal saat config salah?
7. Tunjukkan output `curl -i` untuk satu request lu. Sebutkan status, satu header, dan body-nya.
8. Apa yang terjadi kalau handler lu lupa `return` setelah `res.status(404).json(...)` lalu di bawahnya ada `res.json(...)` lagi?
