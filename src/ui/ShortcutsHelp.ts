import { initialFervorUpgrades } from '../config/fervor.js';
import { initialRelicUpgrades } from '../config/relics.js';
import { hasTranslationKey, t } from '../i18n/index.js';
import { CARD_NAV_SHORTCUTS, FERVOR_SHORTCUTS, RELIC_SHORTCUTS } from './GameplayShortcuts.js';

/** Hover opens temporarily; clicking pins the list until dismissed. */
export class ShortcutsHelp {
  private pinned = false;
  private hovering = false;
  private suppressed = false;
  private root = document.getElementById('shortcuts-help');
  private button = document.getElementById('shortcuts-help-button');
  private panel = document.getElementById('shortcuts-help-panel');

  constructor() {
    if (!this.root || !this.button || !this.panel) return;
    this.render();
    this.root.addEventListener('mouseenter', () => { this.hovering = true; this.suppressed = false; this.update(); });
    this.root.addEventListener('mouseleave', () => { this.hovering = false; this.suppressed = false; this.update(); });
    this.button.addEventListener('click', () => {
      this.pinned = !this.pinned;
      this.suppressed = !this.pinned;
      this.update();
    });
    document.addEventListener('click', event => {
      if (event.target instanceof Node && !this.root?.contains(event.target)) this.close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') this.close();
    });
  }

  public render(): void {
    if (!this.panel) return;
    const row = (key: string, label: string) => `<div><dt><kbd>${key}</kbd></dt><dd>${label}</dd></div>`;
    const group = (title: string, rows: string) => `<section class="shortcuts-help-group"><h3>${title}</h3><dl>${rows}</dl></section>`;
    const sequence = (keys: readonly string[], names: string[], label: string, description: string, actionRows = '') =>
      `<section class="shortcuts-help-group"><h3>${label}</h3>
        <div class="shortcuts-help-sequence">${keys.map(key => `<kbd>${key.toUpperCase()}</kbd>`).join(' ')}<span>${description}</span></div>
        <details><summary>${t('shortcuts.viewEach')}</summary><dl>${names.map((name, i) => row(keys[i].toUpperCase(), name)).join('')}</dl></details>
        ${actionRows ? `<dl>${actionRows}</dl>` : ''}
      </section>`;
    const fervorNames = initialFervorUpgrades.map((upgrade) => {
      const key = `shortcuts.fervor.${upgrade.id}`;
      return hasTranslationKey(key) ? t(key) : upgrade.name;
    });
    const relicNames = initialRelicUpgrades.map((upgrade) => {
      const key = `shortcuts.relics.${upgrade.id}`;
      return hasTranslationKey(key) ? t(key) : upgrade.name;
    });
    this.panel.innerHTML = `<h2>${t('shortcuts.heading')}</h2>
      ${sequence(CARD_NAV_SHORTCUTS.map(({ key }) => key), CARD_NAV_SHORTCUTS.map(({ labelKey }) => t(labelKey)), t('shortcuts.nav.title'), t('shortcuts.nav.desc'))}
      ${group(t('shortcuts.board.title'), row(t('shortcuts.board.dragTitleKey'), t('shortcuts.board.dragTitleDesc')) + row(t('shortcuts.board.dragBgKey'), t('shortcuts.board.dragBgDesc')) + row(t('shortcuts.board.wheelKey'), t('shortcuts.board.wheelDesc')))}
      ${group(t('shortcuts.sphere.title'), row(t('shortcuts.sphere.spaceKey'), t('shortcuts.sphere.spaceDesc')))}
      ${group(t('shortcuts.followers.title'), row('Z', t('shortcuts.followers.zDesc')) + row('X', t('shortcuts.followers.xDesc')) + row('M', t('shortcuts.followers.mDesc')))}
      ${group(t('shortcuts.unlocks.title'), row('.', t('shortcuts.unlocks.dotDesc')))}
      ${group(t('shortcuts.incarnation.title'), row('I', t('shortcuts.incarnation.iDesc')) + row('U', t('shortcuts.incarnation.uDesc')))}
      ${sequence(FERVOR_SHORTCUTS, fervorNames, t('shortcuts.fervor.title'), t('shortcuts.fervor.desc'))}
      ${sequence(RELIC_SHORTCUTS, relicNames, t('shortcuts.relics.title'), t('shortcuts.relics.desc'), row(t('shortcuts.relics.capsKey'), t('shortcuts.relics.capsDesc')))}`;
  }

  public refreshLocale(): void {
    this.render();
  }

  private update(): void {
    const open = this.pinned || (this.hovering && !this.suppressed);
    if (this.panel) this.panel.hidden = !open;
    this.button?.setAttribute('aria-expanded', String(open));
    this.root?.classList.toggle('is-open', open);
  }

  private close(): void {
    this.pinned = false;
    this.suppressed = true;
    this.update();
  }
}
