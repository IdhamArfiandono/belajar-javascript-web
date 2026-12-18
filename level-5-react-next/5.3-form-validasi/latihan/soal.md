# Latihan 5.3

## Soal 1: `skema.ts`
Export `skemaFormCabang` (Zod). Semua input berupa **string** dari form:
| Field | Aturan | Pesan error (persis) |
|---|---|---|
| `kode` | trim, ubah ke huruf besar, format `ABC-01` (3 huruf, `-`, 2 angka) | `Format kode: ABC-01` |
| `nama` | trim, minimal 3 karakter | `Nama minimal 3 karakter` |
| `kota` | trim, nggak kosong | `Kota wajib diisi` |
| `targetOmzet` | trim, hanya angka (`^\d+$`), lalu diubah ke `number` | `Target harus angka bulat ≥ 0` |
| `emailPic` | trim, format email | `Email tidak valid` |

Export juga:
```ts
export type NilaiForm = Record<'kode' | 'nama' | 'kota' | 'targetOmzet' | 'emailPic', string>;
export function validasiForm(nilai: NilaiForm):
  | { ok: true; data: { kode: string; nama: string; kota: string; targetOmzet: number; emailPic: string } }
  | { ok: false; error: Partial<Record<keyof NilaiForm, string>> };   // pesan PERTAMA per field
```

## Soal 2: `FormCabang.tsx` (tampilan, tanpa logika validasi)
```ts
export function FormCabang(props: {
  nilai: NilaiForm;
  error: Partial<Record<keyof NilaiForm, string>>;
  mengirim: boolean;
})
```
Render `<form novalidate>` berisi lima field berurutan. Tiap field:
```html
<div class="field">
  <label for="kode">Kode cabang</label>
  <input id="kode" name="kode" value="..." />               ← tanpa error
</div>
<div class="field">
  <label for="nama">Nama cabang</label>
  <input id="nama" name="nama" value="..." aria-invalid="true" aria-describedby="nama-error" />
  <p id="nama-error" class="error">Nama minimal 3 karakter</p>  ← hanya kalau ada error
</div>
```
Label: `kode` → **Kode cabang**, `nama` → **Nama cabang**, `kota` → **Kota**, `targetOmzet` → **Target omzet bulanan**, `emailPic` → **Email PIC**. Input `emailPic` ber-`type="email"`, `targetOmzet` ber-`inputMode="numeric"`.
Tombol: `<button type="submit">Simpan</button>`, atau saat `mengirim`: `<button type="submit" disabled>Menyimpan...</button>`.
(Pakai `defaultValue` untuk nilai input, atau `value` + `onChange`.)

## Soal 3 (manual): sambungkan dengan React Hook Form
Di proyek Vite lu (5.1), install React Hook Form + resolver Zod, lalu buat form yang memakai `skemaFormCabang`. Coba: kirim kosong, isi kode `abc01`, isi target `12a`. Cek dengan pembaca layar bawaan OS atau DevTools → Accessibility bahwa error terbaca.

## Tes
```
node test_5_3.js
```
