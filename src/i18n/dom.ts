import { hasTranslationKey, t } from './index.js';

function resolveKey(key: string | null): string | null {
  if (!key) return null;
  if (!hasTranslationKey(key)) {
    if (import.meta.env?.DEV) {
      console.warn(`[i18n] Unknown translation key: "${key}"`);
    }
    return null;
  }
  return t(key);
}

function applyElementTranslations(el: Element): void {
  const textKey = el.getAttribute('data-i18n');
  if (textKey) {
    const value = resolveKey(textKey);
    if (value !== null && el.textContent !== value) {
      el.textContent = value;
    }
  }

  const htmlKey = el.getAttribute('data-i18n-html');
  if (htmlKey) {
    const value = resolveKey(htmlKey);
    if (value !== null && el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }

  const ariaKey = el.getAttribute('data-i18n-aria');
  if (ariaKey) {
    const value = resolveKey(ariaKey);
    if (value !== null && el.getAttribute('aria-label') !== value) {
      el.setAttribute('aria-label', value);
    }
  }

  const titleKey = el.getAttribute('data-i18n-title');
  if (titleKey) {
    const value = resolveKey(titleKey);
    if (value !== null && el.getAttribute('title') !== value) {
      el.setAttribute('title', value);
    }
  }

  const placeholderKey = el.getAttribute('data-i18n-placeholder');
  if (placeholderKey) {
    const value = resolveKey(placeholderKey);
    if (value !== null && el.getAttribute('placeholder') !== value) {
      el.setAttribute('placeholder', value);
    }
  }
}

const I18N_SELECTOR =
  '[data-i18n], [data-i18n-html], [data-i18n-aria], [data-i18n-title], [data-i18n-placeholder]';

export function applyDomTranslations(root: ParentNode = document): void {
  if (typeof Element !== 'undefined' && root instanceof Element) {
    applyElementTranslations(root);
  }
  const elements = root.querySelectorAll(I18N_SELECTOR);
  for (let i = 0; i < elements.length; i++) {
    applyElementTranslations(elements[i]);
  }
}
