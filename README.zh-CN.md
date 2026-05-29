# 维鲁多魔盒 PDF

基于 [BentoPDF](https://github.com/alam00000/bentopdf) 的隐私优先、纯浏览器端 PDF 工具箱（中文定制版）。

- **在线站点**：https://pdf.mvp56.com  
- **本仓库**：https://github.com/cdcdefg/pdf-  
- **上游项目**：https://github.com/alam00000/bentopdf  
- **许可证**：[AGPL-3.0](LICENSE)（与上游相同）

## 与 BentoPDF 的关系

本项目是 BentoPDF 的**衍生作品（fork / derivative work）**，在尊重原作者与 AGPL-3.0 的前提下进行定制，并非独立开发的同类产品。

感谢 [BentoPDF](https://github.com/alam00000/bentopdf) 及其作者 [@alam00000](https://github.com/alam00000) 提供优秀的开源基础。

## 本仓库主要改动

| 类别 | 说明 |
|------|------|
| 界面语言 | 默认中文，工具页与弹窗/加载提示中文化 |
| 品牌 | 维鲁多魔盒 PDF 名称、Logo、页脚 |
| 构建 | `build-weiludu.mjs` / `build-weiludu.ps1` 一键构建部署包 |
| 部署 | 面向 `https://pdf.mvp56.com` 的 Simple Mode + 仅中文站点配置 |
| 脚本 | `scripts/generate-i18n-pages.mjs`、`scripts/build-translate-ui-text.mjs` 等 i18n 与 UI 文案生成 |

完整技术文档、工具列表、WASM 配置等仍以原项目 README 为准，见下方 [英文原版 README](README.md)。

## 快速开始

### 环境要求

- Node.js 18+（推荐 20+）
- npm

### 安装依赖

```bash
npm install
```

### 开发

```bash
npm run dev
```

### 构建（维鲁多魔盒生产包）

```bash
node build-weiludu.mjs
```

构建产物在 `dist/` 目录，上传到静态服务器即可。本地打包 zip 文件名形如 `dist-weiludu-*.zip`（已加入 `.gitignore`，需在本地自行构建）。

### 环境变量说明（构建时）

`build-weiludu.mjs` 中已预设：

- `SIMPLE_MODE=true` — 精简营销页，适合自建站
- `VITE_DEFAULT_LANGUAGE=zh`、`VITE_ZH_ONLY=true` — 仅中文
- `VITE_BRAND_NAME` — 维鲁多魔盒PDF
- `SITE_URL` — https://pdf.mvp56.com

## 开源与合规（AGPL-3.0）

使用、修改、再分发本仓库代码时，请遵守 [GNU AGPL v3](LICENSE)：

1. **保留** `LICENSE` 文件  
2. **公开**你对本项目的修改后的完整源码（本 GitHub 仓库即满足对外提供源码的常见方式）  
3. **注明**本项目基于 BentoPDF，并保留对上游的致谢  
4. 若你通过网站向用户提供本软件的功能，用户应能获取与线上一致的源代码（可在页脚放置「源代码」链接指向本仓库）

若你希望**闭源商用**或**不公开修改**，需向上游购买 [BentoPDF 商业许可](https://bentopdf.com/licensing.html)，本说明不构成法律意见。

## 源代码结构（定制相关）

```
build-weiludu.mjs          # 生产构建入口
public/locales/zh/         # 中文语言包
src/js/i18n/               # 运行时 i18n 与 UI 文案本地化
scripts/generate-i18n-pages.mjs
scripts/build-translate-ui-text.mjs
```

## 问题反馈

- 与本仓库中文/品牌/构建相关：请在 [cdcdefg/pdf- Issues](https://github.com/cdcdefg/pdf-/issues) 提交  
- 与 BentoPDF 核心功能/上游相关：建议同时参考 [alam00000/bentopdf Issues](https://github.com/alam00000/bentopdf/issues)
