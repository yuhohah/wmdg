/// <reference types="vite/client" />
import { version } from '../../package.json';
import changelog from '../../CHANGELOG.md?raw';
import changelogEn from '../../CHANGELOG.en.md?raw';
import { getLocale, type Locale } from '../i18n/index.js';

export const GAME_VERSION = version;

export interface ReleaseCategory {
  title: string;
  changes: string[];
}

export interface ReleaseNotes {
  version: string;
  date: string;
  categories: ReleaseCategory[];
}

/** Read the release dates, category headings and player-facing changes. */
export function parseChangelog(markdown: string, fallbackCategoryTitle = 'Novidades'): ReleaseNotes[] {
  const releases: ReleaseNotes[] = [];
  let release: ReleaseNotes | undefined;
  let category: ReleaseCategory | undefined;
  for (const line of markdown.split(/\r?\n/)) {
    const heading = /^## (\d+\.\d+\.\d+) — (\d{4}-\d{2}-\d{2})\s*$/.exec(line);
    if (heading) {
      release = { version: heading[1], date: heading[2], categories: [] };
      releases.push(release);
      category = undefined;
    } else if (release && line.startsWith('### ')) {
      category = { title: line.slice(4).trim(), changes: [] };
      release.categories.push(category);
    } else if (release && line.startsWith('- ')) {
      if (!category) {
        category = { title: fallbackCategoryTitle, changes: [] };
        release.categories.push(category);
      }
      category.changes.push(line.slice(2).replace(/\*\*(.*?)\*\*/g, '$1'));
    }
  }
  return releases;
}

export const RELEASE_NOTES = parseChangelog(changelog, 'Novidades');

let enReleaseNotesCache: ReleaseNotes[] | null = null;

export function getReleaseNotes(locale: Locale = getLocale()): ReleaseNotes[] {
  if (locale === 'en') {
    return (enReleaseNotesCache ??= parseChangelog(changelogEn, "What's New"));
  }
  return RELEASE_NOTES;
}
