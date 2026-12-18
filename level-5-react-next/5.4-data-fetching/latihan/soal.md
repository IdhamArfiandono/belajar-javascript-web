# Latihan 5.4

Tes nggak memasang TanStack Query. Yang dites adalah bagian yang lu tulis sendiri dan yang paling sering salah: fungsi fetch, query key, aturan invalidasi, aturan retry, dan tampilan empat state. Menyambungkannya dengan `useQuery`/`useMutation` dikerjakan di Soal 3.

## Soal 1: `api.ts`
```ts
export class ErrorHttp extends Error { status: number }        // constructor(pesan: string, status: number)
export async function ambilJson<T>(url: string, init?: RequestInit): Promise<T>
// status bukan 2xx → lempar new ErrorHttp(`HTTP ${status}`, status); 204 → kembalikan undefined; selain itu JSON

export const kunciCabang: {
  semua: readonly ['cabang'];
  daftar(filter: { kota?: string; page: number }): readonly ['cabang', 'daftar', { kota?: string; page: number }];
  detail(id: number): readonly ['cabang', 'detail', number];
};

export function kunciYangDiinvalidasi(aksi: { jenis: 'buat' } | { jenis: 'ubah'; id: number } | { jenis: 'hapus'; id: number }): unknown[][]
// buat  → [['cabang', 'daftar']]
// ubah  → [['cabang', 'daftar'], ['cabang', 'detail', id]]
// hapus → [['cabang', 'daftar'], ['cabang', 'detail', id]]

export function bolehUlang(jumlahGagal: number, error: unknown): boolean
// ErrorHttp dengan status 400-499 → false (nggak akan berubah kalau diulang)
// selain itu (5xx, error jaringan) → true selama jumlahGagal < 3
```

## Soal 2: `TampilanQuery.tsx`
```ts
export function TampilanQuery<T>(props: {
  query: { status: 'pending' | 'error' | 'success'; data?: T; error?: Error | null; isFetching: boolean };
  kosong?: (data: T) => boolean;
  onUlang?: () => void;
  children: (data: T) => React.ReactNode;
})
```
| Kondisi | HTML |
|---|---|
| `pending` | `<p role="status">Memuat...</p>` |
| `error` | `<div role="alert"><p>Gagal memuat: {error.message}</p><button type="button">Coba lagi</button></div>` (tombol memanggil `onUlang`) |
| `success` dan `kosong(data)` true | `<p class="kosong">Data kosong</p>` |
| `success` | `<div class="isi">` + (`<p class="memperbarui">Memperbarui...</p>` kalau `isFetching`) + `children(data)` + `</div>` |

## Soal 3 (manual): sambungkan
Di proyek Vite lu, pasang TanStack Query, lalu buat halaman daftar cabang (pakai API dari Level 4 atau server palsu) memakai `useQuery` dengan `kunciCabang.daftar`, `retry: bolehUlang`, dan `TampilanQuery`. Tambahkan form (5.3) dengan `useMutation` yang memanggil `invalidateQueries` sesuai `kunciYangDiinvalidasi`. Buka React Query DevTools, perhatikan key dan statusnya.

## Tes
```
node test_5_4.js
```
