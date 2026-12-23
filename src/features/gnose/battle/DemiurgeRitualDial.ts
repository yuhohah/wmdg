import type { BossRift } from '../../../types.js';
import { getLocale, t, type Locale } from '../../../i18n/index.js';
import {
  ritualPointer,
  ritualJudgement,
  ritualPassInfo,
  RITUAL_SAFE_HALF_WIDTH,
} from '../../../systems/demiurgeRitual.js';
import { formatFixed } from '../../../systems/numberFormat.js';

/** Render and click judgement share the last displayed needle position. */
export class DemiurgeRitualDial {
  readonly element = document.createElement('button');
  private remaining = -1;
  private observedAt = 0;
  private position = -1;
  private displayedElapsed = 0;
  private lastLocale: Locale = getLocale();
  private titleEl: HTMLElement;
  private moonCaptionEl: SVGTextElement;
  private sunCaptionEl: SVGTextElement;
  private centerLabelEl: SVGTextElement;
  private hintEl: HTMLElement;
  private needle: SVGGElement;
  private readout: HTMLElement;
  private passEl: HTMLElement;
  constructor(readonly id: string, resolve: (position: number) => void) {
    const b = this.element;
    b.type = 'button';
    b.className = 'boss-rift-target demiurge-ritual-dial';
    b.dataset.riftId = id;
    b.setAttribute('aria-label', t('gnose.ritual.aria'));
    const half = (RITUAL_SAFE_HALF_WIDTH * 72 * Math.PI) / 180;
    const sx = (120 * Math.sin(half)).toFixed(2);
    const sy = (160 - 120 * Math.cos(half)).toFixed(2);
    const txIn = (107 * Math.sin(half)).toFixed(2);
    const tyIn = (160 - 107 * Math.cos(half)).toFixed(2);
    const txOut = (133 * Math.sin(half)).toFixed(2);
    const tyOut = (160 - 133 * Math.cos(half)).toFixed(2);
    b.innerHTML = `
      <header class="ritual-dial-header">
        <strong class="ritual-title">${t('gnose.ritual.title')}</strong>
        <span class="ritual-pass">${t('gnose.ritual.pass', { pass: 1, total: 4 })}</span>
      </header>
      <svg viewBox="0 0 320 182" aria-hidden="true">
        <path class="ritual-track-moon" d="M45.87 122.92 A120 120 0 0 1 ${160 - Number(sx)} ${sy}"/>
        <path class="ritual-track-sun" d="M${160 + Number(sx)} ${sy} A120 120 0 0 1 274.13 122.92"/>
        <path class="ritual-safe-glow" d="M${160 - Number(sx)} ${sy} A120 120 0 0 1 ${160 + Number(sx)} ${sy}"/>
        <path class="ritual-safe" d="M${160 - Number(sx)} ${sy} A120 120 0 0 1 ${160 + Number(sx)} ${sy}"/>
        <line class="ritual-tick" x1="${160 - Number(txIn)}" y1="${tyIn}" x2="${160 - Number(txOut)}" y2="${tyOut}"/>
        <line class="ritual-tick" x1="${160 + Number(txIn)}" y1="${tyIn}" x2="${160 + Number(txOut)}" y2="${tyOut}"/>
        <text x="26" y="148" class="ritual-moon">☾</text>
        <text x="294" y="148" class="ritual-sun">☀</text>
        <text x="54" y="172" class="ritual-side-caption ritual-moon-caption">${t('gnose.ritual.moonCaption')}</text>
        <text x="266" y="172" class="ritual-side-caption ritual-sun-caption">${t('gnose.ritual.sunCaption')}</text>
        <text x="160" y="21" class="ritual-center-label">${t('gnose.ritual.centerLabel')}</text>
        <g class="ritual-needle">
          <path d="M160 160 L160 39"/>
          <path d="M153 52 L160 36 L167 52"/>
        </g>
        <circle cx="160" cy="160" r="7" class="ritual-pivot"/>
      </svg>
      <strong class="ritual-readout" role="status" aria-live="polite"></strong>
      <small class="ritual-hint">${t('gnose.ritual.hintHtml')}</small>`;
    this.titleEl = b.querySelector<HTMLElement>('.ritual-title')!;
    this.moonCaptionEl = b.querySelector<SVGTextElement>('.ritual-moon-caption')!;
    this.sunCaptionEl = b.querySelector<SVGTextElement>('.ritual-sun-caption')!;
    this.centerLabelEl = b.querySelector<SVGTextElement>('.ritual-center-label')!;
    this.hintEl = b.querySelector<HTMLElement>('.ritual-hint')!;
    this.needle = b.querySelector<SVGGElement>('.ritual-needle')!;
    this.readout = b.querySelector<HTMLElement>('.ritual-readout')!;
    this.passEl = b.querySelector<HTMLElement>('.ritual-pass')!;
    b.addEventListener('pointerdown', (event) => event.stopPropagation());
    b.addEventListener('click', (event) => {
      event.stopPropagation();
      if (!event.isTrusted) return;
      b.disabled = true;
      resolve(this.position);
    });
  }

  refreshLocale(): void {
    this.lastLocale = getLocale();
    this.element.setAttribute('aria-label', t('gnose.ritual.aria'));
    this.titleEl.textContent = t('gnose.ritual.title');
    this.moonCaptionEl.textContent = t('gnose.ritual.moonCaption');
    this.sunCaptionEl.textContent = t('gnose.ritual.sunCaption');
    this.centerLabelEl.textContent = t('gnose.ritual.centerLabel');
    this.hintEl.innerHTML = t('gnose.ritual.hintHtml');
  }

  update(rift: BossRift, speed: number): void {
    if (getLocale() !== this.lastLocale) {
      this.refreshLocale();
    }
    const now = performance.now();
    if (rift.remainingSec !== this.remaining) {
      this.remaining = rift.remainingSec;
      this.observedAt = now;
    }
    const extrapolation = Math.min(0.1, (now - this.observedAt) / 1000) * Math.max(0, speed);
    this.displayedElapsed = Math.max(
      this.displayedElapsed,
      Math.min(rift.maxSec, rift.maxSec - rift.remainingSec + extrapolation)
    );
    this.position = ritualPointer(this.displayedElapsed);
    this.needle.setAttribute('transform', `rotate(${(this.position * 72).toFixed(2)} 160 160)`);
    const result = ritualJudgement(this.position);
    const passInfo = ritualPassInfo(this.displayedElapsed);
    this.passEl.textContent =
      passInfo.pass >= passInfo.total
        ? t('gnose.ritual.lastChance', { pass: passInfo.pass, total: passInfo.total })
        : t('gnose.ritual.pass', { pass: passInfo.pass, total: passInfo.total });
    this.readout.textContent =
      result.side === 'center'
        ? t('gnose.ritual.readoutGreen')
        : t(result.side === 'moon' ? 'gnose.ritual.readoutMoon' : 'gnose.ritual.readoutSun', {
            pct: formatFixed(result.percent, 1),
          });
    this.element.classList.toggle('in-safe-zone', result.side === 'center');
    this.element.classList.toggle('is-moon-side', result.side === 'moon');
    this.element.classList.toggle('is-sun-side', result.side === 'sun');
  }
}
