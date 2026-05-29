#!/usr/bin/env node
/**
 * Reorganize ./wasm to deployment layout (upload wasm/ to site /wasm/).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const wasmRoot = path.resolve(__dirname, '../wasm');
const staging = path.join(wasmRoot, '.reorganize-staging');

const LEGACY = [
  'pymupdf-wasm-0.11.16',
  'gs-wasm-0.1.1',
  'coherentpdf-2.5.5',
  'tesseract.js-core-7.0.0',
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyDir(src, dest) {
  if (!fs.existsSync(src)) {
    throw new Error(`Missing source: ${src}`);
  }
  ensureDir(path.dirname(dest));
  fs.cpSync(src, dest, { recursive: true });
}

function copyFile(src, dest) {
  if (!fs.existsSync(src)) {
    throw new Error(`Missing source: ${src}`);
  }
  ensureDir(path.dirname(dest));
  fs.copyFileSync(src, dest);
}

function rmSafe(target) {
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

function hasLegacyLayout() {
  return LEGACY.some((name) => fs.existsSync(path.join(wasmRoot, name)));
}

function hasFlatLayout() {
  return (
    fs.existsSync(path.join(wasmRoot, 'pymupdf', 'dist', 'index.js')) &&
    fs.existsSync(path.join(wasmRoot, 'gs', 'gs.js')) &&
    fs.existsSync(path.join(wasmRoot, 'cpdf', 'coherentpdf.browser.min.js'))
  );
}

function buildStagingFromLegacy() {
  rmSafe(staging);
  const s = staging;

  copyDir(
    path.join(wasmRoot, 'pymupdf-wasm-0.11.16', 'package', 'dist'),
    path.join(s, 'pymupdf', 'dist')
  );
  copyDir(
    path.join(wasmRoot, 'pymupdf-wasm-0.11.16', 'package', 'assets'),
    path.join(s, 'pymupdf', 'assets')
  );
  copyDir(
    path.join(wasmRoot, 'gs-wasm-0.1.1', 'package', 'assets'),
    path.join(s, 'gs')
  );
  copyDir(
    path.join(wasmRoot, 'coherentpdf-2.5.5', 'package', 'dist'),
    path.join(s, 'cpdf')
  );
  copyFile(
    path.join(wasmRoot, 'worker.min.js'),
    path.join(s, 'tesseract', 'worker.min.js')
  );
  copyDir(
    path.join(wasmRoot, 'tesseract.js-core-7.0.0', 'package'),
    path.join(s, 'tesseract-core')
  );

  const tessdata = path.join(s, 'tessdata');
  ensureDir(tessdata);

  const nestedLang = path.join(wasmRoot, 'chi_sim.traineddata', 'chi_sim.traineddata');
  const flatLang = path.join(wasmRoot, 'chi_sim.traineddata');
  if (fs.existsSync(nestedLang) && fs.statSync(nestedLang).isFile()) {
    copyFile(nestedLang, path.join(tessdata, 'chi_sim.traineddata'));
  } else if (fs.existsSync(flatLang) && fs.statSync(flatLang).isFile()) {
    copyFile(flatLang, path.join(tessdata, 'chi_sim.traineddata'));
  }

  for (const name of fs.readdirSync(wasmRoot)) {
    if (!name.endsWith('.traineddata')) continue;
    const full = path.join(wasmRoot, name);
    if (fs.statSync(full).isFile()) {
      copyFile(full, path.join(tessdata, name));
    }
  }
}

function swapStagingIntoWasmRoot() {
  for (const name of fs.readdirSync(wasmRoot)) {
    if (name === '.reorganize-staging' || name === 'README.md') continue;
    rmSafe(path.join(wasmRoot, name));
  }
  for (const name of fs.readdirSync(staging)) {
    fs.renameSync(path.join(staging, name), path.join(wasmRoot, name));
  }
  rmSafe(staging);
}

function main() {
  if (hasFlatLayout() && !hasLegacyLayout()) {
    console.log('[reorganize-wasm] Already using deployment layout. Nothing to do.');
    return;
  }

  if (!hasLegacyLayout()) {
    console.error(
      '[reorganize-wasm] Expected legacy folders (pymupdf-wasm-0.11.16, etc.) or flat layout.'
    );
    process.exit(1);
  }

  console.log('[reorganize-wasm] Building deployment layout in staging...');
  buildStagingFromLegacy();
  console.log('[reorganize-wasm] Replacing wasm/ contents...');
  swapStagingIntoWasmRoot();
  console.log('[reorganize-wasm] Done. Upload wasm/ to https://your-site/wasm/');
}

main();
