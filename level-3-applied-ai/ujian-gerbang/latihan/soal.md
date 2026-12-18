# 🏆 Ujian Gerbang Level 3: "Audit Bug AI"

**Aturan:** kerjakan **tanpa bantuan LLM**. Boleh buka MDN, dokumentasi Node.js, dan catatan lu sendiri. Ini ngukur kemampuan lu, bukan kemampuan AI.

`kode_ai_ujian.js` adalah modul "buatan AI" untuk dashboard cabang. Ada **tepat 3 kelemahan**: satu celah keamanan, satu bug di *boundary condition*, satu fungsi yang tidak efisien. Komentar di tiap fungsi menjelaskan perilaku yang **seharusnya**.

## Langkah 1: `laporan.md` (temukan dan jelaskan)
Tulis laporan audit dengan tiga judul persis:
```
## Celah keamanan
## Bug batas
## Tidak efisien
```
Tiap bagian (minimal 30 kata): fungsi mana, baris mana, **apa** masalahnya, **contoh input** yang membuktikannya, **akibatnya** di aplikasi sungguhan, dan **cara memperbaikinya**.

## Langkah 2: `tes_ujian.js` (tes yang menangkap ketiganya)
Tulis tes `node:test`. Baris import-nya **wajib**:
```js
import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

const modul = await import(process.env.IMPL_UJIAN ?? './jawaban_ujian.js');
```
Syarat:
- Tes lu **gagal** kalau dijalankan ke `kode_ai_ujian.js` yang asli.
- Tes lu juga harus gagal ke tiga versi "setengah diperbaiki" (dua kelemahan sudah dibenerin, satu masih ada). Artinya: **tiap kelemahan harus punya tes sendiri**.
- Tes lu **lulus** di versi yang benar.
- Tips tes efisiensi: pakai data sekitar 50.000 item, ukur waktunya (`performance.now()` atau `Date.now()`), dan pastikan di bawah ±300 ms. Jangan pakai jutaan item: versi lambat bakal bikin lu nunggu lama.

Coba tes lu ke kode asli:
```bash
# macOS/Linux/Git Bash:
IMPL_UJIAN=./kode_ai_ujian.js node --test tes_ujian.js
# PowerShell:
$env:IMPL_UJIAN="./kode_ai_ujian.js"; node --test tes_ujian.js; Remove-Item Env:IMPL_UJIAN
```

## Langkah 3: `jawaban_ujian.js` (perbaiki)
Salin `kode_ai_ujian.js` jadi `jawaban_ujian.js`, lalu perbaiki ketiga kelemahannya. Export dan perilaku lain **harus tetap sama**. Aturan tambahan untuk perbaikan keamanan: kalau input-nya nggak valid, lempar `Error` dengan pesan `'Urutan tidak valid'`.
Jalankan tes lu sendiri: `node --test tes_ujian.js`.

## Penilaian otomatis
Dari folder `latihan`:
```
node test_3_ujian.js
```
Tes ini butuh waktu sekitar 10-30 detik karena menjalankan tes lu ke beberapa versi kode (termasuk versi yang lambat).

## Lulus gerbang kalau
1. `node test_3_ujian.js` hijau semua.
2. Lu bisa jelasin ketiga kelemahan ke tutor **tanpa melihat laporan**: kenapa berbahaya, kenapa tes lu menangkapnya, dan kenapa perbaikan lu benar.
