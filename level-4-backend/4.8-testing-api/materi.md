# 4.8: Testing API

**Outcome:** lu bisa menulis tes otomatis untuk API lu sendiri: menyalakan app di tes, mengirim request, memeriksa status dan body, menjaga tes tetap terisolasi, dan menulis tes yang benar-benar menangkap bug (termasuk bug hak akses).

> Selama ini lu menjalankan tes buatan orang lain. Mulai sekarang (dan di semua proyek Level 6), **lu yang nulis tesnya**. Recruiter sering membuka folder tes di repo lu.

## 1. Jenis tes
| Jenis | Menguji | Contoh | Kecepatan |
|---|---|---|---|
| **Unit** | satu fungsi murni | `boleh()` dari 4.7, `hitungStatus()` | sangat cepat |
| **Integrasi / API** | app lewat HTTP, termasuk middleware, validasi, hak akses | `POST /api/laporan` → 201 | cepat |
| **End-to-end** | dari browser sampai database | Playwright klik tombol login | lambat |

Porsi sehat: banyak unit, cukup banyak tes API, sedikit end-to-end. Untuk backend, **tes API memberi nilai paling besar**: satu tes membuktikan routing + validasi + hak akses + format response sekaligus.

## 2. `node:test` dasarnya
```ts
import { describe, test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

describe('POST /api/tugas', () => {
  test('membuat tugas dan mengembalikan 201', async () => { /* ... */ });
  test('menolak judul kosong dengan 400', async () => { /* ... */ });
});
```
Jalankan: `node --test nama.test.ts` (Node menjalankan TypeScript-nya langsung). `node --test` tanpa nama file mencari file `*.test.*` secara otomatis.
Banyak proyek memakai **Vitest** (API-nya sangat mirip: `describe`, `test`, `expect`) dan **Supertest** untuk request HTTP. Konsepnya sama persis. Di sini kita pakai yang bawaan Node supaya tanpa install.

## 3. Menyalakan app di dalam tes
```ts
import http from 'node:http';
import type { AddressInfo } from 'node:net';

async function nyalakan() {
  const server = http.createServer(buatApp());          // app BARU tiap tes
  await new Promise<void>((r) => server.listen(0, r));    // port 0 = pilih port kosong acak
  const { port } = server.address() as AddressInfo;
  return { url: `http://127.0.0.1:${port}`, tutup: () => new Promise((r) => server.close(r)) };
}

test('GET tanpa token → 401', async () => {
  const { url, tutup } = await nyalakan();
  try {
    const res = await fetch(`${url}/api/tugas`);
    assert.equal(res.status, 401);
  } finally {
    await tutup();       // selalu matikan, walau assert gagal
  }
});
```
Tulis fungsi bantu kecil (`minta(metode, path, { token, body })`) supaya tiap tes pendek dan mudah dibaca.

## 4. Pola Arrange-Act-Assert
```ts
test('Sari nggak bisa menghapus tugas Budi', async () => {
  // Arrange: siapkan kondisi
  const tugasBudi = await buatTugas('token-budi', 'Cek stok');
  // Act: lakukan satu aksi yang dites
  const res = await minta('DELETE', `/api/tugas/${tugasBudi.id}`, { token: 'token-sari' });
  // Assert: periksa hasil, dan efek sampingnya
  assert.equal(res.status, 404);
  assert.equal((await daftar('token-budi')).length, 1);   // tugas Budi masih ada
});
```
Satu tes = satu perilaku. Nama tes = kalimat yang menjelaskan perilakunya. Kalau tes gagal, namanya langsung memberi tahu apa yang rusak.

## 5. Isolasi: tes nggak boleh saling bergantung
- Tiap tes bikin app/data sendiri. Tes yang lulus hanya kalau dijalankan setelah tes lain itu bom waktu.
- Dengan database sungguhan: pakai database khusus tes, kosongkan tabel sebelum tiap tes, atau bungkus tiap tes dalam transaksi yang di-rollback. Jangan pernah menjalankan tes ke database produksi.
- Jangan bergantung pada waktu sekarang atau urutan acak tanpa dikendalikan (ingat `sekarang()` di 4.6).

## 6. Apa saja yang dites?
Untuk tiap endpoint, pikirkan:
1. **Jalur sukses**: status, body, dan efeknya (data benar-benar tersimpan/berubah).
2. **Validasi**: input kosong, terlalu panjang, tipe salah, **tepat di batas** (judul 100 karakter boleh, 101 ditolak).
3. **Autentikasi**: tanpa token, token palsu.
4. **Otorisasi**: user A terhadap data user B, untuk **baca, ubah, hapus**. Ini yang paling sering terlupa dan paling mahal kalau bocor.
5. **Kasus kosong**: daftar kosong, filter tanpa hasil.

Cek juga **efek samping yang nggak boleh terjadi**: setelah `DELETE` ditolak, datanya harus masih ada.

## 7. Mengukur kualitas tes
- **Coverage** (`node --test --experimental-test-coverage`) menunjukkan baris mana yang pernah dijalankan tes. Berguna, tapi coverage 100% belum tentu tes bagus: baris bisa dijalankan tanpa hasilnya diperiksa.
- **Mutation testing** (3.2): rusak kode sedikit, lalu lihat apakah tes lu gagal. `test_4_8.js` melakukan ini ke tes lu dengan 8 mutan.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
