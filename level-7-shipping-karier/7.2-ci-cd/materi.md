# 7.2: CI/CD dengan GitHub Actions

**Outcome:** setiap push dan Pull Request di repo lu otomatis menjalankan lint, tes, dan build. Kode yang merah nggak bisa masuk `main`, dan deploy hanya terjadi dari `main` setelah semuanya hijau.

## 1. CI dan CD
- **CI** (*Continuous Integration*): setiap perubahan dicek otomatis di mesin bersih. "Lulus di laptop gue" berubah jadi "lulus di mesin netral".
- **CD** (*Continuous Delivery/Deployment*): perubahan yang lulus CI otomatis siap dideploy (atau langsung dideploy).
Bagi recruiter, badge CI hijau di README + riwayat PR yang dicek otomatis = tanda lu terbiasa kerja seperti di tim.

## 2. Anatomi workflow
File YAML di `.github/workflows/`. Contoh:
```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:

permissions:
  contents: read            # hak minimum: cuma baca repo

jobs:
  cek:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
```
- `on`: kapan jalan. `pull_request` = setiap PR dibuka/diperbarui.
- `jobs` → `steps`: perintah dijalankan berurutan; satu gagal, job berhenti dan merah.
- `uses:` memakai *action* buatan orang lain (checkout kode, pasang Node). Angka `@v4` adalah versi; cek versi terbaru di halaman action-nya.
- `cache: npm` mempercepat install di run berikutnya.
- `timeout-minutes`: job macet nggak menghabiskan kuota berjam-jam.
- Urutan cek dari yang **paling cepat gagal**: lint → tes → build.

## 3. Database untuk tes
Kalau tes butuh PostgreSQL, GitHub Actions bisa menyalakan container sebagai `services` di job, lengkap dengan healthcheck (mirip `compose.yaml` di 4.10). Cek dokumentasi "service containers" GitHub Actions. Tes yang pakai repo memori (4.11) nggak butuh ini sama sekali.

## 4. Deploy hanya dari `main`, setelah CI hijau
```yaml
  deploy:
    needs: cek                                       # tunggu job cek lulus
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    concurrency: produksi                            # jangan dua deploy barengan
    steps:
      - run: curl -fsS -X POST "${{ secrets.DEPLOY_HOOK_URL }}"
```
- `needs`: job deploy nggak jalan kalau CI gagal.
- `if`: PR dari branch lain **nggak** pernah deploy.
- **Rahasia** (token deploy, URL webhook) disimpan di *Settings → Secrets and variables → Actions*, dipanggil `${{ secrets.NAMA }}`. Jangan pernah ditulis di file workflow.
- Banyak PaaS bisa deploy otomatis sendiri dari GitHub. Kalau pakai itu, job deploy nggak perlu, tapi aktifkan opsi "tunggu CI hijau" kalau tersedia.

## 5. Lindungi `main`
Di Settings repo → *Branches* / *Rules*: wajibkan PR untuk masuk `main` dan wajibkan status check CI hijau. Sekarang alur kerja lu sama seperti tim profesional: branch → PR → CI hijau → review → merge → deploy.

## 6. Keamanan workflow
- `permissions` seminimal mungkin.
- Hati-hati dengan action pihak ketiga yang nggak populer (ingat 3.1: cek dulu). Untuk keamanan ekstra, action bisa dikunci ke *commit SHA*.
- Workflow dari PR *fork* nggak mendapat secrets (bagus). Jangan "akali" dengan trigger yang memberi akses secrets ke kode dari fork kecuali benar-benar paham risikonya.

## 7. Template PR
File `.github/pull_request_template.md` otomatis muncul saat orang membuat PR. Isi checklist kecil (tes ditambah, sudah dicoba manual, nggak ada rahasia ter-commit). Membantu lu sendiri juga.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
