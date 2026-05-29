#!/usr/bin/env node
/**
 * Add data-i18n to custom How It Works sections and zh translations in tools.json
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const pagesDir = path.join(root, 'src', 'pages');
const zhToolsPath = path.join(root, 'public', 'locales', 'zh', 'tools.json');

/** @type {Record<string, { toolKey: string, steps: { title: string, description: string }[] }>} */
const TOOL_STEPS_ZH = {
  mergePdf: {
    steps: [
      { title: '上传 PDF', description: '选择或拖放多个需要合并的 PDF 文件' },
      { title: '调整顺序', description: '上下拖动文件，按您需要的顺序排列' },
      { title: '合并文件', description: '点击合并按钮，将所有 PDF 合并为一个文档' },
      {
        title: '下载',
        description: '保存合并后的 PDF，页面顺序与您设定的一致',
      },
    ],
  },
  splitPdf: {
    steps: [
      { title: '上传 PDF', description: '选择要拆分或提取页面的 PDF 文件' },
      {
        title: '选择拆分方式',
        description: '选择指定页面、页码范围，或拆分为单页文件',
      },
      { title: '预览并选择', description: '查看页面缩略图，精确选择需要的页面' },
      {
        title: '拆分并下载',
        description: '将提取的页面下载为单独 PDF，或打包为 ZIP',
      },
    ],
  },
  compressPdf: {
    steps: [
      { title: '上传 PDF', description: '点击或拖放选择一个或多个 PDF 文件' },
      {
        title: '选择算法',
        description: '选择 Condense（推荐）或 Photon（适合图片较多的 PDF）',
      },
      {
        title: '选择压缩级别',
        description: '选择轻度、平衡、强力或极限压缩',
      },
      {
        title: '自定义并压缩',
        description: '可选灰度或高级设置，然后执行压缩',
      },
      { title: '下载', description: '保存压缩后的 PDF，体积最多可减小约 90%' },
    ],
  },
  addPageLabels: {
    steps: [
      { title: '上传文件', description: '选择需要重新标记页码的 PDF 文件' },
      {
        title: '定义规则',
        description:
          '设置一条或多条页面标签规则，包括页码范围、样式、前缀和起始值',
      },
      { title: '下载', description: '保存已更新页面标签的 PDF' },
    ],
  },
  adjustColors: {
    steps: [
      { title: '上传文件', description: '点击或拖放 PDF 文件到此处' },
      { title: '调整颜色', description: '微调颜色设置并实时预览效果' },
      { title: '下载', description: '立即保存调色后的 PDF' },
    ],
  },
  batesNumbering: {
    steps: [
      {
        title: '上传文件',
        description: '上传一个或多个 PDF。多文件时可拖动调整顺序。',
      },
      {
        title: '配置样式',
        description:
          '选择预设或自定义模板，可使用 [BATES]、[PAGE]、[FILE] 等占位符',
      },
      {
        title: '下载',
        description: '即时获取已添加 Bates 编号的 PDF；多文件将以 ZIP 提供',
      },
    ],
  },
  deskewPdf: {
    steps: [
      { title: '上传 PDF', description: '选择页面倾斜的扫描版 PDF' },
      { title: '自动检测', description: 'OpenCV 分析并检测倾斜角度' },
      { title: '下载', description: '立即获取校正后的 PDF' },
    ],
  },
  digitalSignPdf: {
    steps: [
      { title: '上传 PDF', description: '选择需要签名的 PDF 文档' },
      {
        title: '上传证书',
        description: '提供 .pfx 或 .p12 证书文件及密码',
      },
      { title: '签名并下载', description: '应用数字签名并下载已签名 PDF' },
    ],
  },
  emailToPdf: {
    steps: [
      { title: '上传邮件文件', description: '点击或拖放 .eml 或 .msg 文件' },
      { title: '处理', description: '点击转换按钮生成 PDF' },
      { title: '下载', description: '立即保存转换后的 PDF' },
    ],
  },
  fontToOutline: {
    steps: [
      { title: '上传 PDF', description: '选择包含嵌入字体的 PDF 文件' },
      { title: '转换', description: 'Ghostscript 将所有字体转为矢量路径' },
      { title: '下载', description: '立即获取不依赖字体的 PDF' },
    ],
  },
  pdfOverlay: {
    steps: [
      { title: '上传两个 PDF', description: '上传底稿 PDF 和要叠加/衬底的 PDF' },
      {
        title: '选择模式',
        description: '选择叠加（在上）或衬底（在下），可设置页码范围与重复',
      },
      { title: '下载', description: '下载已应用叠加或衬底效果的 PDF' },
    ],
  },
  pdfToCbz: {
    steps: [
      { title: '上传 PDF', description: '选择要转为漫画压缩包的 PDF' },
      { title: '选择设置', description: '选择图片格式、质量及可选元数据' },
      { title: '下载 CBZ', description: '获取可在漫画阅读器中打开的 .cbz 文件' },
    ],
  },
  pdfToJpg: {
    steps: [
      { title: '上传 PDF', description: '选择要转为图片的 PDF 文件' },
      { title: '选择质量', description: '选择图片质量（低、中、高、最高）' },
      { title: '选择页面', description: '转换全部页面或仅转换指定页面' },
      {
        title: '下载图片',
        description: '单独保存 JPG，或打包为 ZIP 压缩包下载',
      },
    ],
  },
  scannerEffect: {
    steps: [
      { title: '上传文件', description: '点击或拖放 PDF 文件到此处' },
      { title: '调整设置', description: '自定义扫描仪效果并实时预览' },
      { title: '下载', description: '立即保存带扫描效果的 PDF' },
    ],
  },
  timestampPdf: {
    steps: [
      { title: '上传 PDF', description: '选择需要添加时间戳的 PDF 文档' },
      { title: '选择 TSA 服务器', description: '选择可信的时间戳服务机构' },
      {
        title: '时间戳并下载',
        description: '应用 RFC 3161 时间戳并下载 PDF',
      },
    ],
  },
  validateSignaturePdf: {
    steps: [
      { title: '上传 PDF', description: '从设备中选择已数字签名的 PDF' },
      {
        title: '自动分析',
        description: '工具会提取并解析文档中的所有数字签名',
      },
      {
        title: '查看结果',
        description: '查看签名人信息、证书有效性及签名状态',
      },
    ],
  },
  wordToPdf: {
    steps: [
      { title: '上传 Word 文件', description: '选择或拖放要转换的 DOCX/DOC 文件' },
      { title: '自动转换', description: '自动开始转换，在浏览器本地处理' },
      { title: '预览结果', description: '查看转换后的 PDF，版式尽量保留' },
      { title: '下载 PDF', description: '保存 PDF 文件，版式完整保留' },
    ],
  },
};

const PAGE_TO_TOOL = {
  'merge-pdf': 'mergePdf',
  'split-pdf': 'splitPdf',
  'compress-pdf': 'compressPdf',
  'add-page-labels': 'addPageLabels',
  'adjust-colors': 'adjustColors',
  'bates-numbering': 'batesNumbering',
  'deskew-pdf': 'deskewPdf',
  'digital-sign-pdf': 'digitalSignPdf',
  'email-to-pdf': 'emailToPdf',
  'font-to-outline': 'fontToOutline',
  'overlay-pdf': 'pdfOverlay',
  'pdf-to-cbz': 'pdfToCbz',
  'pdf-to-jpg': 'pdfToJpg',
  'scanner-effect': 'scannerEffect',
  'timestamp-pdf': 'timestampPdf',
  'validate-signature-pdf': 'validateSignaturePdf',
  'word-to-pdf': 'wordToPdf',
};

function patchHtmlFile(pageFile, toolKey, stepCount) {
  const filePath = path.join(pagesDir, pageFile);
  let html = fs.readFileSync(filePath, 'utf8');

  const headingIdx = html.indexOf('data-i18n="howItWorks.title"');
  if (headingIdx === -1) {
    console.warn(`[skip] no howItWorks: ${pageFile}`);
    return;
  }

  const sectionStart = html.lastIndexOf('<section', headingIdx);
  const sectionEnd = html.indexOf('</section>', headingIdx);
  if (sectionStart === -1 || sectionEnd === -1) {
    console.warn(`[skip] no section: ${pageFile}`);
    return;
  }

  let section = html.slice(sectionStart, sectionEnd + '</section>'.length);
  let stepIndex = 0;

  section = section.replace(
    /<div class="flex-1">([\s\S]*?)<\/div>/g,
    (_, inner) => {
      stepIndex += 1;
      const n = stepIndex;
      let block = inner;

      block = block.replace(
        /<h3([^>]*)>([\s\S]*?)<\/h3>/,
        (m, attrs, text) => {
          if (attrs.includes('data-i18n')) return m;
          return `<h3${attrs} data-i18n="tools:${toolKey}.howItWorksStep${n}Title">${text.trim()}</h3>`;
        }
      );

      block = block.replace(
        /<p class="text-gray-400"([^>]*)>([\s\S]*?)<\/p>/,
        (m, attrs, text) => {
          if (attrs.includes('data-i18n')) return m;
          const clean = text.replace(/\s+/g, ' ').trim();
          return `<p class="text-gray-400"${attrs} data-i18n="tools:${toolKey}.howItWorksStep${n}Description">${clean}</p>`;
        }
      );

      return `<div class="flex-1">${block}</div>`;
    }
  );

  html = html.slice(0, sectionStart) + section + html.slice(sectionEnd + '</section>'.length);
  fs.writeFileSync(filePath, html);
  console.log(`[patch] ${pageFile} (${stepIndex} steps)`);
}

function mergeZhTools() {
  const tools = JSON.parse(fs.readFileSync(zhToolsPath, 'utf8'));

  for (const [toolKey, { steps }] of Object.entries(TOOL_STEPS_ZH)) {
    if (!tools[toolKey]) tools[toolKey] = {};
    steps.forEach((step, i) => {
      const n = i + 1;
      tools[toolKey][`howItWorksStep${n}Title`] = step.title;
      tools[toolKey][`howItWorksStep${n}Description`] = step.description;
    });
  }

  fs.writeFileSync(zhToolsPath, JSON.stringify(tools, null, 2) + '\n');
  console.log('[patch] updated public/locales/zh/tools.json');
}

for (const [page, toolKey] of Object.entries(PAGE_TO_TOOL)) {
  patchHtmlFile(`${page}.html`, toolKey, TOOL_STEPS_ZH[toolKey].steps.length);
}
mergeZhTools();
