#!/usr/bin/env node
/**
 * Copy self-hosted WASM/OCR assets from ./wasm into dist/wasm for deployment.
 * Expects wasm/ to already use the flat upload layout (pymupdf/, gs/, cpdf/, ...).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const wasmRoot = path.join(root, 'wasm');
const distWasm = path.join(root, 'dist', 'wasm');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    console.warn(`[copy-wasm] skip missing: ${src}`);
    return false;
  }
  ensureDir(path.dirname(dest));
  fs.rmSync(dest, { recursive: true, force: true });
  fs.cpSync(src, dest, { recursive: true });
  return true;
}

function main() {
  const required = [
    ['pymupdf', path.join(wasmRoot, 'pymupdf')],
    ['gs', path.join(wasmRoot, 'gs')],
    ['cpdf', path.join(wasmRoot, 'cpdf')],
    ['tesseract', path.join(wasmRoot, 'tesseract')],
    ['tesseract-core', path.join(wasmRoot, 'tesseract-core')],
    ['tessdata', path.join(wasmRoot, 'tessdata')],
  ];

  let missing = false;
  for (const [label, src] of required) {
    if (!fs.existsSync(src)) {
      console.error(`[copy-wasm] missing wasm/${label}/ — run: node scripts/reorganize-wasm-folder.mjs`);
      missing = true;
    }
  }
  if (missing) {
    process.exit(1);
  }

  ensureDir(distWasm);
  fs.rmSync(distWasm, { recursive: true, force: true });
  ensureDir(distWasm);

  let copied = 0;
  for (const [label, src] of required) {
    const dest = path.join(distWasm, label);
    if (copyDir(src, dest)) {
      copied++;
      console.log(`[copy-wasm] ${label}/`);
    }
  }

  console.log(`[copy-wasm] done (${copied} directories)`);
}

main();
