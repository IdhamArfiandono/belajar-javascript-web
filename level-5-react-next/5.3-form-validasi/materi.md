# 5.3: Form & Validasi (React Hook Form + Zod)

**Outcome:** lu bisa membuat form React yang validasinya jelas, pesan errornya ramah dan aksesibel, dan memakai **skema Zod yang sama** dengan backend.

## 1. Satu skema, dua tempat
Di 4.5 lu memvalidasi body request dengan Zod di server. Skema yang sama bisa dipakai di form:
- **Frontend** memvalidasi supaya user langsung tahu salahnya (kenyamanan).
- **Backend** tetap memvalidasi (keamanan). Validasi frontend bisa dilewati.
Simpan skema di satu file yang di-import keduanya (di Next.js ini gampang karena satu proyek; di SPA + API terpisah bisa lewat paket bersama atau disalin dengan disiplin).

## 2. Skema form dengan pesan sendiri
Input HTML selalu menghasilkan **string**. Jadi skema form menerima string lalu mengubahnya:
```ts
import { z } from 'zod';

export const skemaFormCabang = z.object({
  kode: z.string().trim().toUpperCase().regex(/^[A-Z]{3}-\d{2}$/, 'Format kode: ABC-01'),
  nama: z.string().trim().min(3, 'Nama minimal 3 karakter'),
  targetOmzet: z.string().trim().regex(/^\d+$/, 'Target harus angka bulat ≥ 0').transform(Number),
});
```
Kenapa bukan `z.coerce.number()` untuk target? Karena `Number('')` = `0`: input kosong diam-diam jadi valid. Selalu pikirkan **input kosong**.
Pesan error ditulis dalam bahasa user, spesifik, dan memberi tahu cara memperbaikinya ("Format kode: ABC-01", bukan "Invalid").

## 3. React Hook Form
React Hook Form (RHF) mengurus nilai input, status "sudah disentuh", dan submit tanpa bikin seluruh form render ulang tiap ketikan. Dengan *resolver* Zod, aturannya diambil dari skema:
```tsx
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

type Masukan = z.input<typeof skemaFormCabang>;    // bentuk sebelum transform (string)
type Keluaran = z.output<typeof skemaFormCabang>;  // bentuk sesudah transform (targetOmzet: number)

const { register, handleSubmit, formState: { errors, isSubmitting } } =
  useForm<Masukan, unknown, Keluaran>({ resolver: zodResolver(skemaFormCabang) });

<form onSubmit={handleSubmit(async (data) => { await simpan(data); })} noValidate>
  <input id="kode" {...register('kode')} aria-invalid={errors.kode ? true : undefined} />
  {errors.kode && <p id="kode-error">{errors.kode.message}</p>}
</form>
```
> Install di proyek lu: `npm install react-hook-form @hookform/resolvers`. Detail tipe generik dan cara pakai resolver bisa berubah antar versi (terutama untuk Zod 4). Cek react-hook-form.com sebelum menyalin.

Di latihan, logika validasi dan tampilan form dipisah supaya bisa dites tanpa browser. Di proyek, lu sambungkan keduanya dengan RHF.

## 4. Form yang aksesibel
Pengguna pembaca layar nggak "melihat" teks merah. Mereka butuh hubungan yang jelas di HTML:
- Tiap input punya `<label htmlFor="id">` yang cocok dengan `id` input.
- Input yang salah: `aria-invalid="true"` dan `aria-describedby="kode-error"` yang menunjuk ke elemen pesan error.
- Pesan error nggak cuma warna. Tulis teksnya.
- Saat submit gagal, pindahkan fokus ke field pertama yang salah (RHF melakukannya secara default untuk field yang di-`register`).
- Tombol submit di-*disable* dan teksnya berubah ("Menyimpan...") selama proses, supaya nggak terkirim dua kali.

## 5. Error dari server
Validasi frontend lolos, tapi server menolak (misal `409` kode sudah dipakai). Tampilkan error itu di field yang tepat (RHF punya `setError('kode', { message })`) atau di atas form. Format error konsisten dari 4.5 (`detail: [{ field, pesan }]`) bikin ini gampang.

## 6. `noValidate`
Browser punya validasi bawaan (`required`, `type="email"`) dengan gelembung pesan yang tampilannya beda-beda tiap browser. Kalau lu memakai validasi sendiri, tambahkan `noValidate` di `<form>` supaya pesannya konsisten. Atribut `type="email"` tetap berguna (keyboard HP jadi menampilkan `@`).

## Latihan
Lihat `latihan/soal.md`.

## Checkpoint
Lihat `checkpoint.md`.
