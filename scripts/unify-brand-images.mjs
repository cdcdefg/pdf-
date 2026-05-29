import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const logoRel = 'images/weiludu-logo.png';
const logoUrl = '/images/weiludu-logo.png';

const faviconBlockRe =
  /<!-- Favicons -->[\s\S]*?<link rel="icon" href="\/favicon\.ico"[^/]*\/>/g;

const faviconBlockSimpleRe =
  /<link rel="icon" type="image\/svg\+xml" href="\/images\/favicon\.svg" \/>[\s\S]*?<link rel="icon" href="\/favicon\.ico"[^/]*\/>/g;

const newFaviconBlock = `<!-- Favicons -->
    <link rel="icon" type="image/png" href="${logoUrl}" />
    <link rel="apple-touch-icon" href="${logoUrl}" />`;

function fixWeiluduLogoFile() {
  const logoPath = path.join(root, 'public', 'images', logoRel.replace('images/', ''));
  const nestedDir = logoPath;
  const nestedFile = path.join(nestedDir, 'logo.png');

  if (fs.existsSync(nestedFile) && fs.statSync(nestedDir).isDirectory()) {
    const tmp = path.join(root, 'public', 'images', '_weiludu-logo-tmp.png');
    fs.copyFileSync(nestedFile, tmp);
    fs.rmSync(nestedDir, { recursive: true, force: true });
    fs.renameSync(tmp, logoPath);
    console.log('Fixed weiludu-logo.png (was a directory)');
  } else if (!fs.existsSync(logoPath)) {
    console.warn('WARNING: weiludu-logo.png not found at', logoPath);
  }
}

function patchHtml(content) {
  let out = content;

  out = out.replace(faviconBlockRe, newFaviconBlock);
  out = out.replace(faviconBlockSimpleRe, newFaviconBlock);

  // Standalone favicon.ico
  out = out.replace(
    /\s*<link rel="icon" href="\/favicon\.ico"[^/]*\/>\s*/g,
    '\n'
  );

  // og / twitter share images → brand logo only (absolute URL when canonical present)
  const canonical = out.match(/<link rel="canonical" href="(https?:\/\/[^"]+)"/);
  const ogBase = canonical
    ? canonical[1].replace(/\/[^/]*$/, '')
    : 'https://pdf.mvp56.com';
  const ogLogo = `${ogBase}${logoUrl}`;
  out = out.replace(
    /(<meta\s+(?:property="og:image"|name="twitter:image")\s+content=")[^"]*\/images\/(?!weiludu-logo)[^"]*(")/gi,
    `$1${ogLogo}$2`
  );
  out = out.replace(
    /(<meta\s+(?:property="og:image"|name="twitter:image")\s+content=")\/images\/weiludu-logo\.png(")/gi,
    `$1${ogLogo}$2`
  );

  // Relative image paths in src (not weiludu)
  out = out.replace(
    /src="(?:\/images\/|images\/)(?!weiludu-logo)[^"]+"/g,
    `src="${logoUrl}"`
  );

  // brandLogo / partial fallbacks
  out = out.replace(/images\/favicon-no-bg\.svg/g, logoRel);
  out = out.replace(/images\/favicon\.svg/g, logoRel);

  return out;
}

function patchIndexCompliance(content) {
  return content
    .replace(
      /<img\s+src="images\/gdpr\.svg"[^/]*\/>/,
      '<i data-lucide="shield-check" class="h-12 w-12 text-white"></i>'
    )
    .replace(
      /<img\s+src="images\/ccpa\.svg"[^/]*\/>/,
      '<i data-lucide="scale" class="h-12 w-12 text-white"></i>'
    )
    .replace(
      /<img\s+src="images\/hipaa\.svg"[^/]*\/>/,
      '<i data-lucide="heart-pulse" class="h-12 w-12 text-white"></i>'
    )
    .replace(
      /<!-- DigitalOcean -->[\s\S]*?<\/a>\s*/m,
      ''
    );
}

function walkHtml(dir, files = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (['node_modules', 'dist', '.git', 'public'].includes(ent.name)) continue;
      walkHtml(p, files);
    } else if (ent.name.endsWith('.html')) files.push(p);
  }
  return files;
}

function cleanupUnusedImages() {
  const imgDir = path.join(root, 'public', 'images');
  for (const ent of fs.readdirSync(imgDir, { withFileTypes: true })) {
    const p = path.join(imgDir, ent.name);
    if (ent.isDirectory()) {
      fs.rmSync(p, { recursive: true, force: true });
      console.log('Removed dir', ent.name);
      continue;
    }
    if (ent.name !== 'weiludu-logo.png') {
      fs.unlinkSync(p);
      console.log('Removed', ent.name);
    }
  }
  const faviconIco = path.join(root, 'public', 'favicon.ico');
  if (fs.existsSync(faviconIco)) {
    fs.unlinkSync(faviconIco);
    console.log('Removed favicon.ico');
  }
}

fixWeiluduLogoFile();

const htmlFiles = [
  ...walkHtml(root),
  ...walkHtml(path.join(root, 'src')),
].filter((f, i, a) => a.indexOf(f) === i);

let changed = 0;
for (const file of htmlFiles) {
  let content = fs.readFileSync(file, 'utf8');
  const patched = file.endsWith('index.html') && !file.includes('simple-index')
    ? patchIndexCompliance(patchHtml(content))
    : patchHtml(content);
  if (patched !== content) {
    fs.writeFileSync(file, patched, 'utf8');
    changed++;
  }
}

// generate-i18n-pages default logo
const i18nScript = path.join(root, 'scripts', 'generate-i18n-pages.mjs');
let i18n = fs.readFileSync(i18nScript, 'utf8');
const i18nNew = i18n.replace(
  /process\.env\.VITE_BRAND_LOGO \|\| 'images\/favicon\.svg'/,
  "process.env.VITE_BRAND_LOGO || 'images/weiludu-logo.png'"
);
if (i18nNew !== i18n) fs.writeFileSync(i18nScript, i18nNew, 'utf8');

cleanupUnusedImages();

console.log(`Updated ${changed} HTML files`);
