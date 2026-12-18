# Level 7: Shipping & Karier

**Outcome:** proyek lu benar-benar **jalan di internet dengan aman**, dicek otomatis setiap ada perubahan, terpantau kalau ada masalah, dan lu siap menjelaskannya di depan recruiter dan interviewer.

> Level ini boleh dikerjakan **paralel** dengan akhir Level 6. Begitu P1 live, mulai 7.4 dan kirim lamaran (lihat "Saran soal waktu melamar" di `PATHWAY.md`).

Prasyarat: minimal satu proyek Level 6 sudah jalan di lokal dengan Docker Compose.

## Persiapan
Di folder `level-7-shipping-karier`: `npm install` (cuma pembaca YAML untuk tes 7.2). Node.js 22.18+.

## Cara tes bekerja
Sama seperti sebelumnya, `node test_7_x.js` dari folder `latihan/`. Sebagian tes menjalankan fungsi TypeScript kecil yang lu tulis, sebagian **membaca dokumen** lu (runbook, workflow CI, README, CV) dan mengecek kelengkapannya. Tes nggak bisa menilai mutu tulisan lu: itu tugas tutor dan, nanti, recruiter.

## Modul
- **7.1 Deployment**: environment variable (12-factor), health check, domain & HTTPS, database managed, backup & rollback, runbook deploy.
- **7.2 CI/CD dengan GitHub Actions**: lint, test, build otomatis di setiap push/PR, deploy hanya dari `main`.
- **7.3 Performa & observability**: Core Web Vitals, latensi p95, membaca log, error tracking.
- **7.4 Portofolio & karier**: README standar, CV, profil GitHub, cerita proyek (STAR), persiapan interview.
- **7.5 (Opsional) Kontribusi open source**: alur Pull Request ke proyek orang lain.

## 🏆 Gerbang Wisuda
1. **2 proyek utama live** (P1 dan P2) dengan README lengkap (standar `level-6-proyek/README.md`).
2. **CV dan profil GitHub siap** (7.4).
3. **Minimal 3 simulasi interview** bareng tutor (format di materi 7.4), dengan catatan perbaikan tiap sesi.
4. (Opsional) 1 Pull Request yang di-merge di proyek open source.
