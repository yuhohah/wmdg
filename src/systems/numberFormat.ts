import { getLocale } from '../i18n/index.js';

const UNITS = ['', 'K', 'M', 'B', 'T'];

/** Locale-aware notation shared by resource balances, costs and multipliers: 1,5K / 1.5K … 250T, then 1e15. */
export function formatNumber(value: number, significantDigits = 3): string {
  if (!Number.isFinite(value) || value === 0) return '0';
  const sign = value < 0 ? '-' : '';
  const abs = Math.abs(value);
  let scaled = abs;
  let unit = 0;
  while (scaled >= 1000 && unit < UNITS.length - 1) {
    scaled /= 1000;
    unit++;
  }
  let rounded = Number(scaled.toPrecision(significantDigits));
  // Rounding can reach the next unit: 999.999 must read 1M, never 1000K.
  if (rounded >= 1000 && unit < UNITS.length - 1) {
    unit++;
    rounded = Number((scaled / 1000).toPrecision(significantDigits));
  }
  if (rounded < 1000 && (unit > 0 || rounded >= 1e-3)) {
    return `${sign}${decimal(rounded)}${UNITS[unit]}`;
  }
  const [mantissa, exponent] = abs.toExponential(significantDigits - 1).split('e');
  // Number removes insignificant zeros and the exponent's optional plus sign.
  return `${sign}${decimal(Number(mantissa))}e${Number(exponent)}`;
}

/** toFixed with locale-aware decimal separator, for times and percentages. */
export function formatFixed(value: number, digits: number): string {
  const fixed = value.toFixed(digits);
  return getLocale() === 'pt-BR' ? fixed.replace('.', ',') : fixed;
}

function decimal(value: number): string {
  const str = String(value);
  return getLocale() === 'pt-BR' ? str.replace('.', ',') : str;
}
