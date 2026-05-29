# WASM 自托管目录

将本文件夹**原样上传**到网站根目录下的 `/wasm/` 即可（与 `dist` 站点并列，或合并进 `dist/wasm/`）。

## 目录结构

```
wasm/
├── pymupdf/          → /wasm/pymupdf/     (含 dist/、assets/)
├── gs/               → /wasm/gs/
├── cpdf/             → /wasm/cpdf/
├── tesseract/        → /wasm/tesseract/   (worker.min.js)
├── tesseract-core/   → /wasm/tesseract-core/
└── tessdata/         → /wasm/tessdata/    (*.traineddata)
```

## 首次整理（从 npm 包解压的旧目录名）

若仍是 `pymupdf-wasm-0.11.16/` 等旧文件夹名，在项目根目录执行：

```bash
node scripts/reorganize-wasm-folder.mjs
```

## 构建时

`npm run build` / `build-weiludu.ps1` 会自动把本目录复制到 `dist/wasm/`。
