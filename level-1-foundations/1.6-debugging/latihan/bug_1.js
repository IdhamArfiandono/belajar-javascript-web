function hitungRataRata(daftar) {
  let total = 0;
  for (let i = 0; i <= daftar.length; i++) {
    total += daftar[i];
  }
  return total / daftar.length;
}

module.exports = { hitungRataRata };
