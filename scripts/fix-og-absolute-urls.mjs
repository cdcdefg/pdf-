import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const defaultBase = 'https://pdf.mvp56.com';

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

const files = [
  ...walkHtml(root),
  ...walkHtml(path.join(root, 'src')),
].filter((f, i, a) => a.indexOf(f) === i);

let changed = 0;
for (const file of files) {
  let content = fs.readFileSync(file, 'utf8');
  const canonical = content.match(
    /<link rel="canonical" href="(https?:\/\/[^"]+)"/
  );
  const base = canonical
    ? canonical[1].replace(/\/[^/]*$/, '')
    : defaultBase;
  const next = content.replace(
    /(<meta\s+(?:property="og:image"|name="twitter:image")\s+content=")\/images\/weiludu-logo\.png(")/g,
    `$1${base}/images/weiludu-logo.png$2`
  );
  if (next !== content) {
    fs.writeFileSync(file, next, 'utf8');
    changed++;
  }
}

console.log(`Fixed absolute og/twitter URLs in ${changed} files`);
