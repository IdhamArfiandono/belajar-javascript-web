# 5.5: Routing, Layout, State Global

**Outcome:** lu bisa membuat aplikasi React multi-halaman dengan layout bersama, rute dengan parameter, rute yang butuh login/peran, menu yang menyesuaikan peran, dan state global kecil tanpa library besar.

## 1. Routing di SPA
SPA (*single page application*) memuat satu HTML, lalu JavaScript yang menentukan "halaman" mana yang tampil berdasarkan URL. Library paling umum: **React Router**.
```tsx
<Routes>
  <Route element={<LayoutUtama />}>                {/* layout: header + menu + <Outlet /> */}
    <Route path="/" element={<Dashboard />} />
    <Route path="/cabang" element={<DaftarCabang />} />
    <Route path="/cabang/:id" element={<DetailCabang />} />    {/* useParams().id */}
  </Route>
  <Route path="/login" element={<Login />} />
</Routes>
```
- **Layout bersama**: komponen induk merender bagian yang sama (header, sidebar) plus `<Outlet />` tempat halaman anak muncul.
- **Parameter**: `:id` dibaca dengan `useParams()`. Ingat: nilainya **string**.
- **Pindah halaman** tanpa reload: `<Link to="/cabang">`, atau `useNavigate()` setelah aksi.
> React Router berubah cukup besar antar versi mayor (cara deklarasi rute, data loader, mode "framework"). Ikuti reactrouter.com untuk versi yang lu install.

Di balik layar, router cuma melakukan: **cocokkan URL dengan pola**, ambil parameternya, tampilkan komponen yang sesuai. Itu yang lu tulis sendiri di latihan supaya paham.

## 2. Rute yang butuh login dan peran
```tsx
function Penjaga({ rute, children }) {
  const user = useUser();
  const akses = cekAkses(user, rute);
  if (akses === 'ke-login') return <Navigate to="/login" replace />;
  if (akses === 'dilarang') return <HalamanDilarang />;
  return children;
}
```
**Ini hanya kenyamanan UI.** Menyembunyikan halaman di frontend nggak melindungi data. Server (4.7) tetap memeriksa hak akses di setiap endpoint. Frontend yang dibongkar user tetap nggak bisa mengambil data yang ditolak server.

Menu juga mengikuti peran: analis nggak perlu melihat menu "Pengguna". Aturan ini sebaiknya diambil dari **data rute yang sama** dengan penjaga, supaya menu dan penjaga nggak pernah beda pendapat.

## 3. Navigasi yang aksesibel
```html
<nav aria-label="Utama">
  <ul>
    <li><a href="/" aria-current="page">Dashboard</a></li>
    <li><a href="/cabang">Cabang</a></li>
  </ul>
</nav>
```
`aria-current="page"` memberi tahu pembaca layar halaman mana yang aktif (dan enak dijadikan penanda gaya CSS). Komponen `NavLink` di React Router bisa memasangnya otomatis.

## 4. State: taruh di mana?
| Jenis | Tempat |
|---|---|
| Data dari server | TanStack Query (5.4) |
| Filter, halaman, tab yang ingin bisa dibagikan/di-bookmark | **URL** (query string): `/laporan?cabang=3&page=2` |
| State satu komponen (input, modal) | `useState` |
| Sedikit state yang dipakai banyak komponen (user login, tema, sidebar terbuka) | **state global** |

Banyak masalah "state global berantakan" sebenarnya data server yang disimpan manual. Pakai TanStack Query untuk itu, dan state global tinggal sedikit.

## 5. State global sederhana
**Context** cocok untuk nilai yang jarang berubah (tema, user login). Untuk nilai yang sering berubah, semua pemakai context ikut render ulang.
Alternatif ringan: **store** kecil + `useSyncExternalStore` (hook bawaan React untuk berlangganan ke sumber data di luar React):
```ts
const store = buatStore({ sidebarTerbuka: true, tema: 'terang' as 'terang' | 'gelap' });

function useStore<T, P>(s: Store<T>, pilih: (state: T) => P): P {
  const ambil = () => pilih(s.getState());
  return useSyncExternalStore(s.subscribe, ambil, ambil);   // argumen ke-3 dipakai saat render di server
}
const terbuka = useStore(store, (s) => s.sidebarTerbuka);
```
Komponen hanya render ulang kalau bagian yang dipilihnya berubah. Library seperti **Zustand** memakai pola yang sama (cek dokumentasinya kalau mau pakai). Argumen ketiga (*getServerSnapshot*) wajib kalau komponennya di-render di server (Next.js, dan tes latihan ini). Catatan: fungsi `pilih` sebaiknya mengembalikan nilai primitif atau objek yang sama, bukan objek baru tiap kali.

Aturan store: **jangan mengubah state lama**. `setState` membuat objek baru, lalu memberi tahu pelanggan.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
