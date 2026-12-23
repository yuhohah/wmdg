import { getLocale } from './index.js';

export function formatInteger(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return Math.round(value).toLocaleString(getLocale());
}

export function formatIsoDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const [, year, month, day] = match;
  if (getLocale() === 'pt-BR') {
    return `${day}/${month}/${year}`;
  }
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
