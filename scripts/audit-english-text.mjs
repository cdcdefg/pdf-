import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

const EN_PHRASES = [
  'Click to select',
  'or drag and drop',
  'Back to Tools',
  'How It Works',
  'Processing...',
  'Add More Files',
  'Clear All',
  'Frequently Asked',
  'Related PDF Tools',
  'Free online',
  'Your files never leave',
  'Compression Algorithm',
  'Convert to Grayscale',
  'Custom Settings',
  'Please select',
  'Upload File',
  'Download',
  'Alert',
  'Merge Pdf',
  'Split Pdf',
];

function stripScriptsAndStyles(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '');
}

function findOrphanEnglish(html) {
  const items = [];
  const re =
    /<(label|option|button|span|p|h[1-6]|summary|a|td|th|legend)([^>]*)>([^<]{3,})</gi;
  let m;
  while ((m = re.exec(html))) {
    const attrs = m[2];
    const text = m[3].replace(/\s+/g, ' ').trim();
    if (attrs.includes('data-i18n')) continue;
    if (/[\u4e00-\u9fff]/.test(text)) continue;
    if (!/[A-Za-z]{4,}/.test(text)) continue;
    if (/^(PDF|DOCX?|ODT|ODS|ODP|SVG|PNG|JPG|TIFF|HEIC|WebP|JSON|CSV|XML|EPUB|MOBI|XPS|RTF|BMP|CBZ|OCR|DPI|OK|GDPR|CCPA|HIPAA|PyMuPDF|Ghostscript|CoherentPDF)$/i.test(text))
      continue;
    items.push({ tag: m[1], text: text.slice(0, 100) });
  }
  return items;
}

function auditDir(dir, label) {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.html'));
  const phraseHits = [];
  const orphanByFile = {};

  for (const file of files) {
    const html = fs.readFileSync(path.join(dir, file), 'utf-8');
    const body = stripScriptsAndStyles(html);

    for (const phrase of EN_PHRASES) {
      if (body.includes(phrase)) {
        phraseHits.push({ file, phrase });
      }
    }

    const orphans = findOrphanEnglish(body);
    if (orphans.length) orphanByFile[file] = orphans;
  }

  return { label, phraseHits, orphanByFile, totalFiles: files.length };
}

function printReport(report) {
  console.log(`\n========== ${report.label} (${report.totalFiles} html) ==========`);

  const byPhrase = {};
  for (const { file, phrase } of report.phraseHits) {
    byPhrase[phrase] = byPhrase[phrase] || [];
    byPhrase[phrase].push(file);
  }

  console.log('\n--- Known English phrases still present ---');
  if (!report.phraseHits.length) {
    console.log('(none)');
  } else {
    Object.entries(byPhrase)
      .sort((a, b) => b[1].length - a[1].length)
      .forEach(([phrase, files]) => {
        console.log(`${files.length}\t${phrase}`);
      });
  }

  const files = Object.entries(report.orphanByFile).sort(
    (a, b) => b[1].length - a[1].length
  );

  console.log('\n--- Elements without data-i18n (English-looking) ---');
  console.log(`Files affected: ${files.length}`);
  files.slice(0, 30).forEach(([file, items]) => {
    const uniq = [...new Set(items.map((i) => i.text))].slice(0, 4);
    console.log(`${items.length}\t${file}\t${uniq.join(' | ')}`);
  });
  if (files.length > 30) console.log(`... ${files.length - 30} more files`);
}

const srcReport = auditDir(path.join(root, 'src/pages'), 'SOURCE src/pages');
const distDir = path.join(root, 'dist');
const distReport = fs.existsSync(distDir)
  ? auditDir(distDir, 'BUILD dist')
  : null;

printReport(srcReport);
if (distReport) printReport(distReport);

// corruption detector
if (distReport) {
  const corrupt = [];
  for (const file of fs.readdirSync(distDir).filter((f) => f.endsWith('.html'))) {
    const html = fs.readFileSync(path.join(distDir, file), 'utf-8');
    if (/换Dd|QualiFy|为cPd|HPl PFica|PDP换i|ExcPl/i.test(html)) {
      corrupt.push(file);
    }
  }
  console.log('\n========== PHRASE MAP CORRUPTION (dist) ==========');
  console.log(`Corrupted files: ${corrupt.length}`);
  if (corrupt.length) console.log(corrupt.slice(0, 20).join(', '));
}
