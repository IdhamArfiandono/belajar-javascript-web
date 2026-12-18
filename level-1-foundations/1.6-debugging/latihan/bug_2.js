function ringkasUser(user) {
  const namaDepan = user.nama.split(' ')[0];
  const kota = user.alamat.kota;
  return `${namaDepan} dari ${kota}`;
}

module.exports = { ringkasUser };
