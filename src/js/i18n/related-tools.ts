import { t } from './i18n';

const PAGE_KEY_OVERRIDES: Record<string, string> = {
  index: 'home',
  '404': 'notFound',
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

function pageNameToToolKey(pageName: string): string {
  if (PAGE_KEY_OVERRIDES[pageName]) {
    return PAGE_KEY_OVERRIDES[pageName];
  }
  return pageName.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
}

function hrefToPageName(href: string): string | null {
  const trimmed = href.trim();
  const match =
    trimmed.match(/\/([a-z0-9-]+)\.html$/i) ||
    trimmed.match(/^([a-z0-9-]+)\.html$/i);
  return match ? match[1].toLowerCase() : null;
}

/**
 * 翻译工具页底部「相关 PDF 工具」卡片（无 data-i18n 的硬编码英文）
 */
export function applyRelatedToolsTranslations(): void {
  document
    .querySelectorAll('h2[data-i18n="relatedTools.title"]')
    .forEach((heading) => {
      const section = heading.closest('section');
      if (!section) return;

      section.classList.remove('simply-hide-en-seo');

      section.querySelectorAll('a[href]').forEach((link) => {
        const href = link.getAttribute('href');
        if (!href || href.startsWith('#') || href.startsWith('http')) return;

        const pageName = hrefToPageName(href);
        if (!pageName) return;

        const toolKey = pageNameToToolKey(pageName);
        const nameKey = `tools:${toolKey}.name`;
        const subtitleKey = `tools:${toolKey}.subtitle`;

        const h3 = link.querySelector('h3');
        const p = link.querySelector('p');

        const toolName = t(nameKey);
        if (h3 && toolName && toolName !== nameKey) {
          h3.textContent = toolName;
        }

        if (p) {
          const customDesc = p.getAttribute('data-i18n');
          if (customDesc) {
            const translated = t(customDesc);
            if (translated && translated !== customDesc) {
              p.textContent = translated;
            }
          } else {
            const subtitle = t(subtitleKey);
            if (subtitle && subtitle !== subtitleKey) {
              p.textContent = subtitle;
            } else {
              const fallback = t('relatedTools.freeOnline', { name: toolName });
              if (fallback && toolName && toolName !== nameKey) {
                p.textContent = fallback;
              }
            }
          }
        }
      });
    });
}
