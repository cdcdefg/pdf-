/**
 * 构建后清理 dist 中的 BentoPDF 品牌痕迹（维鲁多魔盒PDF 部署用）
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '../dist');
const BRAND = process.env.VITE_BRAND_NAME || '维鲁多魔盒PDF';
const SITE_HOST = (process.env.SITE_URL || 'https://pdf.mvp56.com')
  .replace(/^https?:\/\//, '')
  .replace(/\/+$/, '');

function sanitizeText(text) {
  const site = `https://${SITE_HOST}`;
  return text
    .replace(/data-维鲁多魔盒PDF-/g, 'data-pdf-app-')
    .replace(/www\.维鲁多魔盒PDF\.com/gi, SITE_HOST)
    .replace(/https?:\/\/www\.维鲁多魔盒PDF\.com/gi, site)
    .replace(/https?:\/\/github\.com\/alam00000\/bentopdf[^\s"'<>]*/gi, '#')
    .replace(/https?:\/\/github\.com\/alam00000\/[^\s"'<>]*/gi, '#')
    .replace(/https?:\/\/(www\.)?(instagram|linkedin)\.com\/[^\s"'<>]*(bentopdf|BentoPDF)[^\s"'<>]*/gi, '#')
    .replace(/https?:\/\/x\.com\/BentoPDF[^\s"'<>]*/gi, '#')
    .replace(/https?:\/\/www\.bentopdf\.com/gi, site)
    .replace(/www\.bentopdf\.com/gi, SITE_HOST)
    .replace(/https?:\/\/bentopdf\.com/gi, site)
    .replace(/data-bentopdf-/g, 'data-pdf-app-')
    .replace(/Bento\s*PDF/gi, BRAND)
    .replace(/@BentoPDF/gi, '')
    .replace(/@维鲁多魔盒PDF/gi, '')
    .replace(/bentopdf:wasm-providers/g, 'weiludu:wasm-providers')
    .replace(/bentopdf-compare-export\.pdf/g, 'pdf-compare-export.pdf')
    .replace(/©\s*2026\s*BentoPDF/gi, `© 2026 ${BRAND}`)
    .replace(/© 2026 BentoPDF\. All/gi, `© 2026 ${BRAND}. All`)
    .replace(/alam00000\/维鲁多魔盒PDF/g, '#');
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

function sanitizeFile(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const allowed = ['.html', '.json', '.js', '.webmanifest', '.xml'];
  if (!allowed.includes(ext)) return false;

  const raw = fs.readFileSync(filePath, 'utf-8');
  const next = sanitizeText(raw);
  if (next !== raw) {
    fs.writeFileSync(filePath, next, 'utf-8');
    return true;
  }
  return false;
}

const REMOVE_FROM_DIST = [
  'CHANGELOG.md',
  'licensing.html',
  'about.html',
  'contact.html',
  'privacy.html',
  'terms.html',
];

function main() {
  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ dist not found. Run build first.');
    process.exit(1);
  }

  for (const rel of REMOVE_FROM_DIST) {
    const target = path.join(DIST_DIR, rel);
    if (fs.existsSync(target)) {
      fs.unlinkSync(target);
      console.log(`   Removed ${rel}`);
    }
    const zhDir = path.join(DIST_DIR, 'zh', rel);
    if (fs.existsSync(zhDir)) fs.unlinkSync(zhDir);
  }

  const files = walk(DIST_DIR);
  let count = 0;
  for (const file of files) {
    if (sanitizeFile(file)) count++;
  }

  console.log(`✅ Brand sanitize: ${count} files updated (${BRAND})`);
}

main();
