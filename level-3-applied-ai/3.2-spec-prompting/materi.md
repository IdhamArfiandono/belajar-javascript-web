# 3.2: Spec & Context Prompting (R-C-I-E)

**Outcome:** lu bisa nulis prompt yang bikin AI menghasilkan kode yang pas dengan kebutuhan lu, dan **sebelum** minta kodenya, lu sudah punya tes buat mengukur hasilnya.

## 1. Kenapa prompt "bikinin fungsi format rupiah" hasilnya ngaco
AI nggak tahu: proyek lu pakai JavaScript atau TypeScript, CommonJS atau ES Module, versi Node berapa, negatif ditulis gimana, desimal boleh atau nggak, singkatan "jt" atau "juta". Kalau lu nggak bilang, AI **menebak**. Tebakannya masuk akal, tapi bukan keputusan lu.
Prompt yang bagus = **spec mini**. Isinya keputusan yang sudah lu ambil.

## 2. Pola R-C-I-E
| Bagian | Isinya | Contoh |
|---|---|---|
| **R**ole | AI berperan sebagai siapa, dan gimana gaya jawabannya | "Kamu senior JavaScript developer. Jawab singkat, kode saja plus 3 kalimat penjelasan." |
| **C**ontext | Lingkungan dan batasan: bahasa, versi, format modul, library yang boleh/nggak, kode yang sudah ada | "Node.js 22, ES Module, tanpa library tambahan. Dipakai di dashboard cabang." |
| **I**nstruction | Apa yang harus dibuat, aturan bisnisnya, **termasuk kasus batas dan error** | "Bilangan bukan bulat → lempar TypeError dengan pesan ..." |
| **E**xample | Contoh input → output yang pasti benar, termasuk kasus aneh | `formatRupiah(-25000)` → `'-Rp 25.000'` |

Example itu bagian paling kuat. Lima contoh yang tepat sering lebih jelas daripada tiga paragraf penjelasan.

## 3. Context: kasih yang relevan, bukan semuanya
Tempel **tipe data, fungsi terkait, dan pesan error** yang relevan. Jangan tempel seluruh repo. Dan jangan tempel `.env`, password, atau data pelanggan asli. Ganti dengan data palsu.

## 4. Tes dulu, baru minta kode
Urutan yang sehat:
1. Tulis **spec** (keputusan + contoh).
2. Ubah contohnya jadi **tes otomatis**.
3. Baru minta AI (atau diri lu sendiri) nulis kodenya.
4. Jalankan tes. Hijau → baca kodenya sampai paham. Merah → kasih pesan error ke AI, atau perbaiki sendiri.

Kenapa tes dulu? Kalau lu nulis tes **setelah** lihat kode AI, lu cenderung menulis tes yang cocok dengan kode itu, termasuk bug-nya.

## 5. Tes yang bagus itu tes yang bisa gagal
Tes `assert.ok(formatRupiah(1000))` selalu lolos selama fungsinya mengembalikan *sesuatu*. Itu tes yang nggak berguna.
Cara ngukur kualitas tes: **mutation testing**. Bikin versi kode yang sengaja salah sedikit (*mutan*), misal `>=` diganti `>`. Tes yang bagus akan **gagal** di mutan itu ("membunuh mutan"). Kalau tes lu tetap hijau di kode yang salah, berarti ada kasus yang belum lu tes.
Tes `test_3_2.js` melakukan persis ini ke tes buatan lu.

## 6. Kasus batas yang sering dilupakan
- **Nol** dan **negatif**.
- **Tepat di batas**: kalau aturannya "≥ 1.000.000", tes `999.999` **dan** `1.000.000`.
- **Input salah**: desimal, `NaN`, `Infinity`, string `'1000'`.
- **Pembulatan**: dipotong atau dibulatkan? Tes angka yang hasilnya beda (misal `1.590.000`).

## 7. Menulis tes dengan `node:test`
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { hitungDiskon } from './diskon.js';

test('diskon 10% untuk belanja minimal 100.000', () => {
  assert.equal(hitungDiskon(100000), 10000);
  assert.equal(hitungDiskon(99999), 0);
});

test('input negatif ditolak', () => {
  assert.throws(() => hitungDiskon(-1), TypeError);
});
```
Jalankan: `node --test nama_file.js`. Satu `test(...)` = satu perilaku. Nama tes berupa kalimat yang menjelaskan perilakunya.

## 8. Iterasi prompt
Kalau hasil AI salah, jangan cuma bilang "salah, perbaiki". Kasih **bukti**: tes mana yang gagal, input apa, output yang diharapkan vs yang keluar. Itu konteks paling berharga buat AI (dan buat rekan kerja manusia).

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
