# Latihan 2.6

Bikin halaman **"Tentang Kami" satu halaman** untuk perusahaan fiktif (pakai konten yang masuk akal, bukan lorem ipsum). Taruh di folder **`halaman/`** di dalam `latihan/`:
- `halaman/index.html`
- `halaman/style.css`

## Syarat HTML
1. `<html lang="id">`, `<meta charset>`, `<meta name="viewport" content="width=device-width, initial-scale=1">`, `<title>` yang bermakna, dan `<link rel="stylesheet" href="style.css">`.
2. Elemen semantik: `<header>`, `<nav>`, `<main>`, `<footer>`.
3. **Tepat satu `<h1>`**, dan heading nggak boleh loncat level (h1 → h2 → h3).
4. **Skip link**: tautan (`<a>`) **pertama** di halaman, mengarah ke `#konten`, dan `<main id="konten">` ada.
5. Minimal satu `<img>`, semua `<img>` punya atribut `alt`.
6. Semua `<button>` dan `<a>` punya teks yang terbaca (atau `aria-label`).
7. Form kontak dengan minimal 3 kolom (nama, email, pesan): tiap kolom punya `<label>` (pakai `for`/`id`), kolom email `type="email"`, minimal 2 kolom `required`.

## Syarat CSS
1. Minimal 3 **custom property** di `:root`, dan dipakai lewat `var(--...)` minimal 3 kali.
2. **Mobile-first**: ada `@media (min-width: ...)`.
3. Layout memakai `display: flex` atau `grid`.
4. Ada gaya fokus lewat **`:focus-visible`**.

## Pengecekan manual (nggak dites otomatis)
Jelajahi halaman lu cuma pakai keyboard, zoom 200%, jalankan Lighthouse Accessibility, dan perkecil sampai selebar HP. Catat skor Lighthouse lu, tutor akan menanyakannya.

## Tes
Dari folder `latihan`:
```
node test_2_6.js
```
Kalau tes gagal, baca pesan error di terminal sebelum bertanya ke tutor.
