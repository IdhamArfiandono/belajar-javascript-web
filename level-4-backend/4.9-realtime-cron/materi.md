# 4.9: Realtime & Job Terjadwal

**Outcome:** lu bisa mengirim notifikasi ke browser tanpa refresh (SSE), menjalankan pengecekan terjadwal yang aman diulang (idempoten), dan menghitung tanggal/batas waktu dengan zona waktu yang benar. Ini bahan langsung untuk fitur alert di Proyek 1.

## 1. Tiga cara "server memberi kabar"
| Cara | Gimana | Cocok untuk |
|---|---|---|
| **Polling** | klien `fetch` tiap N detik | sederhana, data jarang berubah |
| **SSE** (*Server-Sent Events*) | satu koneksi HTTP yang tetap terbuka, server mengirim event **satu arah** | notifikasi, progres, dashboard live |
| **WebSocket** | koneksi dua arah | chat, kolaborasi, game |

Untuk alert SiMonCab, arus datanya satu arah (server → browser), jadi **SSE** paling sederhana: HTTP biasa, otomatis reconnect di browser, dan cookie sesi ikut terkirim.

## 2. SSE di server (Express)
```ts
const klien = new Set<Response>();

app.get('/api/notifikasi/stream', (req, res) => {
  res.set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' });
  res.flushHeaders();               // kirim header sekarang, jangan tunggu body selesai
  res.write(': terhubung\n\n');      // baris diawali ":" = komentar (penanda koneksi hidup)
  klien.add(res);
  req.on('close', () => klien.delete(res));   // WAJIB: buang koneksi yang sudah putus
});

function siarkan(data: object) {
  const pesan = `event: notifikasi\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of klien) res.write(pesan);
}
```
Format event: baris `event: <nama>`, baris `data: <teks>`, lalu **baris kosong** (`\n\n`) sebagai penutup. Lupa `\n\n` = browser nggak pernah menerima eventnya.

## 3. SSE di browser
```js
const sumber = new EventSource('/api/notifikasi/stream');     // cookie ikut terkirim (asal sama)
sumber.addEventListener('notifikasi', (e) => {
  const data = JSON.parse(e.data);
  tampilkanToast(data.pesan);
});
```
Kalau koneksi putus, `EventSource` mencoba menyambung lagi sendiri. Notifikasi yang terlewat saat putus tetap bisa dilihat lewat `GET /api/notifikasi` (riwayat di database). **SSE untuk "sekarang", database untuk "riwayat".**

Catatan produksi: kalau server lebih dari satu instance, event dari instance A nggak sampai ke klien yang tersambung ke instance B. Solusinya *pub/sub* (misal Redis). Cukup tahu dulu.

## 4. Job terjadwal (cron)
Pengecekan "cabang mana yang belum lapor setelah jam 21:00" harus jalan sendiri, bukan menunggu ada request.
- `setInterval(cek, 5 * 60 * 1000)` di `server.ts`: sederhana, cukup untuk satu instance.
- Library cron (misal `node-cron`) untuk jadwal seperti "tiap hari 21:05". Cek dokumentasinya.
- Di produksi kadang dipakai scheduler eksternal yang memanggil endpoint/skrip.

Tulis logikanya sebagai **fungsi biasa** (`cekTerlambat()`) yang dipanggil oleh jadwal. Jadwalnya cuma "pemicu". Fungsi itu bisa dites langsung tanpa menunggu jam 21:00 sungguhan.

## 5. Idempoten: aman dijalankan berkali-kali
Cron bisa jalan dua kali (restart server, dua instance, jadwal tiap 5 menit). Tanpa pengaman, satu cabang dapat 12 notifikasi "telat lapor" per jam.
Aturan: **satu cabang, satu tanggal, satu jenis notifikasi = satu notifikasi.** Cek sebelum membuat, dan di database pasang constraint unik (`UNIQUE(jenis, cabang_id, tanggal)`) sebagai penjaga terakhir. Kalau insert bentrok dengan constraint, abaikan (misal `ON CONFLICT DO NOTHING` di PostgreSQL).

## 6. Zona waktu: bug klasik sistem laporan harian
- **Simpan timestamp dalam UTC** (`TIMESTAMPTZ`, `toISOString()`).
- Tapi "tanggal laporan" dan "jam 21:00" itu **waktu lokal WIB** (`Asia/Jakarta`, UTC+7, tanpa daylight saving).
- Jam 00:30 WIB tanggal 6 = **17:30 UTC tanggal 5**. Kalau lu ambil tanggal pakai `toISOString().slice(0, 10)`, hasilnya tanggal 5. Salah satu hari.

Cara aman menghitung tanggal WIB dari `Date`:
```ts
function tanggalWib(d: Date): string {
  return new Date(d.getTime() + 7 * 60 * 60 * 1000).toISOString().slice(0, 10);   // geser +7 jam, lalu baca sebagai UTC
}
// atau: new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta' }).format(d)  → '2026-11-06'
```
Batas 21:00 WIB tanggal `2026-11-05` = `2026-11-05T14:00:00Z`:
```ts
const [th, bl, tg] = '2026-11-05'.split('-').map(Number);
const batas = new Date(Date.UTC(th, bl - 1, tg, 21 - 7));
```
Jangan pakai `new Date()` di dalam fungsi logika. Terima `sekarang` sebagai parameter supaya bisa dites di jam berapa pun (sama seperti 4.6).

## 7. Status cabang (aturan P1)
- `MERAH`: belum lapor setelah batas waktu, **atau** capaian < 70%.
- `KUNING`: lapor terlambat, **atau** capaian 70% sampai < 90%.
- `HIJAU`: lapor tepat waktu **dan** capaian ≥ 90%.
- `MENUNGGU`: batas belum lewat dan belum lapor.
- Capaian harian = omzet ÷ (target bulanan ÷ jumlah hari di bulan itu).
Jumlah hari dalam bulan: `new Date(Date.UTC(tahun, bulan, 0)).getUTCDate()` (hari ke-0 bulan berikutnya = hari terakhir bulan ini; `bulan` di sini 1-12).

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
