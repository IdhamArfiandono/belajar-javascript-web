# 3.1: Anatomi & Batasan LLM

**Outcome:** lu paham kenapa AI bisa ngasih jawaban yang **yakin tapi salah**, bisa mengenali tanda-tandanya, dan punya kebiasaan verifikasi sebelum memakai kode atau paket yang disarankan AI.

## 1. LLM itu mesin penebak kata berikutnya
LLM (Claude, ChatGPT, Gemini) dilatih dari teks yang sangat banyak. Saat menjawab, ia menebak potongan teks (token) berikutnya yang **paling masuk akal**, satu per satu.
Akibatnya:
- Jawaban yang *terdengar* benar belum tentu *benar*. "Masuk akal" ≠ "sudah dicek".
- AI nggak menjalankan kode lu (kecuali alatnya memang punya fitur eksekusi). Ia nggak tahu kode itu lolos atau error di mesin lu.
- Pengetahuannya punya **batas waktu (cutoff)**. Library yang berubah setelah itu nggak ia ketahui.

## 2. Empat jenis kesalahan yang paling sering
| Jenis | Contoh | Cara ngecek |
|---|---|---|
| **API khayalan** | `[1,2,3].sum()`, `'abc'.capitalize()` | MDN / docs Node.js, atau coba langsung di `node` |
| **API usang** | contoh Next.js `pages/` padahal proyek lu pakai `app/`; opsi config yang sudah dihapus | changelog + docs versi yang lu pakai (`npm ls nama-paket`) |
| **Paket palsu / salah nama** | AI nyaranin `npm install express-validatorr` | `npm view nama-paket`, halaman npmjs.com, repo GitHub-nya |
| **Logika yang meleset di pinggir** | `>` padahal harusnya `>=`, lupa array kosong | tes untuk kasus batas (dibahas di 3.2) |

API khayalan biasanya muncul karena "mirip bahasa lain". `capitalize()` ada di Python, `.sum()` ada di banyak bahasa, `date.format('YYYY-MM-DD')` itu gaya library moment.js. AI mencampur ingatan dari mana-mana.

## 3. Paket palsu itu masalah keamanan, bukan cuma error
Penyerang tahu AI kadang menyebut nama paket yang **nggak ada**. Mereka mendaftarkan nama itu di npm dan mengisinya dengan kode jahat (istilahnya *slopsquatting*, sepupu dari *typosquatting* yang memanfaatkan salah ketik).
Kode npm bisa jalan **saat install** lewat skrip `preinstall`/`postinstall`. Jadi `npm install` paket asing = menjalankan kode orang asing di laptop lu.

Sebelum install paket yang disarankan AI, cek dulu:
```bash
npm view nama-paket                 # ada atau nggak? deskripsi, versi, maintainer
npm view nama-paket time.created    # kapan pertama dibuat
npm view nama-paket repository.url  # ada repo sumbernya?
npm view nama-paket scripts         # ada preinstall/postinstall?
```
Lihat juga jumlah unduhan mingguan di npmjs.com. Tanda bahaya: paket **baru banget**, **unduhan sedikit**, **tanpa repo**, **ada skrip install**, atau **namanya mirip** paket terkenal (`expres`, `reactt`, `lodahs`).
Satu tanda belum tentu jahat (semua paket pernah baru). Beberapa tanda sekaligus = jangan install sebelum yakin.

## 4. Prinsip *zero-trust*
Perlakukan kode AI seperti kode dari orang asing di internet yang belum lu kenal:
1. **Baca** sebelum jalanin. Kalau ada baris yang lu nggak paham, tanya sampai paham, atau buang.
2. **Cek** tiap fungsi/opsi yang asing ke dokumentasi resmi (MDN, nodejs.org, docs library).
3. **Jalankan** di kasus normal **dan** kasus batas (kosong, nol, negatif, teks aneh).
4. **Buktikan** pakai tes otomatis, bukan pakai perasaan "kayaknya bener".
5. **Jangan tempel rahasia** (password, API key, data pribadi pelanggan) ke chat AI.

## 5. Cara cepat ngecek sebuah API
```bash
node -e "console.log(typeof [].sum)"            # undefined → nggak ada
node -e "console.log(typeof [].at)"             # function → ada
node -e "import('node:timers/promises').then(m => console.log(Object.keys(m)))"
```
`typeof ... === 'undefined'` artinya method itu nggak ada. Lalu buka MDN buat lihat alternatif resminya.

## 6. Kapan AI bagus, kapan hati-hati
- **Bagus:** jelasin konsep atau error, bikin draf boilerplate, nyari kasus batas yang lu lupa, review kode lu, nulis variasi data tes.
- **Hati-hati:** detail versi library terbaru, keamanan (auth, enkripsi, query database), perhitungan uang dan tanggal, apa pun yang lu nggak bisa verifikasi sendiri.
- **Jangan:** nyerahin logika inti yang lu nggak paham. Di interview, "itu AI yang bikin" bukan jawaban.

## 7. Sikap yang benar
AI bukan musuh dan bukan dewa. Anggap ia rekan kerja yang **cepat, rajin, dan kadang ngarang dengan percaya diri**. Tugas lu: memanfaatkan kecepatannya, menangkap karangannya.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
