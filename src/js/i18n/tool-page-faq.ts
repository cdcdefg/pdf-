import { t } from './i18n';

function setSummaryQuestion(summary: HTMLElement, text: string): void {
  summary.childNodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      summary.removeChild(node);
    }
  });
  const icon = summary.querySelector('i, svg');
  const textNode = document.createTextNode(text);
  if (icon) {
    summary.insertBefore(textNode, icon);
  } else {
    summary.appendChild(textNode);
  }
}

function getCurrentToolName(): string {
  const h1 = document.querySelector('h1[data-i18n^="tools:"]');
  if (h1) {
    const key = h1.getAttribute('data-i18n');
    if (key) {
      const translated = t(key);
      if (translated && translated !== key) {
        return translated;
      }
    }
    const text = h1.textContent?.trim();
    if (text) return text;
  }
  return '';
}

/**
 * 翻译工具页底部 FAQ（硬编码英文 summary/正文）
 */
export function applyToolPageFaqTranslations(): void {
  const heading = document.querySelector('h2[data-i18n="faq.sectionTitle"]');
  if (!heading) return;

  const section = heading.closest('section');
  if (!section) return;

  section.classList.remove('simply-hide-en-seo');

  const toolName = getCurrentToolName();
  const configs = [
    {
      q: t('toolPageFaq.isFreeQuestion', { tool: toolName }),
      a: t('toolPageFaq.isFreeAnswer'),
    },
    {
      q: t('toolPageFaq.privacyQuestion'),
      a: t('toolPageFaq.privacyAnswer'),
    },
    {
      q: t('toolPageFaq.sizeLimitQuestion'),
      a: t('toolPageFaq.sizeLimitAnswer'),
    },
  ];

  section.querySelectorAll('details').forEach((details, index) => {
    const item = configs[index];
    if (!item) return;

    const summary = details.querySelector('summary');
    const p = details.querySelector('p');

    if (summary && item.q && item.q !== `toolPageFaq.${['isFreeQuestion', 'privacyQuestion', 'sizeLimitQuestion'][index]}`) {
      setSummaryQuestion(summary, item.q);
    }
    if (p && item.a && !item.a.startsWith('toolPageFaq.')) {
      p.textContent = item.a;
    }
  });
}

/**
 * 翻译工具页「使用方法」（通用三步或 tools:* 自定义步骤）
 */
export function applyHowItWorksStepTitles(): void {
  const section = document
    .querySelector('h2[data-i18n="howItWorks.title"]')
    ?.closest('section');
  if (!section) return;

  section.classList.remove('simply-hide-en-seo');

  section.querySelectorAll('[data-i18n^="tools:"]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (!key) return;
    const translated = t(key);
    if (translated && translated !== key) {
      el.textContent = translated;
    }
  });

  const usesGenericTemplate = section.querySelector(
    '[data-i18n="howItWorks.step1"]'
  );
  if (!usesGenericTemplate) return;

  const titles = [
    t('howItWorks.step1Title'),
    t('howItWorks.step2Title'),
    t('howItWorks.step3Title'),
  ];
  const descriptions = [
    t('howItWorks.step1'),
    t('howItWorks.step2'),
    t('howItWorks.step3'),
  ];

  section.querySelectorAll('.flex-1').forEach((flex, index) => {
    const h3 = flex.querySelector('h3');
    const p = flex.querySelector('p');
    const title = titles[index];
    const desc = descriptions[index];

    if (h3 && title && !title.startsWith('howItWorks.')) {
      h3.textContent = title;
    }
    if (p && desc && !desc.startsWith('howItWorks.')) {
      p.textContent = desc;
    }
  });
}
