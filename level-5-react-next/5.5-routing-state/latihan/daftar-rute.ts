// Data rute SiMonCab untuk latihan 5.5. Jangan diedit; tes juga memakai daftar ini.
export type Peran = 'ADMIN_PUSAT' | 'ANALIS_PUSAT' | 'KEPALA_CABANG';

export interface Rute {
  pola: string;          // misal '/cabang/:id'
  judul: string;
  diMenu: boolean;       // tampil di menu navigasi?
  publik?: boolean;      // boleh dibuka tanpa login
  peran?: Peran[];       // kalau diisi: hanya peran ini. Kalau kosong: semua yang sudah login
}

export const RUTE: Rute[] = [
  { pola: '/', judul: 'Dashboard', diMenu: true },
  { pola: '/cabang', judul: 'Cabang', diMenu: true, peran: ['ADMIN_PUSAT', 'ANALIS_PUSAT'] },
  { pola: '/cabang/:id', judul: 'Detail Cabang', diMenu: false, peran: ['ADMIN_PUSAT', 'ANALIS_PUSAT'] },
  { pola: '/laporan', judul: 'Laporan', diMenu: true },
  { pola: '/laporan/:tanggal/:cabangId', judul: 'Detail Laporan', diMenu: false },
  { pola: '/pengguna', judul: 'Pengguna', diMenu: true, peran: ['ADMIN_PUSAT'] },
  { pola: '/login', judul: 'Masuk', diMenu: false, publik: true },
];
