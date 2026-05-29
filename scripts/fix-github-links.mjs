import fs from 'fs';
import path from 'path';

const DIST = path.resolve('dist');

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, files);
    else files.push(full);
  }
  return files;
}

let count = 0;
for (const file of walk(DIST)) {
  if (!file.endsWith('.html')) continue;
  let text = fs.readFileSync(file, 'utf-8');
  const next = text
    .replace(/github\.com\/alam00000\/维鲁多魔盒PDF[^\s"'<>]*/g, '#')
    .replace(/href="#\/[^"]*"/g, 'href="#"');
  if (next !== text) {
    fs.writeFileSync(file, next);
    count++;
  }
}
console.log(`Fixed ${count} HTML files`);
