# Checkpoint 4.5 (dijawab ke tutor)

1. Form di frontend sudah memvalidasi. Kenapa server tetap wajib validasi? Tunjukkan cara melewati form pakai `curl`.
2. Apa itu *mass assignment*? Gimana `hasil.data` dari Zod melindungi lu? Kasih contoh field berbahaya di SiMonCab.
3. Kenapa `'2026-02-30'` lolos regex tapi harus ditolak? Jelasin cara `refine` lu mengeceknya.
4. Kenapa query string perlu `z.coerce`? Apa yang terjadi kalau pakai `z.number()` biasa untuk `?page=2`?
5. Jelasin alur error di app lu: dari `throw new AppError(...)` di handler sampai JSON sampai ke klien.
6. Kenapa log harus terstruktur dan punya request id? Ceritakan gimana lu bakal melacak laporan user "tadi error pas simpan laporan".
7. Sebutkan 3 hal yang **nggak boleh** masuk log, dan kenapa.
8. Kenapa logger dikirim lewat `buatApp({ logger })`, bukan langsung pakai `console`?
