# 4.6: Autentikasi

**Outcome:** lu bisa menyimpan password dengan aman, membuat login berbasis sesi dengan cookie yang aman, memahami kapan pakai session vs JWT, dan menangkal serangan umum (tebak password, CSRF).

> Autentikasi = **siapa kamu?** (login). Otorisasi = **boleh apa?** (4.7). Dua hal beda, sering tertukar di interview.

> ⚠️ Di proyek sungguhan, pertimbangkan library autentikasi yang sudah teruji. Tapi lu **wajib** paham cara kerjanya, karena library pun bisa salah dipakai. Modul ini membangunnya dari nol supaya lu paham tiap bagian.

## 1. Password: jangan pernah disimpan apa adanya
Kalau database bocor (dan itu sering terjadi), password user ikut bocor, dan banyak orang memakai password yang sama di tempat lain.
- ❌ Teks asli.
- ❌ Hash cepat (`md5`, `sha256`): komputer bisa mencoba miliaran tebakan per detik.
- ✅ **Fungsi hash password yang sengaja lambat + salt**: `scrypt` (bawaan Node), `bcrypt`, atau `argon2`.

**Salt** = data acak unik per user, disimpan bersama hash. Dua user dengan password sama punya hash berbeda, dan tabel tebakan yang dihitung sebelumnya jadi nggak berguna.
```ts
import crypto from 'node:crypto';
import { promisify } from 'node:util';
const scrypt = promisify(crypto.scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString('hex')}$${hash.toString('hex')}`;   // simpan salt bersama hash
}
```
Verifikasi: ambil salt dari string tersimpan, hitung ulang hash dari password yang diketik, lalu bandingkan dengan **`crypto.timingSafeEqual`**. Perbandingan biasa (`===`) berhenti di karakter pertama yang beda, sehingga waktunya bisa dipakai menebak sedikit demi sedikit. Panjang buffer harus sama dulu sebelum memanggil `timingSafeEqual` (kalau beda, dia melempar error).

## 2. Sesi berbasis cookie
Setelah login berhasil, server membuat **session id** acak, menyimpan `sessionId → userId` (di memori untuk latihan; di produksi di database atau Redis), lalu mengirimnya sebagai cookie:
```ts
const sid = crypto.randomBytes(32).toString('hex');   // 64 karakter acak, mustahil ditebak
sesi.set(sid, { userId: user.id, kedaluwarsa: Date.now() + DELAPAN_JAM });
res.cookie('sid', sid, { httpOnly: true, sameSite: 'lax', secure: produksi, path: '/', maxAge: DELAPAN_JAM });
```
Browser otomatis mengirim cookie itu di request berikutnya (header `Cookie: sid=...`). Server membaca header itu, mencari sesinya, dan tahu siapa yang login.
Membaca cookie: pakai library `cookie-parser`, atau pecah sendiri header `req.headers.cookie` (`'a=1; sid=abc'`).

**Atribut cookie yang wajib lu paham:**
| Atribut | Fungsi |
|---|---|
| `HttpOnly` | JavaScript di halaman **nggak bisa** membaca cookie. Kalau ada celah XSS, sesi nggak langsung dicuri |
| `Secure` | hanya dikirim lewat HTTPS. Nyalakan di produksi (localhost biasanya pakai HTTP) |
| `SameSite=Lax` | cookie nggak ikut di request POST dari situs lain → menangkal sebagian besar CSRF |
| `Max-Age` | umur cookie (detik). Sesi di server juga harus punya batas waktu |

**Logout** = hapus sesi **di server** + hapus cookie di browser. Kalau cuma hapus cookie, session id yang dicuri tetap bisa dipakai.
**Buat session id baru tiap login** (jangan pakai ulang yang lama) supaya penyerang nggak bisa "menitipkan" session id ke korban (*session fixation*).

## 3. Session vs JWT
| | Session + cookie | JWT (token bertanda tangan) |
|---|---|---|
| Disimpan di server? | ya (tabel sesi) | nggak wajib, info ada di token |
| Logout/cabut akses seketika | gampang (hapus sesi) | susah (token berlaku sampai kedaluwarsa), butuh daftar blokir atau token berumur pendek + refresh token |
| Cocok untuk | web app dengan backend sendiri (SiMonCab) | API untuk banyak klien/layanan, aplikasi mobile |

JWT **bukan** enkripsi: isinya bisa dibaca siapa saja (hanya tanda tangannya yang mencegah diubah). Jangan taruh data rahasia di dalamnya. Kalau JWT disimpan di `localStorage`, celah XSS bisa mencurinya. Untuk web app biasa, **session + cookie `httpOnly`** adalah pilihan aman yang sederhana.

## 4. Pesan error login yang nggak membocorkan
"Email tidak terdaftar" vs "Password salah" memberi tahu penyerang email mana yang terdaftar (*user enumeration*). Pakai satu pesan: **"Email atau password salah"**, status `401`.

## 5. Rate limiting: batasi tebakan
Tanpa batas, penyerang bisa mencoba ribuan password per menit. Hitung percobaan **gagal** per email (dan/atau per IP) dalam jendela waktu, misal 5 kali per 15 menit. Lewat batas → `429 Too Many Requests`. Login sukses mereset hitungan.
Untuk menguji logika yang bergantung waktu, **jangan pakai `Date.now()` langsung**: terima fungsi jam sebagai parameter (`sekarang: () => number`). Tes bisa "memajukan waktu" tanpa menunggu 15 menit sungguhan.

## 6. CORS dan CSRF
- **CORS** (ingat 2.4): server memberi tahu browser asal mana yang boleh **membaca** response. Kalau frontend dan API beda asal dan pakai cookie, server harus mengizinkan asal frontend secara spesifik (bukan `*`) dan mengizinkan *credentials*. Middleware `cors` di Express memudahkan ini (cek dokumentasinya).
- **CSRF**: situs jahat membuat browser korban mengirim request (misal form POST) ke API lu, dan cookie korban ikut terkirim. Pertahanan berlapis:
  1. `SameSite=Lax` (atau `Strict`) pada cookie sesi.
  2. Untuk request yang mengubah data, cek header `Origin`: kalau ada dan bukan asal yang diizinkan → tolak (`403`).
  3. Token CSRF untuk kasus yang lebih rumit.
  4. Jangan pernah mengubah data lewat `GET`.

## 7. Ringkasan alur login
```
POST /api/auth/login  { email, password }
  → cek rate limit
  → cari user (email nggak peka huruf besar/kecil)
  → verifikasi password (timingSafeEqual)
  → buat sesi baru + Set-Cookie sid (HttpOnly, SameSite=Lax, Secure di produksi)
  → 200 + data user TANPA passwordHash
GET /api/auth/me      → baca cookie → cari sesi → cek belum kedaluwarsa → 200 user / 401
POST /api/auth/logout → hapus sesi + hapus cookie → 204
```

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
