// Tes otomatis Level 2 - Mini proyek. Jalankan dari folder ini:  node test_2_7.js
// Butuh:  npm install  di folder level-2-web-frontend. Aplikasi lu ada di folder latihan/dashboard-cabang/
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ujiDashboard } from './uji_dashboard.js';

const FOLDER_INI = path.dirname(fileURLToPath(import.meta.url));
const DIR = process.env.JAWABAN_DIR ? path.resolve(process.env.JAWABAN_DIR) : FOLDER_INI;

ujiDashboard(path.join(DIR, 'dashboard-cabang'));
