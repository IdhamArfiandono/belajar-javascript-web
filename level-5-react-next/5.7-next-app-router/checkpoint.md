# Checkpoint 5.7 (dijawab ke tutor)

1. Buka View Page Source halaman detail artikel di Next.js dan di proyek Vite. Apa bedanya, dan kenapa itu penting untuk SEO?
2. Kapan sebuah komponen harus jadi client component? Kenapa sebaiknya sekecil mungkin?
3. Apa yang terjadi kalau client component meng-import `lib/data.ts` yang berisi koneksi database? Apa gunanya `import 'server-only'`?
4. Kenapa aturan "artikel mana yang boleh tampil" ada di `lib/artikel.ts`, dan dipakai baik di beranda, detail, maupun `generateStaticParams`? Ceritakan bug kalau halaman detail mencari artikel sendiri tanpa `cariArtikel`.
5. Jelasin beda halaman statis, dinamis, dan ISR. Tunjukkan output `npm run build` lu dan bacakan tanda tiap rute.
6. `export const revalidate = 60` artinya apa persisnya? Kapan admin perlu `revalidatePath` alih-alih menunggu?
7. Kenapa di versi Next.js lu `params` di-`await`? Di mana lu mengecek hal seperti ini?
8. Props apa yang **nggak** bisa dikirim dari server component ke client component, dan kenapa?
