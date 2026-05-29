/**
 * 批量清理源码 HTML 中的 BentoPDF 品牌（构建前执行一次即可）
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const BRAND = process.env.VITE_BRAND_NAME || '维鲁多魔盒PDF';
const SITE = process.env.SITE_URL || 'https://pdf.mvp56.com';
const SITE_HOST = SITE.replace(/^https?:\/\//, '').replace(/\/+$/, '');

const TARGET_DIRS = [
  path.join(ROOT, 'src/pages'),
  path.join(ROOT, 'src/partials'),
];

function sanitize(text) {
  return text
    .replace(/Bento\s*PDF/g, BRAND)
    .replace(/Bento PDF/g, BRAND)
    .replace(/www\.bentopdf\.com/g, SITE_HOST)
    .replace(/https:\/\/www\.bentopdf\.com/g, SITE)
    .replace(/@BentoPDF/g, '')
    .replace(/data-bentopdf-/g, 'data-pdf-app-');
}

let updated = 0;
for (const dir of TARGET_DIRS) {
  if (!fs.existsSync(dir)) continue;
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith('.html')) continue;
    const file = path.join(dir, name);
    const raw = fs.readFileSync(file, 'utf-8');
    const next = sanitize(raw);
    if (next !== raw) {
      fs.writeFileSync(file, next);
      updated++;
    }
  }
}

console.log(`✅ Source HTML sanitize: ${updated} files (${BRAND})`);
