/**
 * Resolve site-relative asset paths using Vite BASE_URL and the current origin.
 * Works on any deployed host (no hardcoded domain).
 */

export function getSiteBasePath(): string {
  const base = (import.meta.env.BASE_URL || '/').trim();
  if (!base || base === '/') return '';
  return base.replace(/\/+$/, '');
}

/** Path from site root, e.g. siteAssetPath('wasm/pymupdf/') -> '/wasm/pymupdf/' or '/app/wasm/pymupdf/' */
export function siteAssetPath(relativePath: string): string {
  const cleaned = relativePath.replace(/^\/+/, '').replace(/\/+$/, '');
  const base = getSiteBasePath();
  const segments = [base, cleaned].filter(Boolean);
  return `/${segments.join('/')}/`.replace(/\/{2,}/g, '/');
}

export function isAbsoluteHttpUrl(url: string): boolean {
  return /^https?:\/\//i.test(url.trim());
}

export function isSiteRelativePath(url: string): boolean {
  const trimmed = url.trim();
  return trimmed.startsWith('/') && !trimmed.startsWith('//');
}

/**
 * Turn env/default paths into absolute URLs in the browser, or normalized paths at build time.
 */
export function resolveSiteAssetUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;

  if (isAbsoluteHttpUrl(trimmed)) {
    return trimmed;
  }

  const pathOnly = isSiteRelativePath(trimmed)
    ? trimmed
    : siteAssetPath(trimmed);

  const normalizedPath = pathOnly.endsWith('/') || pathOnly.includes('.')
    ? pathOnly
    : `${pathOnly}/`;

  if (typeof globalThis !== 'undefined' && 'location' in globalThis) {
    const origin = (globalThis as unknown as Window).location.origin;
    return new URL(normalizedPath, origin).href;
  }

  return normalizedPath;
}

export function resolveSiteAssetFileUrl(url: string | undefined): string | undefined {
  if (!url) return undefined;
  const trimmed = url.trim();
  if (!trimmed) return undefined;
  if (isAbsoluteHttpUrl(trimmed)) return trimmed;

  const pathOnly = isSiteRelativePath(trimmed)
    ? trimmed
    : siteAssetPath(trimmed);

  if (typeof globalThis !== 'undefined' && 'location' in globalThis) {
    return new URL(pathOnly, (globalThis as unknown as Window).location.origin)
      .href;
  }
  return pathOnly;
}
