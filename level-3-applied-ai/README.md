# Level 3: Applied with AI (pakai AI tanpa jadi tergantung dan tanpa ketipu)

**Outcome:** lu bisa pakai AI sebagai *pair programmer*: ngasih konteks yang jelas, minta kode, lalu **membuktikan sendiri** kodenya benar dan aman sebelum dipakai.

> Kenapa level ini ada sebelum backend? Mulai Level 4 lu boleh (dengan syarat) minta AI nulis kode. Di level ini lu belajar jadi **reviewer** yang galak dulu. Developer junior yang cuma bisa copy-paste dari AI gampang diganti. Developer yang bisa nemuin bug di kode AI itu yang dicari.

Prasyarat: Level 2 lulus (termasuk gerbang TypeScript 2.8).

## Persiapan
Nggak perlu `npm install`. Semua tes di level ini cuma pakai modul bawaan Node.js.
Cek versi Node lu: `node -v`. Minimal **v22.13** (modul 3.3 pakai `node:sqlite` bawaan Node). Kalau lebih lama, install versi LTS terbaru dari nodejs.org.
Kalau muncul `ExperimentalWarning: SQLite is an experimental feature`, itu normal, abaikan.

## Modul
- **3.1 Anatomi & batasan LLM**: kenapa AI bisa yakin tapi salah, API khayalan, paket palsu, prinsip *zero-trust*.
- **3.2 Spec & context prompting (R-C-I-E)**: nulis prompt yang jelas, dan nulis **tes dulu** sebagai alat ukur kode AI.
- **3.3 Code review & audit keamanan**: rahasia di kode, XSS, SQL injection, `npm audit`, cek dependensi.
- **Ujian gerbang: "Audit Bug AI"**.

Cara belajar sama: tempel `materi.md` ke tutor → kerjain `latihan/soal.md` → jalanin `node test_3_x.js` → jawab `checkpoint.md`.

## Aturan AI di level ini
Masih sama dengan Level 1-2: **lu yang nulis kodenya.** Bedanya, di beberapa soal lu dikasih kode buatan AI buat dibedah. Lu boleh pakai AI sungguhan buat *eksperimen* di modul 3.2 (lihat soalnya), tapi jawaban yang lu kumpulkan harus bisa lu jelasin baris per baris.

## 🏆 Gerbang Lulus Level 3: Ujian "Audit Bug AI"
Ada di folder `ujian-gerbang/`. Lu dapat satu file buatan AI yang punya 3 kelemahan: satu celah keamanan, satu bug di *boundary condition*, satu fungsi yang nggak efisien.
Tugas lu: temukan, jelasin bahayanya, tulis tes yang menangkapnya, lalu perbaiki. **Tanpa bantuan LLM.**
Lulus kalau `node test_3_ujian.js` hijau semua **dan** lu bisa jelasin ketiganya ke tutor.

Setelah lulus, aturan AI Level 3 berlaku sampai seterusnya (lihat `TUTOR.md`): AI boleh nulis kode kalau lu (1) sudah nulis spec singkat, (2) punya tes atau cara verifikasi, dan (3) bisa jelasin tiap barisnya.
