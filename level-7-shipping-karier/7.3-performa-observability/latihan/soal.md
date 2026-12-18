# Latihan 7.3

TypeScript dijalankan langsung oleh Node (aturan Level 4).

## Soal 1: `vital.ts`
```ts
export type Nilai = 'baik' | 'perlu-perbaikan' | 'buruk';
export function nilaiVital(m: { lcpMs: number; inpMs: number; cls: number }): { lcp: Nilai; inp: Nilai; cls: Nilai; keseluruhan: Nilai }
```
Ambang dari tabel materi poin 2 (nilai **tepat** di batas "baik" masih baik; tepat di batas "perlu perbaikan" masih perlu perbaikan). `keseluruhan` = yang **terburuk** dari ketiganya.

## Soal 2: `latensi.ts`
```ts
export function persentil(daftar: number[], p: number): number      // nearest-rank, daftar kosong → NaN
export function ringkasLatensi(durasi: number[]): { jumlah: number; rataRata: number; p50: number; p95: number; p99: number; maks: number }
```
- `persentil`: urutkan salinan (jangan ubah array asli), ambil elemen ke-`Math.ceil(p / 100 * n)` (mulai 1). `p` 0 → elemen pertama.
- `rataRata` dibulatkan (`Math.round`).

## Soal 3: `ringkas-log.ts`
Input: array baris teks log JSON dari app 4.5, misal:
```
{"level":"info","id":"a1","metode":"GET","path":"/api/cabang/12","status":200,"durasiMs":35}
```
```ts
export function normalisasiPath(path: string): string
// segmen yang isinya angka semua, atau UUID → ':id'; query string dibuang
// '/api/cabang/12' → '/api/cabang/:id', '/api/laporan/3f2c...-uuid/mutasi?x=1' → '/api/laporan/:id/mutasi'
export function ringkasLog(baris: string[]): {
  total: number;                 // baris JSON valid yang punya status
  rusak: number;                 // baris yang bukan JSON valid (atau tanpa status/durasiMs) → dilewati, dihitung di sini
  persenError5xx: number;        // dibulatkan 1 desimal, misal 2.5
  terlambat: { endpoint: string; p95: number; jumlah: number }[];   // 3 endpoint dengan p95 tertinggi
}
```
`endpoint` = `"<metode> <path ternormalisasi>"`, misal `"GET /api/cabang/:id"`. Urut p95 turun; kalau sama, urut nama endpoint. Pakai `persentil` dari `latensi.ts`.

## Soal 4 (manual)
1. Jalankan Lighthouse (mobile) di halaman utama P1/P2 versi online. Catat LCP, INP (atau TBT kalau INP nggak tersedia di mode lab), CLS, dan skor Performance. Perbaiki **satu** hal, ukur lagi, catat bedanya.
2. Ambil log app lu (lokal atau produksi), jalankan `ringkasLog`, ceritakan temuan lu ke tutor.
3. (Disarankan) Pasang error tracking di P1 atau P2 dan buat satu error percobaan.

## Tes
```
node test_7_3.js
```
