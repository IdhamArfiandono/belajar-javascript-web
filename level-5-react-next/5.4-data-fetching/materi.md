# 5.4: Data Fetching & Cache (TanStack Query)

**Outcome:** lu bisa mengambil dan mengubah data server dari React dengan TanStack Query: query key yang tertata, empat state layar, retry yang masuk akal, dan invalidasi cache setelah data berubah.

## 1. Masalah yang diselesaikan
Di 5.2 lu menulis `useEffect` + `AbortController` + state `memuat/sukses/error` untuk **satu** request. Di aplikasi nyata ada puluhan, plus kebutuhan:
- dua komponen butuh data yang sama → jangan fetch dua kali,
- kembali ke halaman → tampilkan data lama dulu, perbarui diam-diam,
- jaringan putus sebentar → coba lagi otomatis,
- setelah menyimpan → daftar yang terkait harus ter-update.

TanStack Query (dulu React Query) mengurus semua itu. **Data server** (yang aslinya ada di database) disimpan di *cache* query, terpisah dari **state UI** (modal terbuka, tab aktif) yang tetap pakai `useState`.

> Install di proyek: `npm install @tanstack/react-query`. Contoh di bawah mengikuti API versi 5. Cek tanstack.com/query kalau versi lu berbeda.

## 2. Setup sekali
```tsx
const klienQuery = new QueryClient();
<QueryClientProvider client={klienQuery}><App /></QueryClientProvider>
```

## 3. `useQuery`
```tsx
const query = useQuery({
  queryKey: kunciCabang.daftar({ kota, page }),           // identitas data di cache
  queryFn: ({ signal }) => ambilJson<HalamanCabang>(`/api/cabang?kota=${kota}&page=${page}`, { signal }),
});
// query.status: 'pending' | 'error' | 'success'
// query.data, query.error, query.isFetching (sedang ambil ulang di belakang layar)
```
- `queryFn` **harus melempar error** kalau gagal. `fetch` nggak melempar untuk 404/500 (ingat 2.4), jadi `ambilJson` lu yang mengecek `res.ok`.
- `signal` diberikan TanStack Query: request otomatis dibatalkan kalau sudah nggak dibutuhkan. Masalah balapan respons di 5.2 beres.

## 4. Query key: alamat data di cache
Key adalah array. Setiap nilai yang memengaruhi hasil **wajib** ada di key (kalau `kota` nggak ada di key, ganti kota = tetap data kota lama).
Susun key secara **hierarkis** lewat satu objek pabrik:
```ts
export const kunciCabang = {
  semua: ['cabang'] as const,
  daftar: (filter: { kota?: string; page: number }) => ['cabang', 'daftar', filter] as const,
  detail: (id: number) => ['cabang', 'detail', id] as const,
};
```
Keuntungannya: `invalidateQueries({ queryKey: ['cabang', 'daftar'] })` mengenai **semua** daftar cabang (semua kota, semua halaman) karena pencocokan key berbasis awalan.

## 5. `useMutation` dan invalidasi
```tsx
const klien = useQueryClient();
const simpan = useMutation({
  mutationFn: (data: CabangBaru) => ambilJson('/api/cabang', { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json' } }),
  onSuccess: () => {
    for (const queryKey of kunciYangDiinvalidasi({ jenis: 'buat' })) klien.invalidateQueries({ queryKey });
  },
});
```
Setelah ubah data, tanya: **query mana yang sekarang basi?** Bikin satu fungsi yang menjawabnya, supaya aturan itu ada di satu tempat dan bisa dites.

## 6. Retry yang masuk akal
Default TanStack Query mengulang query yang gagal beberapa kali. Tapi `404`/`403`/`400` nggak akan berubah jadi sukses kalau diulang. Atur:
```ts
retry: (jumlahGagal, error) => bolehUlang(jumlahGagal, error)
```
Ulang hanya untuk error jaringan dan `5xx`, maksimal beberapa kali.

## 7. Empat state, satu komponen
Ingat 2.4: memuat, error, kosong, sukses. Supaya nggak ditulis ulang di setiap halaman, bikin komponen tampilan yang menerima objek query:
```tsx
<TampilanQuery query={query} kosong={(d) => d.data.length === 0} onUlang={() => query.refetch()}>
  {(d) => <TabelCabang daftar={d.data} />}
</TampilanQuery>
```
Pola `children` berupa fungsi ini (*render prop*) membiarkan pemanggil menentukan tampilan suksesnya.
Bedakan **memuat pertama kali** (`status === 'pending'`, belum ada data sama sekali) dan **memperbarui** (`isFetching` tapi data lama masih ada): yang kedua cukup indikator kecil, jangan kosongkan layar.

## 8. DevTools
Pasang `@tanstack/react-query-devtools` untuk melihat isi cache, key, dan status tiap query. Sangat membantu memahami kapan data dianggap basi dan diambil ulang.

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
