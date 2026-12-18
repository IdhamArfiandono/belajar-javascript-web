// ⚠️ Kode ini "buatan AI" untuk latihan 3.1. JANGAN diedit, JANGAN dipakai.
// Kelihatannya rapi, tapi beberapa method/fungsi di sini NGGAK ADA di JavaScript atau Node.js.
// Tugas lu: tulis versi yang benar di jawaban_1.js (lihat soal.md).
import fs from 'node:fs';
import { sleep } from 'node:timers/promises';

// Total omzet dari daftar laporan [{ omzet: 100 }, ...]
export function totalOmzet(daftar) {
  return daftar.sum((laporan) => laporan.omzet);
}

// 'jakarta' → 'Jakarta'
export function kapital(teks) {
  return teks.capitalize();
}

// [1, 2, 3] → 3
export function itemTerakhir(arr) {
  return arr.last();
}

// Baca file JSON dan kembalikan isinya sebagai objek
export async function bacaJson(lokasiFile) {
  return fs.readJson(lokasiFile);
}

// Tunggu n detik
export async function jedaDetik(n) {
  await sleep(n * 1000);
}

// Date → '2026-11-05' (berdasarkan UTC)
export function formatTanggal(tanggal) {
  return tanggal.format('YYYY-MM-DD');
}
