import { events, GameEvents } from '../core/EventBus.js';
import { ptBrUi } from './locales/pt-BR/ui.js';
import { ptBrCore } from './locales/pt-BR/core.js';
import { ptBrProgression } from './locales/pt-BR/progression.js';
import { ptBrGnose } from './locales/pt-BR/gnose.js';
import { ptBrFinale } from './locales/pt-BR/finale.js';
import { enUi } from './locales/en/ui.js';
import { enCore } from './locales/en/core.js';
import { enProgression } from './locales/en/progression.js';
import { enGnose } from './locales/en/gnose.js';
import { enFinale } from './locales/en/finale.js';

export type Locale = 'pt-BR' | 'en';

export const LOCALE_STORAGE_KEY = 'cult_locale_v1';

const ptBR = {
  ...ptBrUi,
  ...ptBrCore,
  ...ptBrProgression,
  ...ptBrGnose,
  ...ptBrFinale,
} as const;

const en = {
  ...enUi,
  ...enCore,
  ...enProgression,
  ...enGnose,
  ...enFinale,
} as const satisfies Record<keyof typeof ptBR, string>;

export type TranslationKey = keyof typeof ptBR;

const DICTIONARIES: Record<Locale, Record<TranslationKey, string>> = {
  'pt-BR': ptBR,
  en,
};

function readSavedLocale(): Locale | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    const saved = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (saved === 'pt-BR' || saved === 'en') return saved;
  } catch {
    // Ignore environments where storage is unavailable or blocked.
  }
  return null;
}

function detectBrowserLocale(): Locale {
  if (typeof window === 'undefined' || typeof document === 'undefined' || typeof navigator === 'undefined') {
    return 'pt-BR';
  }
  const candidates =
    Array.isArray(navigator.languages) && navigator.languages.length > 0
      ? navigator.languages
      : typeof navigator.language === 'string' && navigator.language
        ? [navigator.language]
        : [];
  const primary = candidates.find((lang) => typeof lang === 'string' && lang.trim().length > 0);
  if (!primary) return 'pt-BR';
  return primary.trim().toLowerCase().startsWith('pt') ? 'pt-BR' : 'en';
}

function resolveInitialLocale(): Locale {
  return readSavedLocale() ?? detectBrowserLocale();
}

let currentLocale: Locale = resolveInitialLocale();

function syncDocumentLang(locale: Locale): void {
  if (typeof document !== 'undefined' && document.documentElement) {
    if (document.documentElement.lang !== locale) {
      document.documentElement.lang = locale;
    }
  }
}

export function initLocale(): Locale {
  currentLocale = resolveInitialLocale();
  syncDocumentLang(currentLocale);
  return currentLocale;
}

export function getLocale(): Locale {
  return currentLocale;
}

export function isEnglish(): boolean {
  return currentLocale === 'en';
}

export function setLocale(locale: Locale): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  } catch {
    // Ignore storage errors so language switching still works in memory.
  }
  syncDocumentLang(locale);
  if (locale === currentLocale) return;
  currentLocale = locale;
  events.emit(GameEvents.LOCALE_CHANGED, locale);
}

export function hasTranslationKey(key: string): key is TranslationKey {
  return Object.prototype.hasOwnProperty.call(ptBR, key);
}

export function t(key: TranslationKey, params?: Record<string, string | number>): string {
  const dict = DICTIONARIES[currentLocale] ?? ptBR;
  const template = dict[key] ?? ptBR[key] ?? String(key);
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, name) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match
  );
}

export function pick<T>(ptBrValue: T, enValue: T): T {
  return currentLocale === 'en' ? enValue : ptBrValue;
}
