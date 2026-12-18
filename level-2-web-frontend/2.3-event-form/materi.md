# 2.3: Event & Form

**Outcome:** lu bisa merespons aksi user (klik, ketik, submit), memakai event delegation, memvalidasi form dengan pesan yang ramah, dan menyimpan data kecil di `localStorage`.

## 1. Event listener
```js
const tombol = document.querySelector('#tambah');
tombol.addEventListener('click', (event) => {
  console.log('diklik!', event.target);
});
```
Event yang sering dipakai: `click`, `input` (tiap ketikan), `change`, `submit`, `keydown`.
Hindari atribut `onclick="..."` di HTML. Pisahkan HTML dan JavaScript.

## 2. Objek event
- `event.target`: elemen yang **sebenarnya** diklik.
- `event.currentTarget`: elemen tempat listener dipasang.
- `event.preventDefault()`: membatalkan aksi bawaan browser (misal form yang reload halaman saat submit).

## 3. Bubbling dan event delegation
Event "menggelembung" naik dari elemen yang diklik ke induknya. Jadi **satu listener di induk** bisa menangani klik semua anaknya, termasuk anak yang baru ditambah nanti.
```js
document.querySelector('#daftar').addEventListener('click', (event) => {
  const li = event.target.closest('li');   // cari <li> terdekat dari yang diklik
  if (li) li.classList.toggle('selesai');
});
```
Ini lebih baik daripada memasang listener ke tiap `<li>` lewat loop, karena `<li>` yang ditambah setelah loop **nggak punya listener**. Itu bug klasik.

## 4. Form
```js
form.addEventListener('submit', (event) => {
  event.preventDefault();                  // jangan reload halaman
  const teks = input.value.trim();         // nilai input selalu string, rapikan dulu
  if (teks === '') {
    pesanError.textContent = 'Teks tugas wajib diisi';
    return;                                // berhenti di sini
  }
  pesanError.textContent = '';
  // ... proses data valid
  input.value = '';                        // kosongkan input
});
```
Tips validasi:
- Atribut HTML `required` dan `type="email"` itu bagus, tapi **jangan jadi satu-satunya pertahanan**. Selalu validasi juga di JavaScript (dan nanti di server).
- Pesan error taruh di elemen khusus dengan `role="alert"` supaya pembaca layar ikut membacakannya.
- Hapus pesan error begitu inputnya sudah benar.

## 5. `localStorage`: simpan data di browser
```js
localStorage.setItem('tugas', JSON.stringify(['A', 'B']));   // hanya bisa menyimpan STRING
const daftar = JSON.parse(localStorage.getItem('tugas'));    // kembali jadi array
```
Jebakan:
- `getItem` mengembalikan `null` kalau belum ada. `JSON.parse(null)` menghasilkan `null`, jadi siapkan nilai default.
- Isinya bisa rusak (diedit user, versi lama). **Bungkus `JSON.parse` dengan `try/catch`.**
- Jangan simpan data sensitif (password, token penting). `localStorage` bisa dibaca skrip apa pun di halaman itu.

## 6. Kesalahan yang sering muncul
- Lupa `preventDefault()` pada form → halaman reload dan data hilang.
- Memasang listener di dalam loop atau di dalam fungsi yang dipanggil berulang, sehingga satu klik memicu banyak handler.
- Membaca `input.value` sebelum `trim()`, jadi spasi doang lolos validasi.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
