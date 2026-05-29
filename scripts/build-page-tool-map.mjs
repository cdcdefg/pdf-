import fs from 'fs';
import path from 'path';

const pagesDir = path.resolve('src/pages');
const map = {};

for (const file of fs.readdirSync(pagesDir)) {
  if (!file.endsWith('.html')) continue;
  const slug = file.replace('.html', '');
  const content = fs.readFileSync(path.join(pagesDir, file), 'utf-8');
  const match = content.match(/data-i18n="tools:([^."]+)\./);
  if (match) map[slug] = match[1];
}

const overrides = {};
for (const [slug, key] of Object.entries(map)) {
  const camel = slug.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  if (camel !== key) overrides[slug] = key;
}

console.log(JSON.stringify(overrides, null, 2));
