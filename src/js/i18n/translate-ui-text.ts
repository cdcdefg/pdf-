import { UI_TEXT_MAP, UI_TEMPLATE_RULES } from './ui-text-map.generated.js';

declare const __SIMPLE_MODE__: boolean;

const isZhSite =
  import.meta.env.VITE_DEFAULT_LANGUAGE === 'zh' &&
  (__SIMPLE_MODE__ || import.meta.env.VITE_ZH_ONLY === 'true');

const PROGRESS_VERBS: Array<[RegExp, string]> = [
  [/^Loading\b/i, '正在加载'],
  [/^Processing\b/i, '正在处理'],
  [/^Converting\b/i, '正在转换'],
  [/^Generating\b/i, '正在生成'],
  [/^Extracting\b/i, '正在提取'],
  [/^Applying\b/i, '正在应用'],
  [/^Initializing\b/i, '正在初始化'],
  [/^Reading\b/i, '正在读取'],
  [/^Decrypting\b/i, '正在解密'],
  [/^Encrypting\b/i, '正在加密'],
  [/^Flattening\b/i, '正在扁平化'],
  [/^Sanitizing\b/i, '正在清理'],
  [/^Removing\b/i, '正在移除'],
  [/^Standardizing\b/i, '正在标准化'],
  [/^Preparing\b/i, '正在准备'],
  [/^Analyzing\b/i, '正在分析'],
  [/^Rendering\b/i, '正在渲染'],
  [/^Merging\b/i, '正在合并'],
  [/^Splitting\b/i, '正在拆分'],
  [/^Repairing\b/i, '正在修复'],
  [/^Deskewing\b/i, '正在校正'],
  [/^Compressing\b/i, '正在压缩'],
];

/** Heuristic for English UI strings that still need a Chinese fallback */
function heuristicTranslate(text: string): string | null {
  const t = text.trim();
  for (const [re, zh] of PROGRESS_VERBS) {
    if (re.test(t)) return t.replace(re, zh).replace(/\.\.\./g, '…');
  }
  if (t.includes(' • Loading pages...')) {
    return t.replace(' • Loading pages...', ' • 正在加载页面…');
  }
  if (t.includes(' • Loading...')) {
    return t.replace(' • Loading...', ' • 加载中…');
  }
  if (/^Failed\b/i.test(t)) return '操作失败：' + t.replace(/^Failed to /i, '').replace(/^Failed /i, '');
  if (/^Could not\b/i.test(t)) return t.replace(/^Could not/i, '无法');
  if (/^Please\b/i.test(t)) return t.replace(/^Please /i, '请');
  if (/^Unable to\b/i.test(t)) return t.replace(/^Unable to /i, '无法');
  if (/^Some files were skipped\b/i.test(t)) return t.replace(/^Some files were skipped\.?\s*/i, '部分文件已跳过：');
  if (/successfully!$/i.test(t)) return t.replace(/successfully!$/i, '成功！');
  if (/successfully\.$/i.test(t)) return t.replace(/successfully\.$/i, '成功。');
  return null;
}

function translateTemplate(text: string): string | null {
  const inner = text.trim();
  for (const rule of UI_TEMPLATE_RULES) {
    const m = inner.match(rule.re);
    if (m) return rule.fmt(...m.slice(1));
  }
  return null;
}

/**
 * Localize alert titles, loader text, and alert messages for zh-only deployments.
 */
export function localizeUiText(text: string): string {
  if (!isZhSite || !text || typeof text !== 'string') return text;

  const trimmed = text.trim();
  if (!trimmed) return text;
  if (/[\u4e00-\u9fff]/.test(trimmed)) return text;

  if (UI_TEXT_MAP[trimmed]) return UI_TEXT_MAP[trimmed];

  const templated = translateTemplate(trimmed);
  if (templated) return templated;

  const heuristic = heuristicTranslate(trimmed);
  if (heuristic && heuristic !== trimmed) return heuristic;

  return text;
}

const WATCHED_UI_IDS = [
  'loader-text',
  'alert-title',
  'alert-message',
  'modal-title',
  'modal-message',
  'loading-text',
  'warning-title',
  'warning-message',
  'errorModalTitle',
  'errorModalMessage',
] as const;

let runtimeUiPatched = false;

function localizeElementText(el: HTMLElement) {
  const raw = el.textContent ?? '';
  const trimmed = raw.trim();
  if (!trimmed || /[\u4e00-\u9fff]/.test(trimmed)) return;
  const zh = localizeUiText(trimmed);
  if (zh !== trimmed) el.textContent = zh;
}

/**
 * Catch loader/alert text set directly via textContent (bypassing showLoader/showAlert).
 */
export function initRuntimeUiLocalization() {
  if (!isZhSite || runtimeUiPatched) return;
  runtimeUiPatched = true;

  const patchElement = (el: HTMLElement) => {
    if ((el as HTMLElement & { __uiZhPatched?: boolean }).__uiZhPatched) return;
    (el as HTMLElement & { __uiZhPatched?: boolean }).__uiZhPatched = true;
    localizeElementText(el);
    const observer = new MutationObserver(() => localizeElementText(el));
    observer.observe(el, {
      characterData: true,
      childList: true,
      subtree: true,
    });
  };

  const scan = () => {
    for (const id of WATCHED_UI_IDS) {
      const el = document.getElementById(id);
      if (el) patchElement(el);
    }
  };

  scan();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan, { once: true });
  }
  const bodyObserver = new MutationObserver(scan);
  bodyObserver.observe(document.body, { childList: true, subtree: true });
}
