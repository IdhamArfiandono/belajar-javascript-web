// Tes otomatis Level 4. Jalankan dari folder ini:  node test_4_9.js
// ✔ = lulus, ✖ = gagal. Baca pesan error di bawah tanda ✖ sebelum nanya tutor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { siapkan, nyalakan, klien, cekAturanTs } from '../../_alat/uji.js';

const { baca, muat } = siapkan(import.meta.url);
const t = (iso) => new Date(iso);

test('Tanpa any', () => {
  cekAturanTs('status.ts', baca('status.ts'));
  cekAturanTs('sistem.ts', baca('sistem.ts'));
});

test('Soal 1: tanggalWib dan batasWaktu', async () => {
  const { tanggalWib, batasWaktu } = await muat('status.ts');
  assert.equal(tanggalWib(t('2026-11-05T16:59:59Z')), '2026-11-05', '23:59:59 WIB masih tanggal 5');
  assert.equal(tanggalWib(t('2026-11-05T17:30:00Z')), '2026-11-06', '17:30 UTC = 00:30 WIB tanggal 6');
  assert.equal(tanggalWib(t('2026-12-31T17:00:00Z')), '2027-01-01');
  assert.equal(batasWaktu('2026-11-05').toISOString(), '2026-11-05T14:00:00.000Z', '21:00 WIB = 14:00 UTC');
  assert.equal(batasWaktu('2026-11-05', 9).toISOString(), '2026-11-05T02:00:00.000Z');
  assert.equal(batasWaktu('2026-01-01', 3).toISOString(), '2025-12-31T20:00:00.000Z');
});

test('Soal 1: status tanpa laporan (MENUNGGU vs MERAH, tepat di batas)', async () => {
  const { hitungStatusCabang: s } = await muat('status.ts');
  const dasar = { laporan: null, targetBulanan: 30000000, tanggal: '2026-11-05' };
  assert.equal(s({ ...dasar, sekarang: t('2026-11-05T13:59:59Z') }), 'MENUNGGU');
  assert.equal(s({ ...dasar, sekarang: t('2026-11-05T14:00:00Z') }), 'MENUNGGU', 'tepat 21:00 belum lewat');
  assert.equal(s({ ...dasar, sekarang: t('2026-11-05T14:00:01Z') }), 'MERAH');
  assert.equal(s({ ...dasar, sekarang: t('2026-11-05T10:30:00Z'), batasJam: 17 }), 'MERAH', 'batasJam bisa diatur');
});

test('Soal 1: status dengan laporan (capaian dan keterlambatan)', async () => {
  const { hitungStatusCabang: s } = await muat('status.ts');
  const lap = (omzet, dikirim) => ({ laporan: { omzet, dikirimPada: t(dikirim) }, targetBulanan: 30000000, tanggal: '2026-11-05', sekarang: t('2026-11-05T16:00:00Z') });
  const TEPAT = '2026-11-05T14:00:00Z';
  const TELAT = '2026-11-05T14:00:01Z';
  // target harian November = 30.000.000 / 30 = 1.000.000
  assert.equal(s(lap(900000, TEPAT)), 'HIJAU', '90% tepat waktu (dikirim tepat 21:00:00)');
  assert.equal(s(lap(900000, TELAT)), 'KUNING', '90% tapi terlambat 1 detik');
  assert.equal(s(lap(899999, TEPAT)), 'KUNING');
  assert.equal(s(lap(700000, TEPAT)), 'KUNING');
  assert.equal(s(lap(699999, TEPAT)), 'MERAH');
  assert.equal(s(lap(699999, TELAT)), 'MERAH', 'merah mengalahkan kuning');
  assert.equal(s(lap(2500000, '2026-11-05T03:00:00Z')), 'HIJAU');
});

test('Soal 1: jumlah hari dalam bulan dihitung benar', async () => {
  const { hitungStatusCabang: s } = await muat('status.ts');
  const feb = { targetBulanan: 28000000, tanggal: '2026-02-10', sekarang: t('2026-02-10T15:00:00Z') };
  assert.equal(s({ ...feb, laporan: { omzet: 899999, dikirimPada: t('2026-02-10T10:00:00Z') } }), 'KUNING', 'Februari 2026 punya 28 hari: target harian 1.000.000');
  assert.equal(s({ ...feb, laporan: { omzet: 900000, dikirimPada: t('2026-02-10T10:00:00Z') } }), 'HIJAU');
  const des = { targetBulanan: 31000000, tanggal: '2026-12-01', sekarang: t('2026-12-01T15:00:00Z') };
  assert.equal(s({ ...des, laporan: { omzet: 899999, dikirimPada: t('2026-12-01T10:00:00Z') } }), 'KUNING', 'Desember punya 31 hari');
});

// Baca event SSE dari stream fetch
function pembacaSse(url) {
  const kendali = new AbortController();
  const event = [];
  let header;
  let penunggu = [];
  const siap = fetch(url, { signal: kendali.signal }).then(async (res) => {
    header = res.headers;
    const pembaca = res.body.getReader();
    const dekoder = new TextDecoder();
    let sisa = '';
    try {
      for (;;) {
        const { value, done } = await pembaca.read();
        if (done) break;
        sisa += dekoder.decode(value, { stream: true });
        let i;
        while ((i = sisa.indexOf('\n\n')) >= 0) {
          const blok = sisa.slice(0, i);
          sisa = sisa.slice(i + 2);
          event.push(blok);
          penunggu.forEach((f) => f());
        }
      }
    } catch {
      /* dibatalkan */
    }
  });
  return {
    event,
    header: () => header,
    tutup: () => kendali.abort(),
    async tunggu(jumlah, ms = 2000) {
      const batas = Date.now() + ms;
      while (event.length < jumlah && Date.now() < batas) {
        await new Promise((r) => { penunggu.push(r); setTimeout(r, 50); });
        penunggu = [];
      }
      return event;
    },
    siap,
  };
}

test('Soal 2: SSE, cekTerlambat idempoten, dan zona waktu', async () => {
  const { buatSistem } = await muat('sistem.ts');
  const jam = { sekarang: t('2026-11-05T12:00:00Z') };
  const { app, cekTerlambat } = buatSistem({
    cabang: [{ id: 1, kode: 'JKT-01' }, { id: 2, kode: 'BDG-01' }, { id: 3, kode: 'SBY-01' }],
    sekarang: () => jam.sekarang,
  });
  const { url, tutup } = await nyalakan(app);
  const k = klien(url);
  const sse = pembacaSse(`${url}/api/notifikasi/stream`);
  try {
    assert.equal((await k.post('/api/laporan', { cabangId: 1 })).status, 201);
    assert.equal(cekTerlambat(), 0, 'jam 19:00 WIB belum lewat batas');

    const awal = await sse.tunggu(1);
    assert.match(sse.header()?.get('content-type') ?? '', /text\/event-stream/);
    assert.match(sse.header()?.get('cache-control') ?? '', /no-cache/);
    assert.equal(awal[0], ': terhubung', 'kirim komentar ": terhubung\\n\\n" begitu klien tersambung');

    jam.sekarang = t('2026-11-05T14:30:00Z');
    assert.equal(cekTerlambat(), 2, 'BDG-01 dan SBY-01 belum lapor setelah 21:00 WIB');
    const semua = await sse.tunggu(3);
    const data = semua.slice(1).map((blok) => {
      const baris = blok.split('\n');
      assert.ok(baris.includes('event: notifikasi'), `Event SSE harus punya baris "event: notifikasi", dapat: ${JSON.stringify(blok)}`);
      return JSON.parse(baris.find((b) => b.startsWith('data: ')).slice(6));
    });
    assert.deepEqual(data, [
      { id: 1, jenis: 'TELAT_LAPOR', cabangId: 2, tanggal: '2026-11-05', pesan: 'Cabang BDG-01 belum lapor 2026-11-05', dibaca: false },
      { id: 2, jenis: 'TELAT_LAPOR', cabangId: 3, tanggal: '2026-11-05', pesan: 'Cabang SBY-01 belum lapor 2026-11-05', dibaca: false },
    ]);

    assert.equal(cekTerlambat(), 0, 'cekTerlambat dipanggil lagi nggak boleh membuat notifikasi dobel');
    jam.sekarang = t('2026-11-05T15:00:00Z');
    assert.equal(cekTerlambat(), 0);
    assert.equal((await k.get('/api/notifikasi')).body.length, 2);

    const baca1 = await k.patch('/api/notifikasi/1/baca');
    assert.equal(baca1.status, 200);
    assert.equal(baca1.body.dibaca, true);
    assert.equal((await k.get('/api/notifikasi')).body[0].dibaca, true);
    assert.equal((await k.patch('/api/notifikasi/99/baca')).status, 404);

    jam.sekarang = t('2026-11-05T17:30:00Z');
    assert.equal(cekTerlambat(), 0, '17:30 UTC = 00:30 WIB tanggal 6, batas tanggal 6 belum lewat (cek zona waktu!)');
    await k.post('/api/laporan', { cabangId: 2 });
    jam.sekarang = t('2026-11-06T14:01:00Z');
    assert.equal(cekTerlambat(), 2, 'tanggal 6: BDG-01 sudah lapor (00:30 WIB), JKT-01 dan SBY-01 belum');
    const notif = (await k.get('/api/notifikasi')).body;
    assert.deepEqual(notif.slice(2).map((n) => [n.cabangId, n.tanggal]), [[1, '2026-11-06'], [3, '2026-11-06']]);
  } finally {
    sse.tutup();
    await tutup();
  }
});
