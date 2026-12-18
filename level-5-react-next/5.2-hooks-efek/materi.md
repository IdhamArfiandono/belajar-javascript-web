# 5.2: Hooks & Efek

**Outcome:** lu paham kapan butuh `useEffect` (dan kapan **nggak**), bisa menulis efek dengan *cleanup* yang benar, mengambil data tanpa balapan respons, dan membuat custom hook sendiri.

## 1. Render harus "murni"
Fungsi komponen bisa dipanggil React **berkali-kali** (tiap state berubah, saat development bahkan sengaja dua kali). Jadi saat render:
- ✅ hitung tampilan dari props dan state,
- ❌ jangan `fetch`, jangan `setTimeout`, jangan ubah variabel di luar, jangan ubah DOM langsung.
Hal-hal "di luar React" itu disebut **efek samping**, dan tempatnya di event handler atau `useEffect`.

## 2. Kamu mungkin nggak butuh `useEffect`
Kesalahan paling umum: menyimpan data turunan di state lalu menyinkronkannya pakai efek.
```tsx
// ❌ dua render, rawan nggak sinkron
const [hasil, setHasil] = useState<Cabang[]>([]);
useEffect(() => { setHasil(daftar.filter((c) => c.nama.includes(kata))); }, [daftar, kata]);

// ✅ hitung saja saat render
const hasil = daftar.filter((c) => c.nama.toLowerCase().includes(kata.toLowerCase()));
```
Kalau sebuah nilai bisa **dihitung** dari props/state lain, jangan jadikan state. Kalau perhitungannya berat, baru pertimbangkan `useMemo`.
Juga: aksi karena **klik user** (simpan, hapus) taruh di event handler, bukan di efek.

`useEffect` itu untuk **menyinkronkan dengan sistem luar**: jaringan, timer, langganan event browser, library non-React (peta Leaflet, chart).

## 3. Anatomi `useEffect`
```tsx
useEffect(() => {
  // 1) jalankan sesuatu setelah render tampil di layar
  const id = setInterval(() => setDetik((d) => d + 1), 1000);
  // 2) cleanup: dijalankan sebelum efek berikutnya dan saat komponen hilang
  return () => clearInterval(id);
}, []);   // 3) dependency array: efek diulang kalau salah satu nilai di sini berubah
```
- `[]` = jalan sekali setelah muncul pertama kali. `[kata]` = jalan lagi tiap `kata` berubah. Tanpa array = tiap render (jarang benar).
- **Masukkan semua nilai dari komponen yang dipakai di dalam efek** ke dependency array. ESLint plugin `react-hooks` membantu mengingatkan.
- Di mode development (StrictMode), React sengaja menjalankan efek → cleanup → efek lagi. Kalau aplikasi lu rusak karena itu, berarti cleanup-nya kurang.
- Efek **nggak jalan di server** (saat render HTML di Next.js). Yang tampil pertama kali adalah kondisi awal state.

## 4. Mengambil data dengan efek (dan balapan respons)
Ingat 2.4 poin 9: respons lama bisa datang belakangan dan menimpa yang baru. Pakai `AbortController` di cleanup:
```tsx
useEffect(() => {
  const kendali = new AbortController();
  setStatus('memuat');
  muatJson(`/api/cabang?kota=${kota}`, kendali.signal)
    .then((data) => { setData(data); setStatus('sukses'); })
    .catch((err) => { if (!apakahDibatalkan(err)) setStatus('error'); });
  return () => kendali.abort();     // kota berubah / komponen hilang → batalkan request lama
}, [kota]);
```
Request yang dibatalkan melempar error bernama `AbortError`. Itu **bukan** error yang perlu ditampilkan ke user.
Di proyek sungguhan, library seperti **TanStack Query** (5.4) mengurus ini (plus cache, retry, refetch) untuk lu. Tapi lu harus paham masalah yang diselesaikannya.

## 5. Custom hook
Fungsi yang namanya diawali `use` dan memanggil hook lain. Cara membagi logika ber-state antar komponen:
```tsx
export function useDebounce<T>(nilai: T, ms: number): T {
  const [tertunda, setTertunda] = useState(nilai);
  useEffect(() => {
    const id = setTimeout(() => setTertunda(nilai), ms);
    return () => clearTimeout(id);       // nilai berubah sebelum waktunya → batalkan timer lama
  }, [nilai, ms]);
  return tertunda;
}
// pemakaian: kata berubah tiap ketikan, kataTertunda baru berubah setelah user berhenti mengetik 300 ms
const kataTertunda = useDebounce(kata, 300);
```
**Aturan hook:** panggil hanya di level atas komponen/custom hook. Jangan di dalam `if`, loop, atau fungsi biasa. React mengenali hook dari **urutan** pemanggilannya.

## 6. Logika timer yang bisa dites
Logika debounce bisa dipisah jadi fungsi biasa (tanpa React), lalu dites dengan **timer palsu** `node:test`:
```js
import { mock } from 'node:test';
mock.timers.enable({ apis: ['setTimeout'] });
debounce.panggil('a');
mock.timers.tick(299);   // waktu "maju" 299 ms tanpa menunggu sungguhan
```

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
