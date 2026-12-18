// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_6.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, denganServer, cekAturanTs, tanpaKomentar } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const MENIT = 60 * 1000;

async function siapkanApp(opsiTambahan = {}) {
  const { hashPassword } = await muat('password.ts');
  const { buatApp } = await muat('app.ts');
  const pengguna = [
    { id: 1, email: 'admin@simoncab.id', nama: 'Admin Pusat', passwordHash: await hashPassword('rahasia-admin-123'), peran: 'ADMIN_PUSAT', cabangId: null },
    { id: 2, email: 'kacab.dago@simoncab.id', nama: 'Sari', passwordHash: await hashPassword('dago-2026-aman'), peran: 'KEPALA_CABANG', cabangId: 4 },
  ];
  const jam = { t: Date.UTC(2026, 10, 5, 3, 0, 0) };
  const app = buatApp({ pengguna, sekarang: () => jam.t, ...opsiTambahan });
  return { app, jam };
}

const kueSid = (r) => r.setCookie.find((c) => /^sid=/.test(c));
const nilaiSid = (c) => c.split(';')[0].slice(4);

test('Soal 1: hashPassword dan verifikasiPassword', async () => {
  const { hashPassword, verifikasiPassword } = await muat('password.ts');
  cekAturanTs('password.ts', baca('password.ts'));
  const kode = tanpaKomentar(baca('password.ts'));
  assert.match(kode, /timingSafeEqual/, 'Bandingkan hash pakai crypto.timingSafeEqual');
  assert.ok(!/createHash\s*\(\s*['"](md5|sha1|sha256|sha512)['"]/i.test(kode), 'Jangan pakai hash cepat (md5/sha) untuk password');
  const h1 = await hashPassword('password-panjang-1');
  const h2 = await hashPassword('password-panjang-1');
  assert.equal(typeof h1, 'string');
  assert.notEqual(h1, h2, 'Hash password yang sama harus beda tiap kali (pakai salt acak)');
  assert.ok(!h1.includes('password-panjang-1'), 'Hash nggak boleh memuat password asli');
  assert.equal(await verifikasiPassword('password-panjang-1', h1), true);
  assert.equal(await verifikasiPassword('password-panjang-1', h2), true);
  assert.equal(await verifikasiPassword('password-panjang-2', h1), false);
  assert.equal(await verifikasiPassword('', h1), false);
  for (const rusak of ['', 'abc', 'scrypt$xx$yy', 'scrypt$$', h1.slice(0, -4)]) {
    assert.equal(await verifikasiPassword('password-panjang-1', rusak), false, `hash rusak ${JSON.stringify(rusak.slice(0, 20))} harus menghasilkan false, bukan error`);
  }
  await assert.rejects(() => hashPassword('pendek'), { message: 'Password minimal 8 karakter' });
});

test('Soal 2: login sukses, cookie aman, tanpa passwordHash', async () => {
  const { app } = await siapkanApp();
  cekAturanTs('app.ts', baca('app.ts'));
  await denganServer(app, async (k) => {
    const r = await k.post('/api/auth/login', { email: 'Kacab.Dago@SIMONCAB.id', password: 'dago-2026-aman' });
    assert.equal(r.status, 200, 'email nggak peka huruf besar/kecil');
    assert.deepEqual(r.body, { id: 2, email: 'kacab.dago@simoncab.id', nama: 'Sari', peran: 'KEPALA_CABANG', cabangId: 4 });
    const kue = kueSid(r);
    assert.ok(kue, 'Login harus mengirim cookie sid');
    assert.ok(nilaiSid(kue).length >= 32, 'session id minimal 32 karakter acak');
    assert.match(kue, /;\s*HttpOnly/i, 'cookie sid harus HttpOnly');
    assert.match(kue, /;\s*SameSite=Lax/i, 'cookie sid harus SameSite=Lax');
    assert.match(kue, /;\s*Path=\//i, 'cookie sid harus Path=/');
    assert.match(kue, /;\s*Max-Age=28800\b/i, 'cookie sid harus Max-Age=28800 (8 jam)');
    assert.ok(!/;\s*Secure/i.test(kue), 'Secure hanya di produksi (localhost biasanya HTTP)');
    const me = await k.get('/api/auth/me');
    assert.equal(me.status, 200);
    assert.deepEqual(me.body, r.body);
    assert.ok(!me.teks.includes('passwordHash') && !me.teks.includes('scrypt'), 'passwordHash nggak boleh dikirim');
    const lagi = await k.post('/api/auth/login', { email: 'kacab.dago@simoncab.id', password: 'dago-2026-aman' });
    assert.notEqual(nilaiSid(kueSid(lagi)), nilaiSid(kue), 'Tiap login harus membuat session id baru');
  });
  const { app: appProd } = await siapkanApp({ produksi: true });
  await denganServer(appProd, async (k) => {
    const r = await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' });
    assert.match(kueSid(r) ?? '', /;\s*Secure/i, 'Di produksi cookie sid harus Secure');
  });
});

test('Soal 2: login gagal memakai pesan yang sama, dan validasi body', async () => {
  const { app } = await siapkanApp();
  await denganServer(app, async (k) => {
    const salahPw = await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'tebak-tebakan' });
    const takAda = await k.post('/api/auth/login', { email: 'hantu@simoncab.id', password: 'tebak-tebakan' });
    for (const r of [salahPw, takAda]) {
      assert.equal(r.status, 401);
      assert.deepEqual(r.body, { error: { kode: 'LOGIN_GAGAL', pesan: 'Email atau password salah' } });
      assert.equal(kueSid(r), undefined, 'Login gagal nggak boleh membuat cookie sesi');
    }
    for (const body of [{}, { email: 'admin@simoncab.id' }, { email: 5, password: 'x' }]) {
      const r = await k.post('/api/auth/login', body);
      assert.equal(r.status, 400, JSON.stringify(body));
      assert.equal(r.body?.error?.kode, 'VALIDASI_GAGAL');
    }
  });
});

test('Soal 2: /me tanpa sesi, sesi palsu, dan sesi kedaluwarsa', async () => {
  const { app, jam } = await siapkanApp();
  await denganServer(app, async (k) => {
    const tanpa = await k.get('/api/auth/me');
    assert.equal(tanpa.status, 401);
    assert.deepEqual(tanpa.body, { error: { kode: 'BELUM_LOGIN', pesan: 'Silakan login dulu' } });
    assert.equal((await k.get('/api/auth/me', { headers: { cookie: 'sid=palsu123' } })).status, 401);
    await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' });
    jam.t += 7 * 60 * MENIT;
    assert.equal((await k.get('/api/auth/me')).status, 200, 'sesi masih berlaku setelah 7 jam');
    jam.t += 61 * MENIT;
    assert.equal((await k.get('/api/auth/me')).status, 401, 'sesi harus kedaluwarsa setelah 8 jam (dicek di server, bukan cuma Max-Age cookie)');
  });
});

test('Soal 2: logout menghapus sesi di server dan cookie', async () => {
  const { app } = await siapkanApp();
  await denganServer(app, async (k) => {
    const login = await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' });
    const sid = nilaiSid(kueSid(login));
    const r = await k.post('/api/auth/logout');
    assert.equal(r.status, 204);
    const hapus = kueSid(r);
    assert.ok(hapus && (/max-age=0/i.test(hapus) || /expires=thu, 01 jan 1970/i.test(hapus)), 'Logout harus menghapus cookie sid (res.clearCookie)');
    const curian = await k.get('/api/auth/me', { headers: { cookie: `sid=${sid}` } });
    assert.equal(curian.status, 401, 'Session id lama harus mati di server setelah logout');
    assert.equal((await k.post('/api/auth/logout')).status, 204, 'logout tanpa sesi tetap 204');
  });
});

test('Soal 2: rate limit 5 gagal per 15 menit', async () => {
  const { app, jam } = await siapkanApp();
  await denganServer(app, async (k) => {
    for (let i = 0; i < 5; i++) {
      assert.equal((await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: `salah-${i}-xxxx` })).status, 401, `percobaan gagal ke-${i + 1}`);
      jam.t += 1000;
    }
    const keenam = await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' });
    assert.equal(keenam.status, 429, 'Setelah 5 gagal, percobaan berikutnya ditolak walau password benar');
    assert.deepEqual(keenam.body, { error: { kode: 'TERLALU_BANYAK', pesan: 'Terlalu banyak percobaan. Coba lagi nanti.' } });
    assert.equal((await k.post('/api/auth/login', { email: 'kacab.dago@simoncab.id', password: 'dago-2026-aman' })).status, 200, 'email lain nggak ikut diblokir');
    jam.t += 15 * MENIT;
    const nanti = await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' });
    assert.equal(nanti.status, 200, 'Setelah 15 menit boleh login lagi');
    for (let i = 0; i < 4; i++) await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'salah-lagi-xxxx' });
    assert.equal((await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' })).status, 200, 'login sukses mereset hitungan, jadi 4 gagal baru belum diblokir');
  });
});

test('Soal 2: request dari asal lain ditolak', async () => {
  const { app } = await siapkanApp();
  await denganServer(app, async (k) => {
    const jahat = await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' }, { headers: { origin: 'https://situs-jahat.example' } });
    assert.equal(jahat.status, 403);
    assert.deepEqual(jahat.body, { error: { kode: 'ASAL_DITOLAK', pesan: 'Asal request tidak diizinkan' } });
    const sah = await k.post('/api/auth/login', { email: 'admin@simoncab.id', password: 'rahasia-admin-123' }, { headers: { origin: 'http://localhost:5173' } });
    assert.equal(sah.status, 200);
    assert.equal((await k.post('/api/auth/logout', undefined, { headers: { origin: 'https://situs-jahat.example' } })).status, 403);
    assert.equal((await k.get('/api/auth/me', { headers: { origin: 'https://situs-jahat.example' } })).status, 200, 'GET nggak dicek asal (nggak mengubah data)');
  });
});
