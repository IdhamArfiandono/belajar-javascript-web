# 5.8: Next.js Lanjutan (Route Handler, Server Action, Auth, Upload, SEO)

**Outcome:** lu bisa membuat endpoint dan aksi form di Next.js dengan aman, melindungi halaman admin, menerima upload gambar tanpa membuka celah, dan membuat halaman yang "dimengerti" mesin pencari (metadata, Open Graph, sitemap, JSON-LD).

> ⚠️ Bagian ini paling cepat berubah di ekosistem Next.js: nama file middleware (versi baru memakai nama lain), API caching/revalidasi, dan library autentikasi. Konsep keamanannya stabil. **Detail API: nextjs.org dan dokumentasi library untuk versi lu.**

## 1. Route Handler: API di dalam Next.js
```ts
// app/api/kontak/route.ts
export async function POST(request: Request) {
  const body = await request.json();
  ...
  return Response.json({ ok: true }, { status: 201 });
}
```
Memakai `Request`/`Response` standar Web, sama dengan `fetch` di browser. Semua pelajaran Level 4 berlaku: **validasi** (Zod), **status code** yang tepat, format error konsisten, jangan bocorkan detail error.
Supaya bisa dites tanpa menjalankan Next.js, taruh logikanya di fungsi pembuat handler yang menerima dependensi (pola `buatApp({ repo })` di 4.11):
```ts
// lib/kontak.ts
export function buatHandlerKontak(simpan: (data: PesanKontak) => Promise<void>) {
  return async (request: Request): Promise<Response> => { ... };
}
// app/api/kontak/route.ts
export const POST = buatHandlerKontak(simpanPesanKeDatabase);
```

## 2. Server Action: fungsi server yang dipanggil dari form
```ts
'use server';
export async function terbitkanArtikel(formData: FormData) {
  const sesi = await ambilSesi();                       // 1) siapa ini?
  if (!sesi || !['ADMIN', 'EDITOR'].includes(sesi.peran)) throw new Error('Dilarang');   // 2) boleh?
  const hasil = skemaArtikel.safeParse(Object.fromEntries(formData));                   // 3) valid?
  if (!hasil.success) return { error: ... };
  await simpan(hasil.data);
  revalidatePath('/artikel');                            // 4) halaman publik ter-update tanpa deploy ulang
}
```
**Penting:** Server Action pada dasarnya adalah **endpoint publik** yang bisa dipanggil siapa saja yang tahu caranya. Menyembunyikan tombol di halaman admin nggak cukup. **Cek sesi dan peran di dalam setiap action**, persis seperti di 4.7.

## 3. Autentikasi di Next.js
Untuk P2, pakai library yang direkomendasikan dokumentasi Next.js saat lu mengerjakannya (misal Auth.js atau Better Auth). Konsep dari 4.6 tetap: password di-hash, sesi di cookie `httpOnly`, peran dicek di server.
Perlindungan halaman admin berlapis:
1. **Middleware** (di versi terbaru Next.js namanya bisa `proxy.ts`, cek dokumentasi): pemeriksaan cepat sebelum request masuk, misal "nggak ada cookie sesi → redirect ke `/login`". Ini lapisan **kenyamanan**, bukan satu-satunya penjaga.
2. **Di halaman/layout admin dan di setiap Server Action/Route Handler**: verifikasi sesi sungguhan dan peran. Ini lapisan **keamanan**.

## 4. Upload file dengan aman
File dari user = input paling berbahaya. Aturan:
- **Batasi tipe** (`image/jpeg`, `image/png`, `image/webp`) dan **ukuran** (misal 2 MB). Tolak sisanya.
- **Jangan percaya `file.type` dan nama file**: keduanya dikirim browser dan bisa dipalsukan. Cek juga **tanda tangan byte** (*magic number*) di awal file:
  | Tipe | Byte awal |
  |---|---|
  | JPEG | `FF D8 FF` |
  | PNG | `89 50 4E 47 0D 0A 1A 0A` |
  | WebP | `52 49 46 46` (`RIFF`) ... lalu `57 45 42 50` (`WEBP`) di byte ke-8 sampai 11 |
- **Jangan pakai nama file dari user** (ingat path traversal 3.3). Simpan dengan nama acak (`crypto.randomUUID()`) + ekstensi dari tipe yang sudah diverifikasi.
- **Jangan izinkan SVG** dari user sembarangan: SVG bisa berisi skrip.
- Di hosting serverless, disk lokal **hilang** setelah request selesai. Produksi pakai object storage (S3-compatible) atau layanan gambar.

## 5. Metadata dan SEO
```tsx
export async function generateMetadata({ params }): Promise<Metadata> {
  const artikel = ...;
  return metadataArtikel(artikel, BASE_URL);   // title, description, canonical, Open Graph
}
```
- **title & description** unik per halaman. Ini yang tampil di hasil pencarian.
- **canonical URL**: alamat "resmi" halaman, mencegah konten dianggap duplikat.
- **Open Graph** (`og:title`, `og:image`, ...): tampilan saat link dibagikan di media sosial/WhatsApp.
- **`sitemap.xml`** (file `app/sitemap.ts`) dan **`robots.txt`** (`app/robots.ts`): daftar halaman untuk mesin pencari, dan halaman mana yang jangan dirayapi (`/admin`, `/api`). **Draft jangan masuk sitemap.**
- **JSON-LD**: data terstruktur (schema.org) di `<script type="application/ld+json">`. Hati-hati: kalau isinya dari data user (judul artikel), string `</script>` di dalamnya bisa "keluar" dari tag script (XSS). Escape `<` jadi `<` sebelum disisipkan.

Uji hasilnya: Lighthouse (kategori SEO), dan alat validasi data terstruktur/rich results dari Google.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
