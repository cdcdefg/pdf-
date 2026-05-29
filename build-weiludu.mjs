import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.dirname(fileURLToPath(import.meta.url));
process.chdir(root);

const env = {
  ...process.env,
  SIMPLE_MODE: 'true',
  BASE_URL: '/',
  SITE_URL: 'https://pdf.mvp56.com',
  VITE_BRAND_NAME: '\u7ef4\u9c81\u591a\u9b54\u76d2PDF',
  VITE_BRAND_LOGO: 'images/weiludu-logo.png',
  VITE_DEFAULT_LANGUAGE: 'zh',
  VITE_ZH_ONLY: 'true',
  VITE_FOOTER_TEXT: '\u00a9 2026 \u7ef4\u9c81\u591a\u9b54\u76d2PDF. \u4fdd\u7559\u6240\u6709\u6743\u5229\u3002',
  VITE_WASM_PYMUPDF_URL: '',
  VITE_WASM_GS_URL: '',
  VITE_WASM_CPDF_URL: '',
  VITE_TESSERACT_WORKER_URL: '',
  VITE_TESSERACT_CORE_URL: '',
  VITE_TESSERACT_LANG_URL: '',
  NODE_OPTIONS: '--max-old-space-size=3072',
};

function run(label, cmd, args) {
  console.log(`\n>>> ${label}`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', env, shell: true });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

const steps = [
  ['[1/6] TypeScript', 'npx', ['tsc']],
  ['[2/6] Vite build', 'npx', ['vite', 'build']],
  ['[2b] Sanitize source HTML', 'node', ['scripts/sanitize-source-brand.mjs']],
  ['[3/6] i18n pages', 'node', ['scripts/generate-i18n-pages.mjs']],
  ['[3b] Sanitize dist', 'node', ['scripts/sanitize-brand.mjs']],
  ['[3b] Fix github links', 'node', ['scripts/fix-github-links.mjs']],
  ['[4/6] sitemap', 'node', ['scripts/generate-sitemap.mjs']],
  ['[5/6] security headers', 'node', ['scripts/generate-security-headers.mjs']],
  ['[6/6] SEO audit', 'node', ['scripts/seo-audit.mjs']],
];

for (const [label, cmd, args] of steps) run(label, cmd, args);

const stamp = new Date()
  .toISOString()
  .replace(/[-:T]/g, '')
  .slice(0, 13);
const zipName = `dist-weiludu-${stamp}.zip`;
console.log(`\n>>> Packaging ${zipName} ...`);

const distPath = path.join(root, 'dist');
if (!fs.existsSync(distPath)) {
  console.error('dist/ not found');
  process.exit(1);
}

spawnSync(
  'powershell',
  [
    '-NoProfile',
    '-Command',
    `Compress-Archive -Path '${distPath}\\*' -DestinationPath '${path.join(root, zipName)}' -CompressionLevel Optimal -Force`,
  ],
  { stdio: 'inherit', env }
);

const zipPath = path.join(root, zipName);
if (fs.existsSync(zipPath)) {
  const mb = (fs.statSync(zipPath).size / 1024 / 1024).toFixed(1);
  console.log(`\nDone.`);
  console.log(`  dist\\     -> upload to https://pdf.mvp56.com`);
  console.log(`  ${zipName} -> ${mb} MB`);
} else {
  console.log('\nBuild finished (zip skipped or failed). dist/ is ready.');
}
