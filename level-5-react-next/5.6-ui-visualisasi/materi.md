# 5.6: UI & Visualisasi (Tailwind, Tabel, Chart, Peta)

**Outcome:** lu bisa menyusun UI dashboard yang rapi dengan Tailwind, membuat tabel yang bisa disortir dan aksesibel, serta menyiapkan data dengan benar untuk chart (Recharts) dan peta (Leaflet). Ini semua bahan dashboard P1.

## 1. Tailwind CSS: kelas utilitas
Alih-alih menulis CSS terpisah, lu menyusun gaya dari kelas kecil:
```tsx
<article className="rounded-lg border p-4 shadow-sm md:p-6">
  <h3 className="text-lg font-semibold">Cabang Pusat</h3>
  <p className="text-sm text-gray-600">Jakarta</p>
</article>
```
- `md:p-6` = padding 6 **mulai** layar medium. Mobile-first, sama seperti 2.6.
- Konsisten karena semua nilai (warna, jarak, ukuran) diambil dari skala yang sama.
- Kalau kelasnya berulang, jadikan **komponen** (`<Kartu>`), bukan menyalin kelasnya ke mana-mana.
> Cara instalasi Tailwind berubah antar versi mayor. Ikuti tailwindcss.com untuk Vite atau Next.js.

Library komponen (misal yang berbasis Radix/shadcn) memberi tombol, dialog, dropdown yang sudah aksesibel. Pakai untuk komponen interaktif rumit (dialog, combobox) daripada bikin sendiri dari nol.

## 2. Tabel data yang benar
```html
<table>
  <caption>Daftar cabang</caption>
  <thead>
    <tr>
      <th scope="col" aria-sort="ascending"><button type="button">Nama</button></th>
      <th scope="col" aria-sort="none"><button type="button">Omzet</button></th>
    </tr>
  </thead>
  <tbody>...</tbody>
</table>
```
- Data tabular = `<table>`, bukan tumpukan `<div>`. Pembaca layar bisa membacakan "kolom Omzet, baris 3".
- Header yang bisa diklik berisi `<button>` (bisa difokus keyboard), dan `aria-sort` di `<th>` memberi tahu arah urutan.
- **Sortir di fungsi murni**, komponen hanya menampilkan. Perhatikan: angka diurutkan sebagai angka (`10` setelah `9`), teks pakai `localeCompare`, dan nilai kosong taruh di akhir.
- Data ratusan ribu baris: sortir/filter/pagination di **server** (4.2), dan kalau tetap banyak di layar, pakai *virtualisasi* (hanya render baris yang terlihat).

## 3. Chart dengan Recharts
Recharts menggambar chart dari **array objek**:
```tsx
<ResponsiveContainer width="100%" height={300}>
  <LineChart data={tren}>               {/* tren = [{ tanggal: '2026-11-01', omzet: 2500000 }, ...] */}
    <XAxis dataKey="tanggal" />
    <YAxis />
    <Tooltip />
    <Line dataKey="omzet" />
  </LineChart>
</ResponsiveContainer>
```
Bagian tersulit justru **menyiapkan datanya**:
- **Tanggal bolong**: hari tanpa laporan nggak muncul di data. Tanpa diisi, garis langsung menyambung dari tanggal 1 ke 5 seolah nggak ada apa-apa. Isi hari kosong dengan `0` (atau `null` kalau lu mau garisnya putus) supaya sumbu waktunya jujur.
- Urutkan berdasarkan waktu.
- Format angka di sumbu/tooltip (`2,5 jt`, bukan `2500000`).
> Cek recharts.org untuk API versi lu.

## 4. Peta dengan Leaflet
Leaflet (dan `react-leaflet`) menampilkan peta dari *tile* OpenStreetMap plus marker:
```tsx
<MapContainer center={[-2.5, 118]} zoom={5} style={{ height: 400 }}>
  <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap contributors" />
  {marker.map((m) => <CircleMarker key={m.id} center={m.posisi} pathOptions={{ color: m.warna }}><Tooltip>{m.label}</Tooltip></CircleMarker>)}
</MapContainer>
```
- Data cabang bisa punya koordinat kosong atau salah ketik. **Saring** sebelum digambar, jangan biarkan satu data rusak bikin peta error.
- Leaflet butuh `window`. Di Next.js, komponen peta harus jalan di client saja (dibahas di 5.7).
- Atribusi OpenStreetMap wajib ditampilkan. Untuk trafik besar, cek kebijakan penggunaan tile-nya.

## 5. Warna dan status
- **Jangan hanya warna.** Status hijau/kuning/merah juga ditulis sebagai teks atau ikon. Sekitar 1 dari 12 laki-laki buta warna merah-hijau.
- Simpan pemetaan status → warna di **satu tempat** (konstanta), dipakai tabel, chart, dan peta. Konsisten di seluruh dashboard.
- Cek kontras teks (DevTools → Lighthouse atau panel Accessibility).

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
