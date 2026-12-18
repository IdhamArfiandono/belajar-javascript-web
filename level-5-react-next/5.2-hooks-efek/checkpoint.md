# Checkpoint 5.2 (dijawab ke tutor)

1. Kenapa fungsi komponen harus "murni"? Apa yang salah kalau lu `fetch` langsung di badan komponen?
2. `CariCabang` nggak memakai `useEffect`. Jelasin kenapa versi dengan `useState` + `useEffect` lebih buruk.
3. Tebak urutan log: komponen dengan `useEffect(() => { console.log('efek'); return () => console.log('bersih'); }, [kota])`, lalu `kota` berubah dua kali.
4. Kenapa React di development menjalankan efek dua kali? Apa yang dibuktikan oleh perilaku itu?
5. Jelasin balapan respons di `PanelCabang` dan gimana `AbortController` mencegahnya. Tunjukkan di Network tab (request *canceled*).
6. Kenapa error `AbortError` nggak ditampilkan ke user?
7. Aturan hook: kenapa `useState` nggak boleh dipanggil di dalam `if`?
8. Kenapa logika debounce dipisah ke `buatDebounce` dan dites dengan timer palsu? Berapa lama tes itu berjalan dibanding menunggu sungguhan?
