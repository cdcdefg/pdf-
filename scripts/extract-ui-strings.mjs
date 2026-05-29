import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const jsRoot = path.resolve(__dirname, '../src/js');

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (/\.(ts|js)$/.test(ent.name)) out.push(p);
  }
  return out;
}

const titles = new Set();
const messages = new Set();
const loaders = new Set();
const templates = [];

const strRe = /(['"`])((?:\\.|(?!\1).)*)\1/g;

function scanFile(file) {
  const src = fs.readFileSync(file, 'utf8');
  const alertRe = /showAlert\s*\(/g;
  const loaderRe = /showLoader\s*\(/g;

  function parseLit(lit) {
    if (!lit) return null;
    if (lit.startsWith('`')) return { type: 'template', value: lit };
    try {
      return { type: 'string', value: JSON.parse(lit) };
    } catch {
      return { type: 'string', value: lit };
    }
  }

  function argsSlice(startIdx) {
    let i = startIdx;
    while (i < src.length && src[i] !== '(') i++;
    i++;
    const args = [];
    while (i < src.length) {
      while (i < src.length && /[\s,]/.test(src[i])) i++;
      if (src[i] === ')') break;
      const ch = src[i];
      if (ch === "'" || ch === '"' || ch === '`') {
        let j = i + 1;
        while (j < src.length) {
          if (src[j] === ch && src[j - 1] !== '\\') break;
          j++;
        }
        args.push(src.slice(i, j + 1));
        i = j + 1;
        continue;
      }
      break;
    }
    return args;
  }

  let m;
  while ((m = alertRe.exec(src))) {
    const args = argsSlice(m.index);
    const a0 = parseLit(args[0]);
    const a1 = parseLit(args[1]);
    if (a0?.type === 'template') templates.push({ file, kind: 'alert-title', lit: a0.value });
    else if (a0?.type === 'string') titles.add(a0.value);
    if (a1?.type === 'template') templates.push({ file, kind: 'alert-message', lit: a1.value });
    else if (a1?.type === 'string') messages.add(a1.value);
  }
  while ((m = loaderRe.exec(src))) {
    const args = argsSlice(m.index);
    const a0 = parseLit(args[0]);
    if (a0?.type === 'template') templates.push({ file, kind: 'loader', lit: a0.value });
    else if (a0?.type === 'string') loaders.add(a0.value);
  }
}

for (const f of walk(jsRoot)) scanFile(f);

const out = {
  titles: [...titles].sort(),
  messages: [...messages].sort(),
  loaders: [...loaders].sort(),
  templates,
};
fs.writeFileSync(
  path.resolve(__dirname, 'extracted-ui-strings.json'),
  JSON.stringify(out, null, 2),
  'utf8'
);
console.log(
  'titles:',
  titles.size,
  'messages:',
  messages.size,
  'loaders:',
  loaders.size,
  'templates:',
  templates.length
);
