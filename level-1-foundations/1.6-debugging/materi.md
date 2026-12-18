# 1.6: Debugging

**Outcome:** lu bisa baca error dan stack trace, tahu jenis-jenis error umum, nyari bug yang nggak nampilin error, dan nulis kode yang tahan data berantakan.

## Error itu petunjuk, bukan hukuman
Teks merah panjang di terminal bukan tanda lu bodoh atau komputernya marah. Itu komputer lagi ngasih tahu **persis di baris mana dia bingung**.

## 1. Anatomi error di Node
```
/home/budi/latihan/bug_2.js:3
  const kota = user.alamat.kota;
                           ^

TypeError: Cannot read properties of undefined (reading 'kota')
    at ringkasUser (/home/budi/latihan/bug_2.js:3:28)
    at Object.<anonymous> (/home/budi/latihan/coba.js:4:9)
```
Cara bacanya:
1. **Baris `TypeError: ...`**: jenis error + pesannya. Ini inti masalahnya.
2. **Baris `at ...` pertama yang file-nya buatan lu**: tempat crash (file `bug_2.js`, baris 3, kolom 28).
3. **Baris `at` di bawahnya**: siapa yang manggil fungsi itu (stack trace). Berguna kalau penyebabnya ada di pemanggilnya.

Pesan di atas artinya: `user.alamat` nilainya `undefined`, lalu lu coba ambil `.kota` dari `undefined`.

## 2. Jenis error yang paling sering
| Error | Artinya | Contoh penyebab |
|---|---|---|
| `SyntaxError` | Tulisan kode salah, program nggak sempat jalan | kurung kurawal kurang, kutip nggak ditutup |
| `ReferenceError` | Variabel nggak dikenal | salah ketik nama, atau dipakai di luar scope-nya |
| `TypeError` | Operasi pada tipe yang salah | `Cannot read properties of undefined`, `x is not a function` |
| `RangeError` | Nilai di luar jangkauan | `Maximum call stack size exceeded` (fungsi manggil dirinya terus) |

`Cannot read properties of undefined` adalah error nomor satu di dunia JavaScript. Hampir selalu artinya: data yang lu kira ada, ternyata nggak ada.

## 3. Bug yang nggak nampilin error (yang paling licik)
Program jalan mulus tapi hasilnya salah: `NaN`, `undefined`, `'201'`, rata-rata aneh. Cara berburu:
- **Print debugging dengan label:** `console.log('total sekarang:', total)`. Label bikin lu tahu itu print yang mana. Buat array/object, `console.table(data)` rapi banget.
- **Cek tipe:** `console.log(typeof x, x)`.
- **Isolasi:** pindahkan potongan yang dicurigai ke file kecil dan coba terpisah.
- **Bagi dua:** matikan separuh kode (comment), lihat bug-nya masih ada atau hilang.
- **Off-by-one:** curigai batas loop (`<` vs `<=`) dan index array (mulai dari 0).

## 4. Debugger VS Code (lebih sakti dari console.log)
1. Klik di sebelah kiri nomor baris buat pasang **breakpoint** (titik merah).
2. Tekan `F5` (pilih Node.js). Program berhenti di titik itu.
3. Lihat panel **Variables** buat ngecek nilai tiap variabel. Tekan `F10` buat lanjut satu baris.
Luangkan 10 menit nyobain ini sekarang. Lu bakal berterima kasih nanti.

## 5. Kode yang tahan data berantakan
Data dunia nyata sering nggak lengkap. Dua operator penyelamat:
```js
const kota = user.alamat?.kota;        // ?. : kalau alamat undefined/null, hasilnya undefined (nggak crash)
const nama = user.nama ?? 'Anonim';    // ?? : pakai 'Anonim' kalau user.nama null/undefined
```
Jangan campur aduk `??` dengan `||`: `0 || 5` hasilnya `5` (karena 0 falsy), tapi `0 ?? 5` hasilnya `0`.

## 6. `try/catch`: untuk hal yang memang bisa gagal
```js
try {
  const data = JSON.parse('{ rusak');
} catch (err) {
  console.log('Gagal baca JSON:', err.message);
}
```
Pakai buat hal di luar kendali lu: baca file, parse JSON, request jaringan. **Jangan** dipakai buat menutupi bug di kode lu sendiri. Itu sama aja menyembunyikan lampu indikator mesin.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
