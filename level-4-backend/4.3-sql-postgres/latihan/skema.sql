-- Skema latihan 4.3. Bisa dijalankan di PostgreSQL maupun SQLite.
CREATE TABLE cabang (
  id     INTEGER PRIMARY KEY,
  kode   TEXT    NOT NULL UNIQUE,
  nama   TEXT    NOT NULL,
  kota   TEXT    NOT NULL,
  aktif  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE target_bulanan (
  id            INTEGER PRIMARY KEY,
  cabang_id     INTEGER NOT NULL REFERENCES cabang (id),
  tahun         INTEGER NOT NULL,
  bulan         INTEGER NOT NULL CHECK (bulan BETWEEN 1 AND 12),
  target_omzet  BIGINT  NOT NULL CHECK (target_omzet > 0),
  UNIQUE (cabang_id, tahun, bulan)
);

CREATE TABLE laporan_harian (
  id         INTEGER PRIMARY KEY,
  cabang_id  INTEGER NOT NULL REFERENCES cabang (id),
  tanggal    DATE    NOT NULL,
  omzet      BIGINT  NOT NULL CHECK (omzet >= 0),
  transaksi  INTEGER NOT NULL CHECK (transaksi >= 0),
  UNIQUE (cabang_id, tanggal)
);
