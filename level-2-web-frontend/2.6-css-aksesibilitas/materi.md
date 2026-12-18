# 2.6: CSS & Aksesibilitas Level Produksi

**Outcome:** lu bisa bikin halaman yang rapi di HP maupun desktop, mudah dirawat (custom properties), dan **bisa dipakai semua orang**, termasuk pengguna keyboard dan pembaca layar.

> Aksesibilitas bukan "fitur tambahan". Di banyak perusahaan itu syarat, dan itu juga bikin HTML lu lebih rapi dan lebih baik buat SEO (penting buat proyek Company Profile nanti).

## 1. Custom properties (variabel CSS)
```css
:root {
  --warna-utama: #0b5cad;
  --jarak: 1rem;
}
.tombol {
  background: var(--warna-utama);
  padding: var(--jarak);
}
```
Ubah satu nilai di `:root`, seluruh situs ikut berubah. Dasar dari tema gelap/terang dan sistem desain.

## 2. Responsif mobile-first
Tulis gaya dasar untuk **layar kecil** dulu, lalu **tambahkan** untuk layar lebih besar:
```css
.situs { display: flex; flex-direction: column; }

@media (min-width: 48rem) {      /* mulai dari lebar ±768px */
  .situs { flex-direction: row; }
}
```
Wajib ada di `<head>`: `<meta name="viewport" content="width=device-width, initial-scale=1">`. Tanpa ini HP menampilkan halaman versi desktop yang diperkecil.
Alat bantu layout fleksibel:
```css
.kartu-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); /* kolom otomatis menyesuaikan */
  gap: 1rem;
}
h1 { font-size: clamp(1.5rem, 4vw, 2.5rem); }                   /* ukuran huruf mengalir */
img { max-width: 100%; height: auto; }
```

## 3. HTML semantik
Pakai elemen sesuai maknanya: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>`, `<button>` (untuk aksi), `<a>` (untuk pindah halaman). **Pembaca layar dan mesin pencari memakai struktur ini.**
- Satu `<h1>` per halaman, dan **heading berurutan** (h1 → h2 → h3, jangan loncat).
- `<div>` yang diklik pakai JavaScript itu bukan tombol: nggak bisa difokus lewat keyboard. Pakai `<button>`.

## 4. Gambar dan form
- `<img alt="...">`: gambar informatif butuh deskripsi singkat. Gambar murni hiasan pakai `alt=""` (kosong, tapi atributnya tetap ada).
- Setiap kolom form butuh **label** yang terhubung:
```html
<label for="email">Email</label>
<input id="email" name="email" type="email" required />
```
`placeholder` bukan pengganti label (hilang saat mengetik). `type="email"` memberi keyboard dan validasi yang tepat di HP.

## 5. Fokus keyboard
Banyak orang memakai keyboard saja. Coba **tekan Tab** di halaman lu: urutan fokusnya masuk akal? Fokusnya kelihatan?
```css
a:focus-visible, button:focus-visible, input:focus-visible {
  outline: 3px solid var(--warna-utama);
  outline-offset: 2px;
}
```
**Jangan** menulis `outline: none` tanpa pengganti. Itu menghilangkan penunjuk posisi buat pengguna keyboard.
**Skip link** (tautan pertama di halaman) membiarkan pengguna keyboard melompati menu:
```html
<a class="lewati" href="#konten">Lewati ke konten utama</a>
...
<main id="konten">...</main>
```
(sembunyikan secara visual sampai difokus, lihat contoh di soal).

## 6. Kontras warna dan gerak
- Teks biasa butuh rasio kontras minimal **4.5 : 1** terhadap latar (standar WCAG AA). Cek di DevTools: klik color picker pada properti `color`, ada indikator kontrasnya.
- Hormati pengguna yang nggak nyaman dengan animasi: `@media (prefers-reduced-motion: reduce) { * { animation: none; transition: none; } }`.

## 7. Cara mengecek manual (lakukan, jangan cuma percaya tes)
1. **Keyboard saja:** cabut tangan dari mouse, jelajahi seluruh halaman pakai Tab, Enter, dan Spasi.
2. **Zoom 200%:** apakah layout masih utuh?
3. **Lighthouse** (DevTools → Lighthouse → Accessibility): targetkan skor 90+.
4. Perkecil jendela browser sampai selebar HP.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
