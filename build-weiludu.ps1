# 维鲁多魔盒PDF — Simple Mode 一键编译（在 PowerShell 中运行）
# 用法: cd e:\cursor\bentopdf-main; .\build-weiludu.ps1

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$env:SIMPLE_MODE = "true"
$env:BASE_URL = "/"
$env:SITE_URL = "https://pdf.mvp56.com"
$env:VITE_BRAND_NAME = "维鲁多魔盒PDF"
$env:VITE_BRAND_LOGO = "images/weiludu-logo.png"
$env:VITE_DEFAULT_LANGUAGE = "zh"
$env:VITE_ZH_ONLY = "true"
$env:VITE_FOOTER_TEXT = "© 2026 维鲁多魔盒PDF. 保留所有权利。"
# WASM/OCR: empty = same-origin /wasm/ (copied from ./wasm at build time)
$env:VITE_WASM_PYMUPDF_URL = ""
$env:VITE_WASM_GS_URL = ""
$env:VITE_WASM_CPDF_URL = ""
$env:VITE_TESSERACT_WORKER_URL = ""
$env:VITE_TESSERACT_CORE_URL = ""
$env:VITE_TESSERACT_LANG_URL = ""
$env:NODE_OPTIONS = "--max-old-space-size=3072"

Write-Host ">>> [1/6] TypeScript..." -ForegroundColor Cyan
npx tsc

Write-Host ">>> [2/6] Vite build (~1 min)..." -ForegroundColor Cyan
npx vite build

Write-Host ">>> [2b] Sanitize source HTML brands..." -ForegroundColor Cyan
node scripts/sanitize-source-brand.mjs

Write-Host ">>> [3/6] i18n pages (~1 min)..." -ForegroundColor Cyan
node scripts/generate-i18n-pages.mjs

Write-Host ">>> [3b] Sanitize dist brands..." -ForegroundColor Cyan
node scripts/sanitize-brand.mjs
node scripts/fix-github-links.mjs

Write-Host ">>> [4/6] sitemap..." -ForegroundColor Cyan
node scripts/generate-sitemap.mjs

Write-Host ">>> [5/6] security headers..." -ForegroundColor Cyan
node scripts/generate-security-headers.mjs

Write-Host ">>> [6/6] SEO audit..." -ForegroundColor Cyan
node scripts/seo-audit.mjs

$zipName = "dist-weiludu-$(Get-Date -Format 'yyyyMMdd-HHmm').zip"
Write-Host ">>> Packaging $zipName ..." -ForegroundColor Cyan
if (Test-Path $zipName) { Remove-Item $zipName -Force }
Compress-Archive -Path "dist\*" -DestinationPath $zipName -CompressionLevel Optimal
$zipMb = [math]::Round((Get-Item $zipName).Length / 1MB, 1)

Write-Host ""
Write-Host "Done." -ForegroundColor Green
Write-Host "  dist\     -> site files (upload to https://pdf.mvp56.com)"
Write-Host "  $zipName -> ${zipMb} MB (same content, for upload)"
Write-Host "  wasm\     -> upload separately to /wasm/"
