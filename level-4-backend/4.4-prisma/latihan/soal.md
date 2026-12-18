# Latihan 4.4

Tes modul ini **nggak** menjalankan Prisma sungguhan (supaya bisa lolos tanpa database). Tes membaca skema lu dan menjalankan fungsi query lu dengan "client palsu". Bagian Prisma sungguhan dikerjakan manual di Soal 3.

## Soal 1: `prisma/schema.prisma`, `prisma/seed.ts`, `.env.example`
Tulis skema untuk data SiMonCab (lihat 4.3 dan `level-6-proyek/P1-monitoring-cabang.md`):
- `datasource db` dengan `provider = "postgresql"`.
- `enum Peran` berisi `ADMIN_PUSAT`, `ANALIS_PUSAT`, `KEPALA_CABANG`.
- `model Cabang`: `id` (Int, autoincrement), `kode` (String, **unik**), `nama`, `kota`, `aktif` (default `true`), relasi daftar ke laporan dan target.
- `model Pengguna`: `email` **unik**, `nama`, `passwordHash`, `peran Peran`, `cabangId` **opsional** (`Int?`) dengan relasi ke `Cabang`.
- `model TargetBulanan`: `cabangId` + relasi, `tahun`, `bulan`, `targetOmzet` (**bukan Float**), `@@unique([cabangId, tahun, bulan])`.
- `model LaporanHarian`: `cabangId` + relasi, `tanggal` (`DateTime @db.Date`), `omzet` (**bukan Float**), `transaksi` (Int), `dibuatPada` (default `now()`), `@@unique([cabangId, tanggal])`, `@@index([tanggal])`.
- `model AuditLog`: `id`, `aktorId` (Int), `aksi` (String), `entitas` (String), `entitasId` (Int), `dibuatPada`.
- `prisma/seed.ts`: isi minimal 3 cabang memakai **`upsert`** (supaya aman dijalankan berkali-kali).
- `.env.example` berisi `DATABASE_URL=` dengan contoh nilai palsu.

## Soal 2: `query.ts`
Supaya bisa dites tanpa Prisma, fungsi lu menerima client sebagai parameter. Definisikan sendiri tipe minimalnya, misal:
```ts
export interface KlienDb {
  laporanHarian: {
    findMany(args: object): Promise<unknown[]>;
    count(args: object): Promise<number>;
    create(args: object): Promise<{ id: number }>;
  };
  auditLog: { create(args: object): Promise<unknown> };
  $transaction<T>(fn: (tx: KlienDb) => Promise<T>): Promise<T>;
}
```
(Objek `PrismaClient` sungguhan cocok dengan bentuk ini, jadi di proyek lu bisa langsung mengoper `prisma`.)

Export:
1. **`whereLaporan(filter)`** dengan `filter: { cabangId?: number; dari?: string; sampai?: string; minOmzet?: number }` (`dari`/`sampai` format `'YYYY-MM-DD'`). Kembalikan objek `where` Prisma:
   - `cabangId` → `{ cabangId: 3 }`
   - `dari`/`sampai` → `{ tanggal: { gte: Date, lte: Date } }` (salah satu saja juga boleh). Ubah ke `Date` UTC tengah malam: `` new Date(`${dari}T00:00:00.000Z`) ``.
   - `minOmzet` → `{ omzet: { gte: 1000000 } }`
   - Filter yang `undefined` **nggak boleh muncul** sebagai kunci. Filter kosong → `{}`.
2. **`paginasi(page, limit)`** → `{ skip, take }`. Contoh `paginasi(3, 10)` → `{ skip: 20, take: 10 }`.
3. **`async daftarLaporan(db, filter, page, limit)`** → `{ data, total }`:
   - **Satu** `findMany` dengan `where` dari `whereLaporan`, `include: { cabang: true }`, `orderBy: [{ tanggal: 'desc' }, { cabangId: 'asc' }]`, plus `skip`/`take`.
   - **Satu** `count` dengan `where` yang sama.
   - Nggak boleh ada query lain (hindari N+1).
4. **`async simpanLaporan(db, data, aktorId)`**: di dalam **`db.$transaction`**, buat laporan (`tx.laporanHarian.create({ data })`) lalu audit log (`tx.auditLog.create({ data: { aksi: 'BUAT', entitas: 'laporan', entitasId: <id laporan>, aktorId } })`). Kembalikan laporan yang dibuat. **Semua query lewat `tx`.**

## Soal 3 (manual): Prisma sungguhan
1. Bikin folder proyek baru (di luar folder latihan), ikuti "Getting started" PostgreSQL di prisma.io/docs untuk versi terbaru.
2. Nyalakan PostgreSQL lewat Docker (4.3), salin skema lu, jalankan `npx prisma migrate dev`.
3. Buka file SQL di `prisma/migrations/`. Cocokkan dengan constraint yang lu tulis di 4.3.
4. Jalankan seed **dua kali**. Data harus tetap 3 cabang, bukan 6.
5. Buka `npx prisma studio`, lihat datanya. Ceritakan ke tutor.

## Tes
```
node test_4_4.js
```
