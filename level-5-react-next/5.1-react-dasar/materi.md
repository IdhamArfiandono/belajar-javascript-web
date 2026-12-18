# 5.1: React Dasar

**Outcome:** lu bisa memecah UI jadi komponen, mengirim data lewat props, menyimpan kondisi dengan state, menangani event, dan menampilkan daftar dengan key yang benar.

## 1. Kenapa React?
Di dashboard 2.7 lu menulis fungsi `tampilkan()` yang menggambar ulang tabel dari *state*. React membuat pola itu jadi aturan: **UI = fungsi(state)**. Lu cukup bilang "kalau datanya begini, tampilannya begini". React yang mengurus mengubah DOM seperlunya.

## 2. Komponen dan JSX
Komponen = fungsi yang mengembalikan JSX. Namanya **diawali huruf besar**.
```tsx
export function KartuCabang({ nama, kota }: { nama: string; kota: string }) {
  return (
    <article className="kartu-cabang">
      <h3>{nama}</h3>
      <p>{kota}</p>
    </article>
  );
}
```
JSX mirip HTML, dengan beberapa beda:
- `className`, bukan `class`. `htmlFor`, bukan `for`.
- `{...}` untuk menyisipkan ekspresi JavaScript: `{nama}`, `{omzet * 100}`, `{aktif ? 'Ya' : 'Tidak'}`.
- Satu komponen mengembalikan **satu** elemen induk (atau fragment `<>...</>`).
- Semua tag harus ditutup: `<img />`, `<input />`.

**XSS otomatis tertangani:** `{nama}` selalu di-escape (seperti `textContent` di 2.2). Jalan pintas `dangerouslySetInnerHTML` mematikan perlindungan itu. Hindari, kecuali HTML-nya sudah disanitasi.

## 3. Props: data dari induk ke anak
```tsx
interface PropsKartu { cabang: Cabang }
function KartuCabang({ cabang }: PropsKartu) { ... }

<KartuCabang cabang={dataCabang} />
```
Props itu **hanya baca**. Anak nggak mengubah props-nya sendiri. Kalau anak perlu "melapor" ke induk, induk mengirim fungsi lewat props (`onPilih={...}`).

## 4. Menampilkan sesuatu secara bersyarat
```tsx
{!aktif && <span className="badge">Nonaktif</span>}
{daftar.length === 0 ? <p>Belum ada cabang</p> : <ul>...</ul>}
```
Hati-hati `{jumlah && <p>...</p>}`: kalau `jumlah` = `0`, React menampilkan angka `0`. Pakai `{jumlah > 0 && ...}`.

## 5. Daftar dan `key`
```tsx
<ul>
  {daftar.map((c) => (
    <li key={c.kode}>
      <KartuCabang cabang={c} />
    </li>
  ))}
</ul>
```
`key` membantu React mengenali item mana yang berubah, bertambah, atau hilang. Pakai id yang **stabil dan unik** (kode cabang, id database). Jangan pakai index array kalau urutan bisa berubah (sortir, hapus): state item bisa "pindah" ke item lain. Lupa `key` → React memberi peringatan di Console.

## 6. State: data yang berubah
```tsx
import { useState } from 'react';

function Penghitung() {
  const [jumlah, setJumlah] = useState(0);     // [nilai sekarang, fungsi pengubah]
  return <button onClick={() => setJumlah(jumlah + 1)}>Diklik {jumlah} kali</button>;
}
```
- Memanggil `setJumlah` → React menjalankan ulang fungsi komponen dengan nilai baru → tampilan berubah.
- **Jangan ubah state langsung** (`jumlah++`, `daftar.push(x)`). Selalu buat nilai baru: `setDaftar([...daftar, x])`.
- Kalau nilai baru bergantung pada nilai lama, pakai bentuk fungsi: `setJumlah((n) => n + 1)`.
- State bersifat lokal per komponen. Dua `<Penghitung />` punya hitungan masing-masing.

## 7. Event
```tsx
<button onClick={() => hapus(c.kode)}>Hapus</button>      // ✅ fungsi yang dipanggil saat klik
<button onClick={hapus(c.kode)}>Hapus</button>            // ❌ langsung dipanggil saat render!
<input onChange={(e) => setKata(e.target.value)} />
```

## 8. Pisahkan logika dari tampilan
Aturan bisnis (status hijau/kuning/merah, batas min/max) taruh di **fungsi murni** di file terpisah. Komponen cukup memanggilnya. Fungsi murni gampang dites, komponen jadi pendek dan mudah dibaca. Ini persis yang dites di latihan.

## 9. Coba di browser: Vite + React
Bikin proyek terpisah (di luar folder latihan):
```bash
npm create vite@latest coba-react -- --template react-ts
cd coba-react
npm install
npm run dev
```
(Nama template bisa berubah. Ikuti petunjuk di vite.dev kalau perintahnya beda.)
Salin komponen latihan lu ke `src/`, pakai di `App.tsx`, dan coba klik-klik. Pasang ekstensi browser **React Developer Tools** untuk melihat komponen, props, dan state.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
