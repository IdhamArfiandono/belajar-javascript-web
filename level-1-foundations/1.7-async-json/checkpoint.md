# Checkpoint 1.7 (dijawab ke tutor)

1. Tebak urutan output, lalu jelasin kenapa:
   ```js
   console.log('A');
   setTimeout(() => console.log('B'), 0);
   console.log('C');
   ```
2. Apa yang dicetak `console.log(tunda(10, 'x'))` kalau lu lupa `await`? Kenapa bukan `'x'`?
3. Jelasin tiga status Promise dengan analogi lu sendiri (misal pesan makanan).
4. Kenapa teks ini gagal di `JSON.parse`? `{ nama: 'Budi', }`. Sebutkan minimal dua kesalahan.
5. Kapan `try/catch` wajib ada di fungsi yang baca file?
6. Apa bedanya menjalankan tiga `await` berurutan dengan `await Promise.all([...])` kalau masing-masing butuh 1 detik?
