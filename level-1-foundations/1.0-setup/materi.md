# 1.0: Setup

**Outcome:** Node.js jalan di laptop lu, lu bisa bikin file `.js`, jalanin pakai `node`, dan jalanin tes otomatis.

## Apa itu JavaScript dan Node.js?
JavaScript (JS) awalnya bahasa yang cuma hidup di dalam browser. **Node.js** adalah mesin yang bikin JS bisa jalan di luar browser: di laptop lu, di server, di mana aja. Di Level 1 kita pakai Node. Browser baru masuk di Level 2.

## 1. Install Node.js
- **Windows biasa:** download versi **LTS** dari nodejs.org, install, next-next-finish.
- **WSL2 (Ubuntu), Linux, macOS:** install lewat `nvm` (ikuti petunjuk resmi di github.com/nvm-sh/nvm), lalu jalanin `nvm install --lts`. Kalau lu kerja di WSL, Node harus ke-install **di dalam WSL**, bukan cuma di Windows.

Cek di terminal:
```bash
node -v    # harus v20 atau lebih baru
npm -v     # npm ikut ter-install bareng Node
```

## 2. Terminal dasar
| Perintah | Fungsinya |
|---|---|
| `pwd` | tampilkan folder tempat lu berada sekarang |
| `ls` (atau `dir` di CMD) | lihat isi folder |
| `cd nama-folder` | masuk ke folder |
| `cd ..` | naik satu folder |
| `mkdir nama-folder` | bikin folder baru |

Aturan emas: **terminal harus berada di folder yang sama dengan file yang mau lu jalanin.** Mayoritas error "file tidak ketemu" di awal belajar penyebabnya cuma ini.

## 3. Program pertama
Bikin file `hello.js`, isi:
```js
console.log('Halo, dunia!');
```
Jalanin:
```bash
node hello.js
```
`console.log(...)` artinya "tampilkan ini di layar terminal". Ini alat utama lu buat ngintip apa yang terjadi di dalam program.

## 4. Jebakan Windows
Kalau pakai Notepad, file bisa tersimpan sebagai `hello.js.txt`. Aktifkan tampilan ekstensi file di File Explorer (View → Show → File name extensions), atau pakai **VS Code** dari awal.

## 5. Tes otomatis
Setiap modul punya `latihan/test_1_x.js`. Cara jalanin (dari folder `latihan`):
```bash
node test_1_0.js
```
✔ berarti lulus, ✖ berarti gagal dan pesannya ada di bawahnya. **Tes ini hakim kebenaran kode lu**, bukan omongan AI.
Kalau yang muncul malah tulisan `TAP version 13` dan teks panjang, jalanin pakai:
```bash
node --test-reporter=spec test_1_0.js
```

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
