# 4.4: ORM (Prisma)

**Outcome:** lu bisa mendefinisikan model data di Prisma, menjalankan migrasi, mengisi data awal (seed), menulis query dengan relasi tanpa N+1, dan memakai transaksi.

> ⚠️ **Catatan versi.** Prisma cukup sering mengubah cara setup (file konfigurasi, lokasi client hasil generate, cara koneksi ke database). Konsep di materi ini stabil, tapi **perintah setup ikuti "Getting started" di dokumentasi resmi (prisma.io/docs) untuk versi yang lu install.** Kalau ada perbedaan, dokumentasi resmi yang benar.

## 1. Kenapa ORM?
Di 4.3 lu nulis SQL mentah. ORM (*Object-Relational Mapper*) memberi:
- **Skema di satu file** → dari situ dibuat migrasi SQL **dan** tipe TypeScript.
- **Query bertipe**: salah nama kolom ketahuan saat `tsc`, bukan saat dijalankan.
- **Parameter otomatis** (aman dari SQL injection, kecuali fungsi "raw").

Harga yang dibayar: query rumit kadang lebih jelas pakai SQL. Prisma tetap mengizinkan SQL mentah untuk kasus itu (dengan parameter!).

## 2. Skema Prisma
```prisma
// prisma/schema.prisma (contoh ringkas)
datasource db {
  provider = "postgresql"
}

enum Peran {
  ADMIN_PUSAT
  ANALIS_PUSAT
  KEPALA_CABANG
}

model Cabang {
  id       Int             @id @default(autoincrement())
  kode     String          @unique
  nama     String
  aktif    Boolean         @default(true)
  laporan  LaporanHarian[]                    // relasi satu-ke-banyak (sisi "banyak")

  @@map("cabang")                             // nama tabel di database
}

model LaporanHarian {
  id         Int      @id @default(autoincrement())
  cabangId   Int      @map("cabang_id")
  cabang     Cabang   @relation(fields: [cabangId], references: [id])   // sisi foreign key
  tanggal    DateTime @db.Date
  omzet      BigInt                            // rupiah utuh. JANGAN Float
  dibuatPada DateTime @default(now()) @map("dibuat_pada")

  @@unique([cabangId, tanggal])
  @@index([tanggal])
  @@map("laporan_harian")
}
```
- `@id`, `@unique`, `@default(...)`: sama dengan constraint SQL di 4.3.
- Relasi ditulis di **dua sisi**: field `cabangId` (kolom foreign key) + field `cabang` dengan `@relation`, dan field daftar `laporan` di model `Cabang`.
- `@@unique([...])` dan `@@index([...])`: constraint/index beberapa kolom.
- `@map`/`@@map`: nama di kode `camelCase`, nama di database `snake_case`.
- `enum` di skema Prisma **boleh** (ini bukan `enum` TypeScript). Prisma membuat tipe union-nya untuk lu.
- URL koneksi diambil dari environment variable `DATABASE_URL`. Di mana tepatnya URL itu ditulis (di skema atau di file konfigurasi Prisma) tergantung versi: cek dokumentasi.

## 3. Alur kerja
```bash
npx prisma migrate dev --name tambah_laporan   # bandingkan skema vs database → buat file SQL migrasi → jalankan
npx prisma generate                            # buat/perbarui client bertipe (sering otomatis setelah migrate)
npx prisma studio                              # GUI buat lihat & edit data
npx prisma migrate deploy                      # di server: jalankan migrasi yang belum jalan (tanpa membuat baru)
```
Buka folder `prisma/migrations/`: isinya SQL biasa seperti yang lu tulis di 4.3. **Commit folder ini.** Aturannya sama: jangan edit migrasi yang sudah jalan di server.

## 4. Query dasar
```ts
const cabang = await prisma.cabang.findUnique({ where: { kode: 'JKT-01' } });     // null kalau nggak ada
const daftar = await prisma.laporanHarian.findMany({
  where: { cabangId: 3, tanggal: { gte: new Date('2026-11-01'), lte: new Date('2026-11-30') } },
  orderBy: { tanggal: 'desc' },
  skip: 20,
  take: 10,
});
const jumlah = await prisma.laporanHarian.count({ where: { cabangId: 3 } });
await prisma.cabang.update({ where: { id: 3 }, data: { aktif: false } });
```
`where` itu **objek biasa**. Filter dinamis (dari query string) cukup dibangun sebagai objek, dan kunci yang `undefined` sebaiknya nggak dimasukkan.

## 5. Masalah N+1
```ts
// ❌ 1 query daftar + N query cabang = N+1 query (100 laporan = 101 query)
const laporan = await prisma.laporanHarian.findMany();
for (const l of laporan) {
  const cabang = await prisma.cabang.findUnique({ where: { id: l.cabangId } });
}

// ✅ ambil relasi sekaligus
const laporan = await prisma.laporanHarian.findMany({ include: { cabang: true } });
// atau pilih kolom yang perlu saja:
const laporan2 = await prisma.laporanHarian.findMany({ select: { tanggal: true, omzet: true, cabang: { select: { kode: true } } } });
```
N+1 nggak kelihatan saat data sedikit, lalu bikin dashboard lambat begitu data bertambah. Untuk angka dashboard (total, rata-rata), pakai agregasi di database (`groupBy`, `aggregate`, atau SQL), **bukan** ambil semua baris lalu dijumlahkan di JavaScript.

## 6. Transaksi
Beberapa operasi yang harus sukses semua atau batal semua:
```ts
await prisma.$transaction(async (tx) => {
  const laporan = await tx.laporanHarian.create({ data: { cabangId: 3, tanggal, omzet: 2500000n } });
  await tx.auditLog.create({ data: { aksi: 'BUAT', entitas: 'laporan', entitasId: laporan.id } });
});   // kalau create kedua gagal, create pertama ikut dibatalkan
```
Di dalam transaksi, **pakai `tx`**, bukan `prisma`. Kalau pakai `prisma`, query itu berjalan di luar transaksi dan nggak ikut dibatalkan.

## 7. Seed: data awal yang bisa diulang
Script seed mengisi data demo/awal. Buat **idempoten** (dijalankan berkali-kali hasilnya sama) pakai `upsert`:
```ts
await prisma.cabang.upsert({
  where: { kode: 'JKT-01' },
  update: {},
  create: { kode: 'JKT-01', nama: 'Cabang Pusat', kota: 'Jakarta' },
});
```
Cara mendaftarkan script seed ke Prisma juga berbeda antar versi: cek dokumentasi bagian "Seeding".

## 8. Catatan TypeScript
- `BigInt` di Prisma menjadi `bigint` di TypeScript (`2500000n`). `JSON.stringify` **nggak bisa** mengubah `bigint`; ubah dulu ke `Number` (aman untuk rupiah sampai ±9 kuadriliun) atau string sebelum dikirim sebagai JSON.
- Fungsi yang **menerima** client sebagai parameter (bukan import global) gampang dites: di tes, kirim objek palsu. Pola ini dipakai lagi di 4.11.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
