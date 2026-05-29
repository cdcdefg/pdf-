import { createLanguageSwitcher } from '../i18n/language-switcher.js';

const isZhOnlySite =
  import.meta.env.VITE_DEFAULT_LANGUAGE === 'zh' &&
  (__SIMPLE_MODE__ || import.meta.env.VITE_ZH_ONLY === 'true');

// Handle simple mode adjustments for tool pages
if (__SIMPLE_MODE__) {
  if (!isZhOnlySite) {
    const sectionsToHide = [
      'How It Works',
      'Related PDF Tools',
      'Related Tools',
      'Frequently Asked Questions',
    ];

    document.querySelectorAll('section').forEach((section) => {
      const h2 = section.querySelector('h2');
      if (h2) {
        const heading = h2.textContent?.trim() || '';
        if (sectionsToHide.some((text) => heading.includes(text))) {
          (section as HTMLElement).style.display = 'none';
        }
      }
    });
  }

  const langContainer = document.getElementById('simple-mode-lang-switcher');
  if (langContainer && !isZhOnlySite) {
    const switcher = createLanguageSwitcher();
    const dropdown = switcher.querySelector('div[role="menu"]');
    if (dropdown) {
      dropdown.classList.remove('mt-2');
      dropdown.classList.add('bottom-full', 'mb-2');
    }
    langContainer.appendChild(switcher);
  } else if (langContainer) {
    langContainer.style.display = 'none';
  }
}
