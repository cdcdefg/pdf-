import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const patterns = [
  /\bBack to Tools\b/i,
  /\bClick to\b/i,
  /\bHow It Works\b/i,
  /\bFrequently Asked\b/i,
  /\bRelated Tools\b/i,
  /\bFree Online\b/i,
  /\bMerge PDF\b/i,
  /\bBentoPDF\b/i,
  /\bPrivacy-first\b/i,
  /\bUpload\b/i,
  /\bDownload\b/i,
  /\bProcessing\.\.\./i,
  /\bSelect files\b/i,
  /\bNo signup\b/i,
];

const hits = [];

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (ent.name.endsWith('.html')) {
      const html = fs.readFileSync(p, 'utf8');
      const text = html
        .replace(/<script[\s\S]*?<\/script>/gi, '')
        .replace(/<style[\s\S]*?<\/style>/gi, '');
      const found = patterns.filter((re) => re.test(text)).map((re) => re.source);
      if (found.length) {
        hits.push({ file: path.relative(dist, p), patterns: found });
      }
    }
  }
}

walk(dist);
console.log('Pages with likely English:', hits.length);
for (const h of hits.slice(0, 50)) {
  console.log(h.file, '->', h.patterns.join(', '));
}
if (hits.length > 50) console.log('... and', hits.length - 50, 'more');
