import Tesseract from 'tesseract.js';
import {
  assertTesseractLanguagesAvailable,
  TESSERACT_AVAILABLE_LANGUAGES_ENV_KEY,
} from './tesseract-language-availability.js';
import {
  resolveSiteAssetFileUrl,
  resolveSiteAssetUrl,
  siteAssetPath,
} from './site-asset-url.js';

const TESSERACT_ENV_KEYS = [
  'VITE_TESSERACT_WORKER_URL',
  'VITE_TESSERACT_CORE_URL',
  'VITE_TESSERACT_LANG_URL',
] as const;

const TESSERACT_RUNTIME_ENV_KEYS = [
  ...TESSERACT_ENV_KEYS,
  TESSERACT_AVAILABLE_LANGUAGES_ENV_KEY,
] as const;

type TesseractRuntimeEnvKey = (typeof TESSERACT_RUNTIME_ENV_KEYS)[number];

export type TesseractAssetEnv = Partial<
  Pick<ImportMetaEnv, TesseractRuntimeEnvKey>
>;

export interface TesseractAssetConfig {
  workerPath?: string;
  corePath?: string;
  langPath?: string;
}

export type TesseractLoggerMessage = Tesseract.LoggerMessage;
export type TesseractWorkerOptions = Partial<Tesseract.WorkerOptions>;
export type TesseractWorker = Tesseract.Worker;

function getDefaultTesseractAssetEnv(): TesseractAssetEnv {
  return import.meta.env;
}

function normalizeDirectoryUrl(url?: string): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/\/+$/, '');
}

function normalizeFileUrl(url?: string): string | undefined {
  const trimmed = url?.trim();
  if (!trimmed) return undefined;
  return trimmed.replace(/\/+$/, '');
}

function getSiteTesseractDefaults(): TesseractAssetConfig {
  return {
    workerPath: siteAssetPath('wasm/tesseract/worker.min.js').replace(/\/$/, ''),
    corePath: siteAssetPath('wasm/tesseract-core/'),
    langPath: siteAssetPath('wasm/tessdata/'),
  };
}

function hasExplicitTesseractEnv(
  env: TesseractAssetEnv = getDefaultTesseractAssetEnv()
): boolean {
  return TESSERACT_ENV_KEYS.some((key) => Boolean(env[key]?.trim()));
}

export function resolveTesseractAssetConfig(
  env: TesseractAssetEnv = getDefaultTesseractAssetEnv()
): TesseractAssetConfig {
  if (!hasExplicitTesseractEnv(env)) {
    return getSiteTesseractDefaults();
  }
  return {
    workerPath: normalizeFileUrl(env.VITE_TESSERACT_WORKER_URL),
    corePath: normalizeDirectoryUrl(env.VITE_TESSERACT_CORE_URL),
    langPath: normalizeDirectoryUrl(env.VITE_TESSERACT_LANG_URL),
  };
}

export function hasConfiguredTesseractOverrides(
  env: TesseractAssetEnv = getDefaultTesseractAssetEnv()
): boolean {
  return hasExplicitTesseractEnv(env);
}

export function hasCompleteTesseractOverrides(
  config: TesseractAssetConfig = resolveTesseractAssetConfig()
): boolean {
  return Boolean(config.workerPath && config.corePath && config.langPath);
}

export function getIncompleteTesseractOverrideKeys(
  env: TesseractAssetEnv = getDefaultTesseractAssetEnv()
): Array<(typeof TESSERACT_ENV_KEYS)[number]> {
  if (!hasExplicitTesseractEnv(env)) {
    return [];
  }

  return TESSERACT_ENV_KEYS.filter((key) => !env[key]?.trim());
}

export function buildTesseractWorkerOptions(
  logger?: TesseractWorkerOptions['logger'],
  env: TesseractAssetEnv = getDefaultTesseractAssetEnv()
): TesseractWorkerOptions {
  const config = resolveTesseractAssetConfig(env);

  if (hasExplicitTesseractEnv(env)) {
    const missing = getIncompleteTesseractOverrideKeys(env);
    if (missing.length > 0) {
      throw new Error(
        `Self-hosted OCR assets are partially configured. Set ${missing.join(', ')} together with the other Tesseract asset URLs.`
      );
    }
  }

  if (!hasCompleteTesseractOverrides(config)) {
    return logger ? { logger } : {};
  }

  return {
    ...(logger ? { logger } : {}),
    workerPath: resolveSiteAssetFileUrl(config.workerPath),
    corePath: resolveSiteAssetUrl(config.corePath),
    langPath: resolveSiteAssetUrl(config.langPath),
    gzip: false,
  };
}

export async function createConfiguredTesseractWorker(
  language: string,
  oem: Tesseract.OEM,
  logger?: TesseractWorkerOptions['logger'],
  env: TesseractAssetEnv = getDefaultTesseractAssetEnv()
): Promise<TesseractWorker> {
  assertTesseractLanguagesAvailable(language, env);

  return Tesseract.createWorker(
    language,
    oem,
    buildTesseractWorkerOptions(logger, env)
  );
}
