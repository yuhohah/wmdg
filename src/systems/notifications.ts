import { achievementIcon } from '../features/achievements/achievementIcons.js';
import {
  getAchievementBuffText,
  getAchievementDesc,
  getAchievementName,
} from '../config/achievements.js';
import type { Achievement } from '../types.js';
import { DISPLAY_CONFIG } from '../config/display.js';
import { t } from '../i18n/index.js';
import { icon as renderIcon, iconOrText } from '../ui/icons.js';

/** Long enough to read the text: about 45 ms per character, between 4 and 8 seconds. */
export function notificationDurationMs(text: string): number {
  return Math.max(4000, Math.min(8000, 2000 + text.length * 45));
}

export class NotificationManager {
  private container!: HTMLElement;
  private shownNotificationKeys: Set<string> = new Set<string>();

  constructor(containerId: string = 'achievements-popup-container') {
    if (typeof document !== 'undefined') {
      this.container = document.getElementById(containerId) as HTMLElement;
    }
  }

  public resetHistory(): void {
    this.shownNotificationKeys.clear();
  }

  public getNotificationKey(title: string, desc: string, badge: string): string {
    const cleanTitle = title.trim().toLowerCase();
    const cleanBadge = badge.trim().toLowerCase();
    const cleanDesc = desc.trim().toLowerCase();
    // Normalize dynamic numbers so repeated notifications with changing amounts (e.g. transmute) count as the same notification
    const normalizedDesc = cleanDesc.replace(/[0-9.,kmbqt+]+/gi, "#");
    return `${cleanBadge}::${cleanTitle}::${normalizedDesc}`;
  }

  private getCustomFallbackIcon(title: string, badge: string): string {
    const combined = `${title} ${badge}`.toUpperCase();
    if (combined.includes('MILAGRE') || combined.includes('CLIQUE') || combined.includes('MIRACLE') || combined.includes('CLICK')) return 'bolt';
    if (combined.includes('CONQUISTA') || combined.includes('ACHIEVEMENT')) return 'laurel';
    if (combined.includes('INCARNA') || combined.includes('ASCENSÃO') || combined.includes('EVOLUÇÃO') || combined.includes('ASCENSION') || combined.includes('EVOLUTION')) return 'crown';
    if (combined.includes('FERVOR') || combined.includes('CHAMA') || combined.includes('FLAME')) return 'fervor';
    if (combined.includes('RELÍQUIA') || combined.includes('TRANSMUTAÇÃO') || combined.includes('RELIC') || combined.includes('TRANSMUTATION')) return 'gem';
    if (combined.includes('SALV') || combined.includes('REGISTRO') || combined.includes('SAVE') || combined.includes('RECORD')) return 'codex';
    if (combined.includes('EXPORT') || combined.includes('IMPORT')) return 'scroll';
    if (combined.includes('ALERTA') || combined.includes('ERRO') || combined.includes('ALERT') || combined.includes('ERROR')) return 'warning';
    if (combined.includes('DESBLOQUEIO') || combined.includes('MECÂNICA') || combined.includes('UNLOCK') || combined.includes('MECHANIC')) return 'unlock';
    return 'bell';
  }

  private getToastVariant(title: string, badge: string): string {
    const combined = `${title} ${badge}`.toUpperCase();
    if (combined.includes('ALERTA') || combined.includes('ERRO') || combined.includes('ALERT') || combined.includes('ERROR')) return 'ach-popup-toast-alert';
    if (combined.includes('FERVOR') || combined.includes('CHAMA') || combined.includes('FLAME')) return 'ach-popup-toast-crimson';
    if (combined.includes('RELÍQUIA') || combined.includes('TRANSMUTAÇÃO') || combined.includes('RELIC') || combined.includes('TRANSMUTATION')) return 'ach-popup-toast-silver';
    if (combined.includes('SALV') || combined.includes('REGISTRO') || combined.includes('EXPORT') || combined.includes('IMPORT') || combined.includes('SAVE') || combined.includes('RECORD')) return 'ach-popup-toast-emerald';
    if (combined.includes('DESBLOQUEIO') || combined.includes('MECÂNICA') || combined.includes('UNLOCK') || combined.includes('MECHANIC')) return 'ach-popup-toast-purple';
    return 'ach-popup-toast-gold';
  }

  public showAchievementPopup(ach: Achievement): void {
    const key = `ach::${ach.id.trim().toLowerCase()}`;
    if (this.shownNotificationKeys.has(key)) return;
    this.shownNotificationKeys.add(key);

    const name = getAchievementName(ach);
    const desc = getAchievementDesc(ach);
    const buffText = getAchievementBuffText(ach);

    const popup = document.createElement('div');
    popup.className = 'ach-popup-toast ach-popup-toast-achievement ach-popup-square';

    const iconHtml = `<div class="ach-popup-icon-box">${achievementIcon(ach.id)}</div>`;

    const buffHtml = buffText
      ? `<div class="ach-popup-buff">
          <span class="ach-popup-buff-icon">${renderIcon('star')}</span>
          <span class="ach-popup-buff-text">${t('notifications.achievementBonus', { bonus: buffText })}</span>
        </div>`
      : '';

    const closeLabel = t('common.close');
    popup.innerHTML = `
      <div class="ach-popup-timer-bar"></div>
      ${iconHtml}
      <div class="ach-popup-content">
        <div class="ach-popup-header-row">
          <span class="ach-popup-badge">${t('notifications.achievementUnlocked')}</span>
          <button type="button" class="ach-popup-close" aria-label="${closeLabel}">&times;</button>
        </div>
        <div class="ach-popup-title">${name}</div>
        <div class="ach-popup-desc">${desc}</div>
        ${buffHtml}
      </div>
    `;

    this.bindPopupLifecycle(popup, notificationDurationMs(`${name}${desc}${buffText}`), key);
    this.container.appendChild(popup);
  }

  public showCustomPopup(
    title: string,
    desc: string,
    icon: string = '',
    badge: string = t('notifications.defaultBadge')
  ): void {
    const key = this.getNotificationKey(title, desc, badge);
    if (this.shownNotificationKeys.has(key)) return;
    this.shownNotificationKeys.add(key);

    const popup = document.createElement('div');
    const variantClass = this.getToastVariant(title, badge);
    popup.className = `ach-popup-toast ${variantClass} ach-popup-square${badge ? '' : ' ach-popup-no-badge'}`;

    const finalIcon = DISPLAY_CONFIG.showEmojisAndSymbols
      ? (icon && icon.trim().length > 0 ? icon : this.getCustomFallbackIcon(title, badge))
      : '';

    const iconHtml = finalIcon
      ? `<div class="ach-popup-icon-box"><span class="ach-popup-icon">${iconOrText(finalIcon)}</span></div>`
      : '';

    const closeLabel = t('common.close');
    popup.innerHTML = `
      <div class="ach-popup-timer-bar"></div>
      ${iconHtml}
      <div class="ach-popup-content">
        ${badge ? `<div class="ach-popup-header-row">
          <span class="ach-popup-badge">${badge}</span>
          <button type="button" class="ach-popup-close" aria-label="${closeLabel}">&times;</button>
        </div>` : `<button type="button" class="ach-popup-close" aria-label="${closeLabel}">&times;</button>`}
        <div class="ach-popup-title">${title}</div>
        <div class="ach-popup-desc">${desc}</div>
      </div>
    `;

    this.bindPopupLifecycle(popup, notificationDurationMs(`${title}${desc}`), key);
    this.container.appendChild(popup);
  }

  private bindPopupLifecycle(popup: HTMLElement, durationMs: number, key?: string): void {
    let closed = false;
    const closePopup = () => {
      if (closed) return;
      closed = true;
      popup.classList.add('closing');
      setTimeout(() => {
        if (popup.parentElement) popup.remove();
        if (key && !key.startsWith('ach::')) {
          this.shownNotificationKeys.delete(key);
        }
      }, 400);
    };

    popup.addEventListener('click', closePopup);

    const closeBtn = popup.querySelector('.ach-popup-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        closePopup();
      });
    }

    const timerBar = popup.querySelector<HTMLElement>('.ach-popup-timer-bar');
    if (timerBar) timerBar.style.animationDuration = `${durationMs}ms`;

    // Hovering pauses the timer here and the bar in CSS, so both stay in step.
    let remainingMs = durationMs;
    let startedAt = 0;
    let timer: ReturnType<typeof setTimeout>;
    const startTimer = () => {
      startedAt = Date.now();
      timer = setTimeout(closePopup, remainingMs);
    };
    popup.addEventListener('mouseenter', () => {
      clearTimeout(timer);
      remainingMs -= Date.now() - startedAt;
    });
    popup.addEventListener('mouseleave', startTimer);
    startTimer();
  }
}
