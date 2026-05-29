import fs from 'fs';
import path from 'path';
import { JSDOM } from 'jsdom';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DIST_DIR = path.resolve(__dirname, '../dist');
const LOCALES_DIR = path.resolve(__dirname, '../public/locales');
const SITE_URL = (process.env.SITE_URL || 'https://www.bentopdf.com').replace(
  /\/+$/,
  ''
);
const BASE_PATH = (process.env.BASE_URL || '/').replace(/\/$/, '');
const BRAND_NAME = process.env.VITE_BRAND_NAME || 'BentoPDF';
const BRAND_LOGO = (process.env.VITE_BRAND_LOGO || 'images/weiludu-logo.png').replace(
  /^\//,
  ''
);
const IS_SIMPLE_MODE = process.env.SIMPLE_MODE === 'true';

const languages = fs.readdirSync(LOCALES_DIR).filter((file) => {
  return fs.statSync(path.join(LOCALES_DIR, file)).isDirectory();
});

const toCamelCase = (str) => {
  return str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());
};

const KEY_MAPPING = {
  index: 'home',
  404: 'notFound',
};

const PAGE_TOOL_KEY_OVERRIDES = {
  bookmark: 'editBookmarks',
  'combine-single-page': 'combineToSinglePage',
  'edit-pdf': 'pdfEditor',
  'form-creator': 'createPdfForm',
  'form-filler': 'pdfFormFiller',
  'organize-pdf': 'duplicateOrganize',
  'overlay-pdf': 'pdfOverlay',
  'pdf-layers': 'pdfOcg',
  'pdf-to-docx': 'pdfToWord',
  'pdf-to-zip': 'pdfsToZip',
  'text-color': 'changeTextColor',
  'txt-to-pdf': 'textToPdf',
};

function loadAllTranslations() {
  const translations = {};
  for (const lang of languages) {
    if (lang === 'en') continue;
    const commonPath = path.join(LOCALES_DIR, `${lang}/common.json`);
    const toolsPath = path.join(LOCALES_DIR, `${lang}/tools.json`);
    translations[lang] = {
      common: fs.existsSync(commonPath)
        ? JSON.parse(fs.readFileSync(commonPath, 'utf-8'))
        : {},
      tools: fs.existsSync(toolsPath)
        ? JSON.parse(fs.readFileSync(toolsPath, 'utf-8'))
        : {},
    };
  }
  return translations;
}

function loadEnglishTools() {
  const toolsPath = path.join(LOCALES_DIR, 'en/tools.json');
  if (!fs.existsSync(toolsPath)) return {};
  return JSON.parse(fs.readFileSync(toolsPath, 'utf-8'));
}

const ENGLISH_TOOLS = loadEnglishTools();

const ZH_DEFAULT = process.env.VITE_DEFAULT_LANGUAGE === 'zh';
const IS_ZH_ONLY = process.env.VITE_ZH_ONLY === 'true';

const HUB_PAGE_KEYS = {
  tools: 'hubPages.tools',
  'pdf-converter': 'hubPages.pdfConverter',
  'pdf-editor': 'hubPages.pdfEditor',
  'pdf-security': 'hubPages.pdfSecurity',
  'pdf-merge-split': 'hubPages.pdfMergeSplit',
};

let zhBundlesCache = null;
function loadZhBundles() {
  if (!zhBundlesCache) {
    zhBundlesCache = {
      common: JSON.parse(
        fs.readFileSync(path.join(LOCALES_DIR, 'zh/common.json'), 'utf-8')
      ),
      tools: JSON.parse(
        fs.readFileSync(path.join(LOCALES_DIR, 'zh/tools.json'), 'utf-8')
      ),
    };
  }
  return zhBundlesCache;
}

function getByPath(obj, path) {
  return path.split('.').reduce((acc, key) => acc?.[key], obj);
}

function resolveI18nText(key, common, tools) {
  if (!key) return null;
  if (key.includes(':')) {
    const [ns, rest] = key.split(':');
    const root = ns === 'tools' ? tools : common;
    return getByPath(root, rest);
  }
  return getByPath(common, key);
}

function sanitizeBrandHtml(html) {
  const host = SITE_URL.replace(/^https?:\/\//, '').replace(/\/+$/, '');
  return html
    .replace(/https?:\/\/github\.com\/alam00000\/bentopdf[^\s"'<>]*/gi, '#')
    .replace(/https?:\/\/(www\.)?(instagram|linkedin)\.com\/[^\s"'<>]*(bentopdf|BentoPDF)[^\s"'<>]*/gi, '#')
    .replace(/https?:\/\/x\.com\/BentoPDF[^\s"'<>]*/gi, '#')
    .replace(/Bento\s*PDF/gi, BRAND_NAME)
    .replace(/www\.bentopdf\.com/gi, host)
    .replace(/https?:\/\/bentopdf\.com/gi, SITE_URL.replace(/\/+$/, ''))
    .replace(/@BentoPDF/gi, '')
    .replace(/data-bentopdf-/g, 'data-pdf-app-')
    .replace(/©\s*2026\s*BentoPDF/gi, `© 2026 ${BRAND_NAME}`);
}

function pageNameToToolKey(pageName) {
  if (PAGE_TOOL_KEY_OVERRIDES[pageName]) return PAGE_TOOL_KEY_OVERRIDES[pageName];
  if (KEY_MAPPING[pageName]) return KEY_MAPPING[pageName];
  return pageName.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function interpolate(template, vars) {
  if (!template) return '';
  return template.replace(/\{\{(\w+)\}\}/g, (_, key) => vars[key] ?? '');
}

function setSummaryQuestion(summary, text) {
  summary.childNodes.forEach((node) => {
    if (node.nodeType === 3) summary.removeChild(node);
  });
  const icon = summary.querySelector('i, svg');
  const textNode = summary.ownerDocument.createTextNode(text);
  if (icon) summary.insertBefore(textNode, icon);
  else summary.appendChild(textNode);
}

function translateHowItWorksTitles(document, common) {
  const hiw = common.howItWorks;
  if (!hiw) return;

  const section = document
    .querySelector('h2[data-i18n="howItWorks.title"]')
    ?.closest('section');
  if (!section) return;

  section.classList.remove('simply-hide-en-seo');

  const usesGenericTemplate = section.querySelector(
    '[data-i18n="howItWorks.step1"]'
  );
  if (!usesGenericTemplate) return;

  const steps = section.querySelectorAll('.flex-1');
  const titles = [hiw.step1Title, hiw.step2Title, hiw.step3Title];
  const descriptions = [hiw.step1, hiw.step2, hiw.step3];

  steps.forEach((flex, index) => {
    const h3 = flex.querySelector('h3');
    const p = flex.querySelector('p');
    if (h3 && !h3.getAttribute('data-i18n')?.startsWith('tools:') && titles[index]) {
      h3.textContent = titles[index];
    }
    if (p?.getAttribute('data-i18n')?.startsWith('howItWorks.step') && descriptions[index]) {
      p.textContent = descriptions[index];
    }
  });
}

function translateToolPageFaq(document, common, tools, pageName) {
  const faq = common.toolPageFaq;
  if (!faq || !pageName) return;

  const heading = document.querySelector('h2[data-i18n="faq.sectionTitle"]');
  if (!heading) return;

  const section = heading.closest('section');
  if (!section) return;

  const pageToolKey = pageNameToToolKey(pageName);
  const toolName = tools[pageToolKey]?.name || '';

  const configs = [
    {
      q: interpolate(faq.isFreeQuestion, { tool: toolName }),
      a: faq.isFreeAnswer,
    },
    { q: faq.privacyQuestion, a: faq.privacyAnswer },
    { q: faq.sizeLimitQuestion, a: faq.sizeLimitAnswer },
  ];

  section.querySelectorAll('details').forEach((details, index) => {
    const item = configs[index];
    if (!item) return;

    const summary = details.querySelector('summary');
    const p = details.querySelector('p');

    if (summary && item.q) setSummaryQuestion(summary, item.q);
    if (p && item.a) p.textContent = item.a;
  });

  section.classList.remove('simply-hide-en-seo');
}

function hrefToToolKey(href) {
  if (!href) return null;
  const match =
    href.match(/\/([a-z0-9-]+)\.html$/i) ||
    href.match(/\/([a-z0-9-]+)\/?$/i) ||
    href.match(/^([a-z0-9-]+)\.html$/i);
  if (!match) return null;
  return pageNameToToolKey(match[1].toLowerCase());
}

function translateToolLinksOnPage(document, tools) {
  document.querySelectorAll('a[href]').forEach((link) => {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || href.startsWith('http')) return;

    const toolKey = hrefToToolKey(href);
    if (!toolKey) return;

    const entry = tools[toolKey];
    if (!entry?.name) return;

    const h3 = link.querySelector('h3');
    const p = link.querySelector('p');

    if (h3) h3.textContent = entry.name;
    if (p) {
      if (entry.subtitle) p.textContent = entry.subtitle;
      else p.textContent = `免费在线 ${entry.name} 工具`;
    }
  });
}

function translateGenericHowItWorksH3(document, common) {
  const hiw = common.howItWorks;
  if (!hiw) return;

  const section = document
    .querySelector('h2[data-i18n="howItWorks.title"]')
    ?.closest('section');
  if (!section) return;

  const steps = section.querySelectorAll('.flex-1');
  const titles = [hiw.step1Title, hiw.step2Title, hiw.step3Title];
  const descriptions = [hiw.step1, hiw.step2, hiw.step3];

  steps.forEach((flex, index) => {
    const h3 = flex.querySelector('h3');
    const p = flex.querySelector('p');
    if (h3 && titles[index] && !h3.getAttribute('data-i18n')?.startsWith('tools:')) {
      h3.textContent = titles[index];
    }
    if (
      p &&
      descriptions[index] &&
      p.getAttribute('data-i18n')?.startsWith('howItWorks.step')
    ) {
      p.textContent = descriptions[index];
    }
  });
}

function translateMergePageUI(document, common) {
  const merge = common.merge;
  if (!merge) return;

  const fileBtn = document.getElementById('file-mode-btn');
  const pageBtn = document.getElementById('page-mode-btn');
  if (fileBtn) fileBtn.textContent = merge.fileMode;
  if (pageBtn) pageBtn.textContent = merge.pageMode;

  const filePanel = document.getElementById('file-mode-panel');
  if (filePanel && merge.fileModeInstructions?.length) {
    const items = filePanel.querySelectorAll('ul li');
    merge.fileModeInstructions.forEach((text, i) => {
      if (items[i]) items[i].textContent = text;
    });
    const strong = filePanel.querySelector('strong');
    if (strong) strong.textContent = merge.howItWorks;
  }

  const pagePanel = document.getElementById('page-mode-panel');
  if (pagePanel && merge.pageModeInstructions?.length) {
    const items = pagePanel.querySelectorAll('ul li');
    merge.pageModeInstructions.forEach((text, i) => {
      if (items[i]) items[i].textContent = text;
    });
    const strong = pagePanel.querySelector('strong');
    if (strong) strong.textContent = merge.howItWorks;
  }

  const processBtn = document.getElementById('process-btn');
  if (processBtn && !processBtn.getAttribute('data-i18n') && merge.mergePdfs) {
    processBtn.textContent = merge.mergePdfs;
  }
}

function translateHubPage(document, common, pageName) {
  const hubKey = HUB_PAGE_KEYS[pageName];
  if (!hubKey) return;

  const hub = getByPath(common, hubKey);
  if (!hub) return;

  if (hub.pageTitle) {
    document.title = hub.pageTitle.replace(/\{\{brand\}\}/g, BRAND_NAME);
    const setMeta = (sel, val) => {
      const el = document.querySelector(sel);
      if (el && val) el.setAttribute('content', val);
    };
    setMeta('meta[name="title"]', hub.pageTitle);
    setMeta('meta[property="og:title"]', hub.pageTitle);
    setMeta('meta[name="twitter:title"]', hub.pageTitle);
  }

  if (hub.metaDescription) {
    const setMeta = (sel, val) => {
      const el = document.querySelector(sel);
      if (el && val) el.setAttribute('content', val);
    };
    setMeta('meta[name="description"]', hub.metaDescription);
    setMeta('meta[property="og:description"]', hub.metaDescription);
    setMeta('meta[name="twitter:description"]', hub.metaDescription);
  }

  const hero = document.querySelector('section.container h1');
  if (hero && hub.heroTitle) hero.textContent = hub.heroTitle;

  const heroDesc = hero?.parentElement?.querySelector('p');
  if (heroDesc && hub.heroDescription) heroDesc.textContent = hub.heroDescription;

  const gridTitle = document.querySelector(
    'section.container h2, section h2.text-2xl'
  );
  if (gridTitle && hub.gridTitle) gridTitle.textContent = hub.gridTitle;

  if (pageName === 'tools') {
    const search = document.getElementById('search-input');
    if (search && hub.searchPlaceholder) {
      search.setAttribute('placeholder', hub.searchPlaceholder);
    }
    const filters = {
      all: hub.allTools,
      converter: hub.converters,
      editor: hub.editors,
      security: hub.security,
      'merge-split': hub.mergeSplit,
      organize: hub.organize,
      optimize: hub.optimize,
      sign: hub.sign,
      ocr: hub.ocr,
      other: hub.other,
    };
    document.querySelectorAll('.category-filter').forEach((btn) => {
      const cat = btn.getAttribute('data-category');
      const label = filters[cat];
      if (!label) return;
      const countSpan = btn.querySelector('span');
      while (btn.firstChild && btn.firstChild !== countSpan) {
        btn.removeChild(btn.firstChild);
      }
      btn.insertBefore(document.createTextNode(`${label} `), countSpan);
    });

    const resultsWrap = document.getElementById('results-count')?.parentElement;
    if (resultsWrap && hub.resultsPrefix) {
      const count = document.getElementById('results-count');
      resultsWrap.textContent = '';
      resultsWrap.appendChild(document.createTextNode(hub.resultsPrefix + ' '));
      if (count) resultsWrap.appendChild(count);
      resultsWrap.appendChild(
        document.createTextNode(' ' + (hub.resultsSuffix || '个工具'))
      );
    }
  }
}

function translateNotFoundPage(document, common) {
  const nf = common.notFound;
  if (!nf) return;

  if (nf.pageTitle) document.title = nf.pageTitle;
  const setMeta = (sel, val) => {
    const el = document.querySelector(sel);
    if (el && val) el.setAttribute('content', val);
  };
  setMeta('meta[name="description"]', nf.metaDescription);
  setMeta('meta[property="og:title"]', nf.pageTitle);
  setMeta('meta[property="og:description"]', nf.metaDescription);
  setMeta('meta[name="twitter:title"]', nf.pageTitle);
  setMeta('meta[name="twitter:description"]', nf.metaDescription);

  const content404 = document.getElementById('404-content');
  if (!content404) return;

  const h2 = content404.querySelector('h2');
  if (h2 && nf.heading) h2.textContent = nf.heading;

  const desc = content404.querySelector('p');
  if (desc && nf.description) desc.textContent = nf.description;

  const buttons = content404.querySelectorAll('a');
  if (buttons[0] && nf.backHome) {
    const span = buttons[0].querySelector('span');
    if (span) span.textContent = nf.backHome;
  }
  if (buttons[1] && nf.browseTools) buttons[1].textContent = nf.browseTools;

  const tryThese = content404.querySelector('.mt-16 > p');
  if (tryThese && nf.tryThese) tryThese.textContent = nf.tryThese;

  const toolLinks = content404.querySelectorAll(
    '.flex.flex-wrap a, .mt-16 a'
  );
  const toolLabels = [nf.mergePdf, nf.splitPdf, nf.compressPdf, nf.editPdf];
  toolLinks.forEach((link, i) => {
    if (toolLabels[i]) link.textContent = toolLabels[i];
  });

  document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      const data = JSON.parse(script.textContent || '{}');
      if (data['@type'] === 'WebPage') {
        if (nf.pageTitle) data.name = nf.pageTitle;
        if (nf.metaDescription) data.description = nf.metaDescription;
        script.textContent = JSON.stringify(data, null, 2);
      }
    } catch {
      /* ignore */
    }
  });
}

function translateJsonLdToolMeta(document, tools, pageName) {
  const toolKey = pageNameToToolKey(pageName);
  const entry = tools[toolKey];
  if (!entry) return;

  const localizedName = entry.pageTitle || `${entry.name} - ${BRAND_NAME}`;
  const localizedDesc = entry.subtitle || '';

  document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      const data = JSON.parse(script.textContent || '{}');
      const patch = (node) => {
        if (!node || typeof node !== 'object') return;
        if (node['@type'] === 'SoftwareApplication' || node['@type'] === 'WebPage') {
          if (localizedName) node.name = localizedName;
          if (localizedDesc) node.description = localizedDesc;
        }
        if (node['@type'] === 'HowTo' && localizedName) {
          node.name = `如何使用 ${entry.name}`;
        }
        if (node['@type'] === 'BreadcrumbList' && Array.isArray(node.itemListElement)) {
          const last = node.itemListElement[node.itemListElement.length - 1];
          if (last && entry.name) last.name = entry.name;
        }
      };
      patch(data);
      if (Array.isArray(data['@graph'])) data['@graph'].forEach(patch);
      script.textContent = JSON.stringify(data, null, 2);
    } catch {
      /* ignore */
    }
  });
}

function translateJsonLdHowTo(document, common) {
  const hiw = common.howItWorks;
  if (!hiw) return;

  document.querySelectorAll('script[type="application/ld+json"]').forEach((script) => {
    try {
      const data = JSON.parse(script.textContent || '{}');
      const patchSteps = (steps) => {
        if (!Array.isArray(steps)) return;
        const names = [hiw.step1Title, hiw.step2Title, hiw.step3Title];
        const texts = [hiw.step1, hiw.step2, hiw.step3];
        steps.forEach((step, i) => {
          if (names[i]) step.name = names[i];
          if (texts[i]) step.text = texts[i];
        });
      };
      if (data['@type'] === 'HowTo' && data.step) patchSteps(data.step);
      if (Array.isArray(data['@graph'])) {
        data['@graph'].forEach((node) => {
          if (node['@type'] === 'HowTo' && node.step) patchSteps(node.step);
        });
      }
      script.textContent = JSON.stringify(data, null, 2);
    } catch {
      /* ignore invalid JSON-LD */
    }
  });
}

function collectToolStringPairs(enEntry, zhEntry, map, add) {
  if (!enEntry || !zhEntry) return;
  for (const field of Object.keys(enEntry)) {
    const enVal = enEntry[field];
    const zhVal = zhEntry[field];
    if (typeof enVal === 'string' && typeof zhVal === 'string' && enVal !== zhVal) {
      add(enVal, zhVal);
    } else if (
      enVal &&
      typeof enVal === 'object' &&
      !Array.isArray(enVal) &&
      zhVal &&
      typeof zhVal === 'object'
    ) {
      collectToolStringPairs(enVal, zhVal, map, add);
    }
  }
}

function buildGlobalPhraseMap(common, tools, pageName) {
  const map = new Map();
  const add = (en, zh) => {
    if (en && zh && en !== zh && !map.has(en)) map.set(en, zh);
  };

  const zhTools = loadZhBundles().tools;
  for (const key of Object.keys(ENGLISH_TOOLS)) {
    collectToolStringPairs(ENGLISH_TOOLS[key], zhTools[key], map, add);
  }

  add('Back to Tools', common.tools?.backToTools);
  add('Processing...', common.loader?.processing);
  add('Loading PDF...', '正在加载 PDF…');
  add('Loading PDFs...', '正在加载 PDF…');
  add('Loading...', '加载中…');
  add('OK', common.alert?.ok);
  add('Upload File', common.howItWorks?.step1Title);
  add('Process', common.howItWorks?.step2Title);
  add('Download', common.howItWorks?.step3Title);
  add('How It Works', common.howItWorks?.title);
  add('Related PDF Tools', common.relatedTools?.title);
  add('Related Tools', common.relatedTools?.title);
  add('Frequently Asked Questions', common.faq?.sectionTitle);
  add('Click to select files', common.upload?.clickToSelect);
  add('Click to select file', common.upload?.clickToSelect);
  add('or drag and drop', common.upload?.orDragAndDrop);
  add('Add More Files', common.upload?.addMore);
  add('Clear All', common.upload?.clearAll);
  add('Alert', common.alert?.title);
  add('File Mode', common.merge?.fileMode);
  add('Page Mode', common.merge?.pageMode);
  add('How it works:', common.merge?.howItWorks);

  const ui = common.toolUi || {};
  for (const enKey of Object.keys(ui)) {
    const zh = ui[enKey];
    const enLabels = {
      selectPagesVisually: 'Select Pages Visually',
      removeMetadata: 'Remove Metadata',
      removeAnnotations: 'Remove Annotations',
      removeJavaScript: 'Remove JavaScript',
      removeEmbeddedFiles: 'Remove Embedded Files',
      removeLayers: 'Remove Layers (OCG)',
      removeLinks: 'Remove Links',
      removeStructureTree: 'Remove Structure Tree',
      removeMarkInfo: 'Remove MarkInfo',
      removeEmbeddedFonts: 'Remove Embedded Fonts',
      removeEmbeddedThumbnails: 'Remove embedded thumbnails',
      addMargins: 'Add Margins',
      addBorder: 'Add Border',
      addSeparatorLines: 'Add Separator Lines',
      addPage: 'Add Page',
      addLayer: 'Add Layer',
      addToPage: 'Add to Page',
      selectStyle: 'Select Style',
      saveTemplate: 'Save Template',
      selectAll: 'Select All',
      deselectAll: 'Deselect All',
    };
    if (enLabels[enKey]) add(enLabels[enKey], zh);
  }

  const eb = tools.editBookmarks;
  if (pageName === 'bookmark' && eb) {
    add('Delete All', eb.deleteAll);
    add('Reset', eb.reset);
    add('PDF Viewer', eb.pdfViewer);
    add('Bookmarks', eb.bookmarksTab);
    add('Save PDF with Bookmarks', eb.saveWithBookmarks);
    add('Extract Existing Bookmarks', eb.extractExisting);
    add('Edit Bookmarks', eb.name);
    add('Or Import Bookmarks', eb.importSectionTitle);
  }

  return map;
}

function applyPhraseMapToTextNodes(root, map) {
  if (!root || map.size === 0) return;

  const SHOW_TEXT = 4;
  const walker = root.ownerDocument.createTreeWalker(root, SHOW_TEXT);

  let node;
  while ((node = walker.nextNode())) {
    const parent = node.parentElement;
    if (!parent || parent.closest('script, style')) continue;

    const trimmed = node.textContent.trim();
    if (!trimmed) continue;

    if (map.has(trimmed)) {
      node.textContent = node.textContent.replace(trimmed, map.get(trimmed));
    }
    // 不做子串替换，避免把 Word、PowerPoint 等英文词弄乱（如 Word → W换Dd）
  }
}

function translateRelatedToolsSection(document, common, tools) {
  document.querySelectorAll('h2[data-i18n="relatedTools.title"]').forEach((heading) => {
    const section = heading.closest('section');
    if (!section) return;

    section.classList.remove('simply-hide-en-seo');

    const title = resolveI18nText('relatedTools.title', common, tools);
    if (title) heading.textContent = title;

    section.querySelectorAll('a[href]').forEach((link) => {
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('http')) return;

      const match =
        href.match(/\/([a-z0-9-]+)\.html$/i) ||
        href.match(/^([a-z0-9-]+)\.html$/i);
      if (!match) return;

      const toolKey = pageNameToToolKey(match[1].toLowerCase());
      const entry = tools[toolKey];
      if (!entry) return;

      const h3 = link.querySelector('h3');
      const p = link.querySelector('p');

      if (h3 && entry.name) h3.textContent = entry.name;

      if (p) {
        const customKey = p.getAttribute('data-i18n');
        if (customKey) {
          const text = resolveI18nText(customKey, {}, tools);
          if (text) p.textContent = text;
        } else if (entry.subtitle) {
          p.textContent = entry.subtitle;
        } else if (entry.name) {
          p.textContent = `免费在线 ${entry.name} 工具`;
        }
      }
    });
  });
}

function applyStaticTranslations(document, common, tools, pageName = '') {
  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.getAttribute('data-i18n');
    const text = resolveI18nText(key, common, tools);
    if (!text) return;

    if (element.tagName === 'SUMMARY') {
      element.childNodes.forEach((node) => {
        if (node.nodeType === 3) element.removeChild(node);
      });
      const icon = element.querySelector('i, svg');
      const textNode = element.ownerDocument.createTextNode(text);
      if (icon) element.insertBefore(textNode, icon);
      else element.appendChild(textNode);
      return;
    }

    element.textContent = text;
  });

  document.querySelectorAll('option[data-i18n]').forEach((option) => {
    const key = option.getAttribute('data-i18n');
    const text = resolveI18nText(key, common, tools);
    if (text) option.textContent = text;
  });

  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    const key = element.getAttribute('data-i18n-placeholder');
    const text = resolveI18nText(key, common, tools);
    if (text) element.setAttribute('placeholder', text);
  });

  document.querySelectorAll('[data-i18n-title]').forEach((element) => {
    const key = element.getAttribute('data-i18n-title');
    const text = resolveI18nText(key, common, tools);
    if (text) element.setAttribute('title', text);
  });

  const loaderText = document.getElementById('loader-text');
  if (loaderText) {
    const text = resolveI18nText('loader.processing', common, tools);
    if (text) loaderText.textContent = text;
  }

  const processBtn = document.getElementById('process-btn');
  const toolTitle = document
    .querySelector('h1[data-i18n^="tools:"]')
    ?.textContent?.trim();
  if (processBtn && toolTitle && !processBtn.getAttribute('data-i18n')) {
    processBtn.textContent = toolTitle;
  }

  translateRelatedToolsSection(document, common, tools);
  translateToolLinksOnPage(document, tools);
  translateHowItWorksTitles(document, common);
  translateGenericHowItWorksH3(document, common);
  translateToolPageFaq(document, common, tools, pageName);
  translateMergePageUI(document, common);
  translateHubPage(document, common, pageName);
  translateNotFoundPage(document, common);
  translateJsonLdHowTo(document, common);
  translateJsonLdToolMeta(document, tools, pageName);

  const alertOk = document.getElementById('alert-ok');
  if (alertOk && common.alert?.ok) {
    alertOk.textContent = common.alert.ok;
  }

  const phraseMap = buildGlobalPhraseMap(common, tools, pageName);
  applyPhraseMapToTextNodes(document.body, phraseMap);

  if (!ZH_DEFAULT) {
    document.querySelectorAll('section').forEach((section) => {
      const h2 = section.querySelector(
        'h2[data-i18n="howItWorks.title"], h2[data-i18n="faq.sectionTitle"]'
      );
      if (h2) section.classList.add('simply-hide-en-seo');
    });
  }

  document.documentElement.setAttribute('data-zh-site', 'true');
}

// TODO@ALAM: Let users build only a single language
function buildUrl(langPrefix, pagePath) {
  const parts = [SITE_URL];
  if (BASE_PATH && BASE_PATH !== '') parts.push(BASE_PATH.replace(/^\//, ''));
  if (langPrefix) parts.push(langPrefix);
  if (pagePath) parts.push(pagePath.replace(/^\//, ''));
  return parts.filter(Boolean).join('/').replace(/\/+$/, '') || SITE_URL;
}

const ORGANIZATION_LD_MARKER = 'data-pdf-app-organization';

function injectOrganizationLd(document) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: BRAND_NAME,
    url: SITE_URL,
    logo: `${SITE_URL}/${BRAND_LOGO}`,
    ...(IS_SIMPLE_MODE
      ? {}
      : {
          sameAs: [
            'https://github.com/alam00000/bentopdf',
            'https://x.com/BentoPDF',
            'https://www.linkedin.com/company/bentopdf/',
            'https://www.instagram.com/thebentopdf/',
          ],
        }),
  };
  let script = document.querySelector(`script[${ORGANIZATION_LD_MARKER}]`);
  if (!script) {
    const existing = document.querySelectorAll(
      'script[type="application/ld+json"]'
    );
    for (const node of existing) {
      try {
        const parsed = JSON.parse(node.textContent || '');
        if (parsed && parsed['@type'] === 'Organization') {
          script = node;
          break;
        }
      } catch {
        continue;
      }
    }
  }
  if (!script) {
    script = document.createElement('script');
    script.setAttribute('type', 'application/ld+json');
    document.body.appendChild(script);
  }
  script.setAttribute(ORGANIZATION_LD_MARKER, '');
  script.textContent = JSON.stringify(data, null, 2);
}

const BREADCRUMB_MARKER = 'data-pdf-app-breadcrumb';

function injectToolBreadcrumb(document, lang, toolName, toolUrl) {
  const h1 = document.querySelector('h1[data-i18n^="tools:"]');
  if (!h1) return;
  if (document.querySelector(`[${BREADCRUMB_MARKER}]`)) return;

  const homeUrl =
    ZH_DEFAULT && lang === 'zh'
      ? buildUrl('', '')
      : buildUrl(lang === 'en' ? '' : lang, '');

  const nav = document.createElement('nav');
  nav.setAttribute('aria-label', 'Breadcrumb');
  nav.setAttribute(BREADCRUMB_MARKER, '');
  nav.className = 'text-sm text-gray-400 mb-4';

  const homeLink = document.createElement('a');
  homeLink.href = homeUrl;
  homeLink.className = 'hover:text-indigo-300';
  homeLink.textContent = BRAND_NAME;

  const sep = document.createElement('span');
  sep.setAttribute('aria-hidden', 'true');
  sep.className = 'mx-2';
  sep.textContent = '›';

  const current = document.createElement('span');
  current.className = 'text-gray-300';
  current.setAttribute('aria-current', 'page');
  current.textContent = toolName;

  nav.appendChild(homeLink);
  nav.appendChild(sep);
  nav.appendChild(current);

  h1.parentNode.insertBefore(nav, h1);

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: BRAND_NAME,
        item: homeUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: toolName,
        item: toolUrl,
      },
    ],
  };

  const script = document.createElement('script');
  script.setAttribute('type', 'application/ld+json');
  script.setAttribute(BREADCRUMB_MARKER, '');
  script.textContent = JSON.stringify(ld, null, 2);
  document.body.appendChild(script);
}

function resolveToolName(translationKey, langTools) {
  const langEntry = langTools && langTools[translationKey];
  if (langEntry && langEntry.name) return langEntry.name;
  const enEntry = ENGLISH_TOOLS[translationKey];
  return enEntry && enEntry.name ? enEntry.name : null;
}

function processFileForLanguage(
  originalContent,
  file,
  lang,
  translations,
  langDir
) {
  const filenameNoExt = file.replace('.html', '');
  let translationKey = toCamelCase(filenameNoExt);
  if (KEY_MAPPING[filenameNoExt]) {
    translationKey = KEY_MAPPING[filenameNoExt];
  }

  const { tools } = translations[lang];
  const dom = new JSDOM(originalContent);
  const document = dom.window.document;

  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  let title = null;
  let description = null;

  if (tools[translationKey]) {
    title =
      tools[translationKey].pageTitle ||
      (tools[translationKey].name
        ? `${tools[translationKey].name} - ${BRAND_NAME}`
        : null);
    description = tools[translationKey].subtitle;
  }

  if (title) {
    document.title = title;
    const metaTitle = document.querySelector('meta[property="og:title"]');
    if (metaTitle) metaTitle.content = title;
    const metaTwitterTitle = document.querySelector(
      'meta[name="twitter:title"]'
    );
    if (metaTwitterTitle) metaTwitterTitle.content = title;
  }

  if (description) {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.content = description;
    const metaOgDesc = document.querySelector(
      'meta[property="og:description"]'
    );
    if (metaOgDesc) metaOgDesc.content = description;
    const metaTwitterDesc = document.querySelector(
      'meta[name="twitter:description"]'
    );
    if (metaTwitterDesc) metaTwitterDesc.content = description;
  }

  document
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((el) => el.remove());

  const pagePath = filenameNoExt === 'index' ? '' : filenameNoExt;

  languages.forEach((l) => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = l;
    link.href = buildUrl(l === 'en' ? '' : l, pagePath);
    document.head.appendChild(link);
  });

  const defaultLink = document.createElement('link');
  defaultLink.rel = 'alternate';
  defaultLink.hreflang = 'x-default';
  defaultLink.href = buildUrl('', pagePath);
  document.head.appendChild(defaultLink);

  const localizedUrl = buildUrl(lang, pagePath);
  const canonicalUrl = buildUrl('', pagePath);
  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = localizedUrl;
  const twitterUrl = document.querySelector('meta[name="twitter:url"]');
  if (twitterUrl) twitterUrl.content = localizedUrl;

  injectOrganizationLd(document);

  const localizedToolName = resolveToolName(translationKey, tools);
  if (localizedToolName) {
    injectToolBreadcrumb(document, lang, localizedToolName, localizedUrl);
  }

  if (ZH_DEFAULT && lang === 'zh') {
    const { common: zhCommon, tools: zhTools } = loadZhBundles();
    applyStaticTranslations(document, zhCommon, zhTools, filenameNoExt);
  }

  const links = document.querySelectorAll('a[href]');
  links.forEach((link) => {
    const href = link.getAttribute('href');
    if (!href) return;

    if (ZH_DEFAULT && lang === 'zh') {
      return;
    }

    if (
      href.startsWith('http') ||
      href.startsWith('//') ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('javascript:') ||
      href.startsWith('data:') ||
      href.startsWith('vbscript:')
    ) {
      return;
    }

    if (href.startsWith('/assets/') || href.includes('/assets/')) return;

    const langPrefixRegex = new RegExp(
      `^(${BASE_PATH})?/(${languages.join('|')})(/|$)`
    );
    if (langPrefixRegex.test(href)) return;

    let newHref;
    if (href.startsWith('/')) {
      const pathWithoutBase = href.startsWith(BASE_PATH)
        ? href.slice(BASE_PATH.length)
        : href;
      newHref = `${BASE_PATH}/${lang}${pathWithoutBase}`;
    } else {
      newHref = `${BASE_PATH}/${lang}/${href}`;
    }

    link.setAttribute('href', newHref);
  });

  const result = dom.serialize();

  dom.window.close();

  fs.writeFileSync(path.join(langDir, file), sanitizeBrandHtml(result));
}

function updateEnglishFile(filePath, originalContent) {
  const filenameNoExt = path.basename(filePath, '.html');
  const dom = new JSDOM(originalContent);
  const document = dom.window.document;

  if (ZH_DEFAULT) {
    document.documentElement.lang = 'zh';
    document.documentElement.dir = 'ltr';
    const { common: zhCommon, tools: zhTools } = loadZhBundles();
    applyStaticTranslations(document, zhCommon, zhTools, filenameNoExt);
  }

  document
    .querySelectorAll('link[rel="alternate"][hreflang]')
    .forEach((el) => el.remove());

  const pagePath = filenameNoExt === 'index' ? '' : filenameNoExt;
  const canonicalUrl = buildUrl('', pagePath);

  if (!IS_ZH_ONLY) {
    languages.forEach((l) => {
      const link = document.createElement('link');
      link.rel = 'alternate';
      link.hreflang = l;
      link.href = buildUrl(l === 'en' ? '' : l, pagePath);
      document.head.appendChild(link);
    });

    const defaultLink = document.createElement('link');
    defaultLink.rel = 'alternate';
    defaultLink.hreflang = 'x-default';
    defaultLink.href = canonicalUrl;
    document.head.appendChild(defaultLink);
  }

  let canonical = document.querySelector('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.content = canonicalUrl;
  const twitterUrl = document.querySelector('meta[name="twitter:url"]');
  if (twitterUrl) twitterUrl.content = canonicalUrl;

  injectOrganizationLd(document);

  const enTranslationKey =
    KEY_MAPPING[filenameNoExt] || toCamelCase(filenameNoExt);
  if (ZH_DEFAULT) {
    const { tools: zhTools } = loadZhBundles();
    const zhToolName = resolveToolName(enTranslationKey, zhTools);
    if (zhToolName) {
      injectToolBreadcrumb(document, 'zh', zhToolName, canonicalUrl);
    }
    const zhEntry = zhTools[enTranslationKey];
    if (zhEntry?.pageTitle) {
      document.title = zhEntry.pageTitle;
    } else if (zhEntry?.name) {
      document.title = `${zhEntry.name} - ${BRAND_NAME}`;
    }
    if (zhEntry?.subtitle) {
      const metaDesc = document.querySelector('meta[name="description"]');
      if (metaDesc) metaDesc.setAttribute('content', zhEntry.subtitle);
      const metaOgDesc = document.querySelector('meta[property="og:description"]');
      if (metaOgDesc) metaOgDesc.setAttribute('content', zhEntry.subtitle);
      const metaTwitterDesc = document.querySelector('meta[name="twitter:description"]');
      if (metaTwitterDesc) metaTwitterDesc.setAttribute('content', zhEntry.subtitle);
    }
    if (zhEntry?.pageTitle || zhEntry?.name) {
      const pageTitle =
        zhEntry.pageTitle || `${zhEntry.name} - ${BRAND_NAME}`;
      const metaTitle = document.querySelector('meta[name="title"]');
      if (metaTitle) metaTitle.setAttribute('content', pageTitle);
      const metaOgTitle = document.querySelector('meta[property="og:title"]');
      if (metaOgTitle) metaOgTitle.setAttribute('content', pageTitle);
      const metaTwitterTitle = document.querySelector('meta[name="twitter:title"]');
      if (metaTwitterTitle) metaTwitterTitle.setAttribute('content', pageTitle);
      const metaApple = document.querySelector(
        'meta[name="apple-mobile-web-app-title"]'
      );
      if (metaApple && zhEntry.name) metaApple.setAttribute('content', zhEntry.name);
    }
  } else {
    const enToolName = resolveToolName(enTranslationKey, ENGLISH_TOOLS);
    if (enToolName) {
      injectToolBreadcrumb(document, 'en', enToolName, canonicalUrl);
    }
  }

  let result = dom.serialize();

  dom.window.close();

  if (ZH_DEFAULT && filenameNoExt === 'tools') {
    const { tools: zhTools, common: zhCommon } = loadZhBundles();
    const hub = getByPath(zhCommon, 'hubPages.tools');
    result = translateToolsDirectoryScript(result, zhTools, hub);
  }

  fs.writeFileSync(filePath, sanitizeBrandHtml(result));
}

function translateToolsDirectoryScript(html, zhTools, hub) {
  let out = html.replace(
    /name:\s*'([a-z0-9-]+)',\s*\n\s*title:\s*'[^']*'/g,
    (match, slug) => {
      const key = pageNameToToolKey(slug);
      const name = zhTools[key]?.name;
      if (!name) return match;
      const safe = name.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
      return `name: '${slug}',\n          title: '${safe}'`;
    }
  );

  if (hub?.noResultsTitle) {
    out = out.replace(/>\s*No tools found\s*</g, `>${hub.noResultsTitle}<`);
  }
  if (hub?.noResultsHint) {
    out = out.replace(
      />\s*Try adjusting your search or filter\s*</g,
      `>${hub.noResultsHint}<`
    );
  }

  return out;
}

function removeNonChineseLocaleDirs() {
  for (const ent of fs.readdirSync(DIST_DIR, { withFileTypes: true })) {
    if (!ent.isDirectory()) continue;
    if (languages.includes(ent.name)) {
      fs.rmSync(path.join(DIST_DIR, ent.name), { recursive: true, force: true });
      console.log(`   Removed locale dir: ${ent.name}/`);
    }
  }
}

async function generateI18nPages() {
  console.log('🌍 Generating i18n pages...');
  console.log(`   SITE_URL: ${SITE_URL}`);
  console.log(`   BASE_PATH: ${BASE_PATH || '/'}`);
  console.log(`   ZH_DEFAULT (root HTML 中文): ${ZH_DEFAULT}`);
  console.log(`   ZH_ONLY (仅中文，不生成了语言目录): ${IS_ZH_ONLY}`);
  console.log(`   Languages: ${languages.length} (${languages.join(', ')})`);

  if (!fs.existsSync(DIST_DIR)) {
    console.error('❌ dist directory not found. Please run build first.');
    process.exit(1);
  }

  console.log('   Loading translations...');
  const translations = loadAllTranslations();

  const htmlFiles = fs
    .readdirSync(DIST_DIR)
    .filter((file) => file.endsWith('.html'));

  console.log(`   Processing ${htmlFiles.length} HTML files...`);

  if (IS_ZH_ONLY) {
    console.log(`   Processing ${htmlFiles.length} root HTML files (Chinese only)...`);
    for (const file of htmlFiles) {
      const filePath = path.join(DIST_DIR, file);
      const originalContent = fs.readFileSync(filePath, 'utf-8');
      updateEnglishFile(filePath, originalContent);
    }
    removeNonChineseLocaleDirs();
  } else {
    for (const lang of languages) {
      if (lang === 'en') continue;
      const langDir = path.join(DIST_DIR, lang);
      if (!fs.existsSync(langDir)) {
        fs.mkdirSync(langDir, { recursive: true });
      }
    }

    let processed = 0;
    const total = htmlFiles.length * (languages.length - 1);

    for (const file of htmlFiles) {
      const filePath = path.join(DIST_DIR, file);
      const originalContent = fs.readFileSync(filePath, 'utf-8');

      for (const lang of languages) {
        if (lang === 'en') continue;

        const langDir = path.join(DIST_DIR, lang);

        processFileForLanguage(
          originalContent,
          file,
          lang,
          translations,
          langDir
        );

        processed++;
        if (processed % 10 === 0 || processed === total) {
          console.log(`   Progress: ${processed}/${total} pages`);
        }

        await new Promise((resolve) => setImmediate(resolve));
      }

      updateEnglishFile(filePath, originalContent);
    }
  }

  console.log('✅ i18n pages generated successfully!');
}

generateI18nPages().catch((err) => {
  console.error('❌ i18n page generation failed:', err);
  process.exit(1);
});
