# Checkpoint 7.2 (dijawab ke tutor)

1. Apa beda CI dan CD? Apa yang dibuktikan CI yang nggak bisa dibuktikan "di laptop gue jalan"?
2. Kenapa urutannya lint → test → build?
3. Jelasin baris `if:` di job deploy lu. Apa yang terjadi kalau baris itu dihapus dan seseorang membuka PR?
4. Kenapa token deploy disimpan di GitHub Secrets? Apa yang terjadi kalau token tertulis di `ci.yml` dan repo-nya publik?
5. Apa fungsi `permissions: contents: read` dan `concurrency`?
6. Tunjukkan run Actions yang hijau dan PR yang merah (tugas manual). Apa yang dicegah proteksi branch `main`?
7. Kenapa `npm ci`, bukan `npm install`, di CI?
8. Tes lu butuh PostgreSQL. Dua cara menjalankannya di CI, dan kelebihan/kekurangan masing-masing?
