// ⚠️ UJIAN GERBANG LEVEL 3: "Audit Bug AI". JANGAN edit file ini.
// Modul ini "buatan AI" untuk dashboard cabang. Kelihatannya rapi dan semua fungsinya jalan.
// Di dalamnya ada TEPAT 3 kelemahan:
//   (1) satu celah keamanan,
//   (2) satu bug di boundary condition,
//   (3) satu fungsi yang tidak efisien (lambat kalau datanya besar).
// Sisanya benar. Baca soal.md.

// Total omzet dari daftar cabang
export function totalOmzet(daftar) {
  return daftar.reduce((jumlah, c) => jumlah + c.omzet, 0);
}

// Status cabang dari rasio omzet / target:
// hijau kalau ≥ 90%, kuning kalau 70% sampai di bawah 90%, merah kalau di bawah 70%.
export function statusCabang(omzet, target) {
  if (target <= 0) throw new RangeError('Target harus lebih dari 0');
  const rasio = omzet / target;
  if (rasio > 0.9) return 'hijau';
  if (rasio >= 0.7) return 'kuning';
  return 'merah';
}

// 0.876 → '87,6%'
export function formatPersen(rasio) {
  return `${(Math.round(rasio * 1000) / 10).toFixed(1).replace('.', ',')}%`;
}

// Kode cabang yang muncul lebih dari sekali, masing-masing sekali, urut kemunculan pertama.
// Dipakai buat validasi impor file Excel yang isinya bisa ratusan ribu baris.
export function cariDuplikatKode(daftar) {
  const duplikat = [];
  for (let i = 0; i < daftar.length; i++) {
    for (let j = i + 1; j < daftar.length; j++) {
      if (daftar[i].kode === daftar[j].kode && !duplikat.includes(daftar[i].kode)) {
        duplikat.push(daftar[i].kode);
      }
    }
  }
  return duplikat;
}

// db = DatabaseSync (node:sqlite), tabel cabang(kode, nama, kota, omzet).
// urutan: 'kode' | 'nama' | 'omzet', boleh diawali '-' untuk urutan turun (misal '-omzet').
export function daftarCabang(db, { kota, urutan = 'kode' }) {
  const kolom = urutan.startsWith('-') ? `${urutan.slice(1)} DESC` : urutan;
  return db
    .prepare(`SELECT kode, nama, kota, omzet FROM cabang WHERE kota = ? ORDER BY ${kolom}`)
    .all(kota);
}
