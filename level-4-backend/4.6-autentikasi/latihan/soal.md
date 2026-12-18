# Latihan 4.6

Format error sama seperti 4.5: `{ "error": { "kode": "...", "pesan": "..." } }`.

## Soal 1: `password.ts`
Export:
- **`hashPassword(password: string): Promise<string>`**
  - Password kurang dari 8 karakter → lempar `Error('Password minimal 8 karakter')`.
  - Pakai `crypto.scrypt` (atau bcrypt/argon2 kalau lu mau install sendiri) dengan **salt acak**. Hash password yang sama dua kali harus menghasilkan string **berbeda**.
  - Hasil nggak boleh mengandung password aslinya.
- **`verifikasiPassword(password: string, tersimpan: string): Promise<boolean>`**
  - `true` kalau cocok, `false` kalau nggak.
  - String `tersimpan` yang rusak/format aneh → `false` (jangan melempar error).
  - Bandingkan pakai `crypto.timingSafeEqual`.
- Jangan pakai `md5`, `sha1`, atau `sha256` untuk password.

## Soal 2: `app.ts`
```ts
export interface PenggunaTersimpan {
  id: number; email: string; nama: string; passwordHash: string;
  peran: 'ADMIN_PUSAT' | 'ANALIS_PUSAT' | 'KEPALA_CABANG'; cabangId: number | null;
}
export interface OpsiApp {
  pengguna: PenggunaTersimpan[];
  produksi?: boolean;              // default false
  asalDiizinkan?: string[];        // default ['http://localhost:5173']
  sekarang?: () => number;         // default Date.now (dipakai tes untuk "memajukan waktu")
}
export function buatApp(opsi: OpsiApp): Express
```
Sesi disimpan di memori (`Map`) di dalam `buatApp`. Umur sesi **8 jam**.

### `POST /api/auth/login` body `{ email, password }`
- Body bukan objek dengan `email` dan `password` string → `400`, `kode: 'VALIDASI_GAGAL'`.
- Email **nggak peka huruf besar/kecil**.
- Sukses → `200`, body `{ id, email, nama, peran, cabangId }` (**tanpa** `passwordHash`), dan cookie:
  `sid=<minimal 32 karakter acak>; Path=/; Max-Age=28800; HttpOnly; SameSite=Lax`, plus `Secure` **hanya** kalau `produksi: true`.
  Tiap login membuat session id **baru**.
- Email nggak ada **atau** password salah → `401`, `{ kode: 'LOGIN_GAGAL', pesan: 'Email atau password salah' }` (pesan **sama persis** untuk keduanya).
- **Rate limit:** kalau sudah ada **5 kali gagal** untuk email yang sama dalam 15 menit terakhir, percobaan berikutnya → `429`, `{ kode: 'TERLALU_BANYAK', pesan: 'Terlalu banyak percobaan. Coba lagi nanti.' }`, **walaupun passwordnya benar**. Setelah 15 menit sejak percobaan gagal pertama di jendela itu, boleh mencoba lagi. Login sukses mereset hitungan.

### `GET /api/auth/me`
- Cookie `sid` valid dan sesi belum lewat 8 jam → `200` data user (tanpa `passwordHash`).
- Selain itu → `401`, `{ kode: 'BELUM_LOGIN', pesan: 'Silakan login dulu' }`.

### `POST /api/auth/logout`
- Hapus sesi di server **dan** hapus cookie (`res.clearCookie('sid', ...)`). Selalu `204`, walau belum login.

### Cek asal (CSRF dasar)
- Untuk semua request `POST`/`PUT`/`PATCH`/`DELETE`: kalau header `Origin` **ada** dan **nggak** termasuk `asalDiizinkan` → `403`, `{ kode: 'ASAL_DITOLAK', pesan: 'Asal request tidak diizinkan' }`. Request tanpa `Origin` (misal dari `curl`) boleh lewat.

## Tes
```
node test_4_6.js
```
Tes membuat hash password pengguna contoh memakai `hashPassword` lu, jadi Soal 1 harus benar dulu.
