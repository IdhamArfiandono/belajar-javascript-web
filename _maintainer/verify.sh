#!/usr/bin/env bash
# Memastikan tiap tes: LULUS di solusi benar, GAGAL di solusi salah.
cd "$(dirname "$0")/.." || exit 1
ok=1
for lv in level-2-web-frontend level-4-backend level-5-react-next level-7-shipping-karier; do
  [ -d "$lv/node_modules" ] || (cd "$lv" && npm install --silent)
done
check() { # modul  folder-tes  file-tes
  JAWABAN_DIR="_maintainer/solusi/$1" node "$2/$3" >/dev/null 2>&1 \
    && echo "[OK]   $1 lulus di solusi benar" || { echo "[GAGAL] $1 tidak lulus di solusi benar"; ok=0; }
  JAWABAN_DIR="_maintainer/salah/$1" node "$2/$3" >/dev/null 2>&1 \
    && { echo "[GAGAL] $1 LULUS di solusi salah (tes terlalu lemah)"; ok=0; } || echo "[OK]   $1 gagal di solusi salah"
}
check 1.0 level-1-foundations/1.0-setup/latihan test_1_0.js
check 1.1 level-1-foundations/1.1-variabel/latihan test_1_1.js
check 1.2 level-1-foundations/1.2-kondisi/latihan test_1_2.js
check 1.3 level-1-foundations/1.3-loop/latihan test_1_3.js
check 1.4 level-1-foundations/1.4-fungsi/latihan test_1_4.js
check 1.5 level-1-foundations/1.5-array-object/latihan test_1_5.js
check 1.6 level-1-foundations/1.6-debugging/latihan test_1_6.js
check 1.7 level-1-foundations/1.7-async-json/latihan test_1_7.js
check 1.8 level-1-foundations/1.8-mini-proyek/latihan test_1_8.js
check 2.1 level-2-web-frontend/2.1-tooling-git/latihan test_2_1.js
check 2.2 level-2-web-frontend/2.2-dom/latihan test_2_2.js
check 2.3 level-2-web-frontend/2.3-event-form/latihan test_2_3.js
check 2.4 level-2-web-frontend/2.4-fetch-http/latihan test_2_4.js
check 2.5 level-2-web-frontend/2.5-es-modules/latihan test_2_5.js
check 2.6 level-2-web-frontend/2.6-css-aksesibilitas/latihan test_2_6.js
check 2.7 level-2-web-frontend/2.7-mini-proyek/latihan test_2_7.js
check 2.8 level-2-web-frontend/2.8-typescript-dasar/latihan test_2_8.js
check 3.1 level-3-applied-ai/3.1-anatomi-llm/latihan test_3_1.js
check 3.2 level-3-applied-ai/3.2-spec-prompting/latihan test_3_2.js
check 3.3 level-3-applied-ai/3.3-review-keamanan/latihan test_3_3.js
check ujian-3 level-3-applied-ai/ujian-gerbang/latihan test_3_ujian.js
check 4.1 level-4-backend/4.1-express/latihan test_4_1.js
check 4.2 level-4-backend/4.2-desain-rest/latihan test_4_2.js
check 4.3 level-4-backend/4.3-sql-postgres/latihan test_4_3.js
check 4.4 level-4-backend/4.4-prisma/latihan test_4_4.js
check 4.5 level-4-backend/4.5-validasi-error/latihan test_4_5.js
check 4.6 level-4-backend/4.6-autentikasi/latihan test_4_6.js
check 4.7 level-4-backend/4.7-otorisasi/latihan test_4_7.js
check 4.8 level-4-backend/4.8-testing-api/latihan test_4_8.js
check 4.9 level-4-backend/4.9-realtime-cron/latihan test_4_9.js
check 4.10 level-4-backend/4.10-docker/latihan test_4_10.js
check 4.11 level-4-backend/4.11-mini-proyek/latihan test_4_11.js
check 5.1 level-5-react-next/5.1-react-dasar/latihan test_5_1.js
check 5.2 level-5-react-next/5.2-hooks-efek/latihan test_5_2.js
check 5.3 level-5-react-next/5.3-form-validasi/latihan test_5_3.js
check 5.4 level-5-react-next/5.4-data-fetching/latihan test_5_4.js
check 5.5 level-5-react-next/5.5-routing-state/latihan test_5_5.js
check 5.6 level-5-react-next/5.6-ui-visualisasi/latihan test_5_6.js
check 5.7 level-5-react-next/5.7-next-app-router/latihan test_5_7.js
check 5.8 level-5-react-next/5.8-next-lanjutan/latihan test_5_8.js
check 5.9 level-5-react-next/5.9-mini-proyek/latihan test_5_9.js
check 7.1 level-7-shipping-karier/7.1-deployment/latihan test_7_1.js
check 7.2 level-7-shipping-karier/7.2-ci-cd/latihan test_7_2.js
check 7.3 level-7-shipping-karier/7.3-performa-observability/latihan test_7_3.js
check 7.4 level-7-shipping-karier/7.4-portofolio-karier/latihan test_7_4.js
check 7.5 level-7-shipping-karier/7.5-open-source/latihan test_7_5.js
[ $ok = 1 ] && echo "SEMUA TES VALID" || { echo "ADA MASALAH"; exit 1; }
