# 2.2: DOM

**Outcome:** lu bisa memilih, mengubah, membuat, dan menghapus elemen halaman lewat JavaScript, dan paham kenapa `innerHTML` dengan data dari luar itu pintu masuk serangan.

## Apa itu DOM?
Browser membaca HTML lu lalu menyusunnya jadi **pohon objek** yang disebut DOM (Document Object Model). JavaScript bisa membaca dan mengubah pohon itu, dan layar langsung ikut berubah. Semua framework (React, Vue, dll) pada akhirnya melakukan ini juga.

## 1. Memilih elemen
```js
const judul = document.querySelector('#judul');       // satu elemen pertama yang cocok (selector CSS)
const semuaItem = document.querySelectorAll('.item'); // semua yang cocok (NodeList)
```
- Kalau nggak ada yang cocok, `querySelector` mengembalikan **`null`**. Memakainya langsung memunculkan `TypeError: Cannot read properties of null` (kenalan lama dari modul 1.6).
- `NodeList` mirip array tapi bukan array. Ubah dulu kalau perlu method array: `[...semuaItem].map(...)`. Untuk loop, `for (const el of semuaItem)` boleh.

## 2. Membaca dan mengubah isi
```js
judul.textContent = 'Daftar Cabang';   // ganti TEKS (aman)
```
**`textContent` vs `innerHTML`:**
- `textContent` memperlakukan semuanya sebagai **teks biasa**.
- `innerHTML` memperlakukan semuanya sebagai **HTML** yang akan di-parse dan dijalankan.
```js
const input = '<img src=x onerror=alert(1)>'; // misal dari kolom komentar user
el.innerHTML = input;    // ❌ browser bikin <img>, lalu kode onerror ke-eksekusi (XSS)
el.textContent = input;  // ✅ tampil sebagai teks apa adanya
```
Itu namanya **XSS (Cross-Site Scripting)**, salah satu celah web paling umum. **Aturan lu: data dari luar (user, API, URL) tidak pernah masuk lewat `innerHTML`.** Pakai `textContent`.

## 3. Class, atribut, dan data-*
```js
judul.classList.add('aktif');
judul.classList.remove('aktif');
judul.classList.toggle('aktif');       // ada → hapus, tidak ada → tambah
judul.classList.contains('aktif');     // true/false

judul.setAttribute('data-versi', '1');
judul.getAttribute('data-versi');      // '1'
judul.dataset.versi;                   // '1' (cara pendek untuk atribut data-*)
```
Ubah tampilan lewat **class** (urusan CSS), jangan menulis gaya satu-satu lewat JavaScript.

## 4. Membuat dan menghapus elemen
```js
const li = document.createElement('li');
li.textContent = 'Jakarta';
li.classList.add('kota');
document.querySelector('#daftar').append(li);   // tambah di akhir

wadah.replaceChildren();   // kosongkan isi wadah
li.remove();               // hapus elemen ini
```
Pola yang bakal lu pakai terus: **kosongkan wadah → loop data → buat elemen → tempel.**

## 5. Kapan skrip dijalankan?
Skrip yang berjalan sebelum elemennya ada akan menemukan `null`. Taruh `<script>` di **akhir `<body>`**, atau pakai atribut `defer`, atau `type="module"` (otomatis ditunda).

## 6. Coba di browser asli
Buka `latihan/halaman_1.html` di browser (klik dua kali, atau pakai ekstensi Live Server di VS Code). Buka **DevTools** (F12): tab **Elements** menunjukkan DOM yang hidup, tab **Console** menunjukkan error. Setelah lu bikin `jawaban_1.js`, refresh halamannya dan lihat hasilnya.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
