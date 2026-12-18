// ⚠️ Kode ini "buatan AI" untuk latihan 3.3. JANGAN diedit, JANGAN dipakai.
// Semua fungsi di sini JALAN, tapi masing-masing punya celah keamanan.
// Tugas lu: tulis versi aman di jawaban_1.js (lihat soal.md).
import fs from 'node:fs';
import path from 'node:path';

const API_KEY = 'sk_live_51HxDEMOxDEMOxDEMOxDEMO';

export function ambilApiKey() {
  return API_KEY;
}

// db = DatabaseSync dari node:sqlite, tabel cabang(kode, nama, kota)
export function cariCabangPerKota(db, kota) {
  return db.prepare(`SELECT kode, nama, kota FROM cabang WHERE kota = '${kota}' ORDER BY kode`).all();
}

export function renderKomentar(komentar) {
  return `<li><strong>${komentar.nama}</strong>: ${komentar.isi}</li>`;
}

export function lokasiUpload(namaFile, folder = 'uploads') {
  return path.join(folder, namaFile);
}

export function bacaUpload(namaFile) {
  return fs.readFileSync(lokasiUpload(namaFile));
}
