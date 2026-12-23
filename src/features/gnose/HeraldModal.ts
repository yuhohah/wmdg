import { GameStateManager } from '../../core/GameState.js';
import { events, GameEvents } from '../../core/EventBus.js';
import { AudioManager } from '../../systems/audio.js';
import { NotificationManager } from '../../systems/notifications.js';
import {
  HERALD_BALANCE,
  HERALD_CURRENCIES,
  HERALD_DEFINITIONS,
  calculateHadesHeraldMultiplier,
  calculateOdinHeraldMultiplier,
  rollChaosHeraldBuffs,
} from '../../config/heralds.js';
import { formatNumber } from '../../systems/calculations.js';
import { formatFixed } from '../../systems/numberFormat.js';
import { t } from '../../i18n/index.js';
import { cultDialog } from '../../ui/CultDialog.js';
import { icon, isIconName, type IconName } from '../../ui/icons.js';
import type {
  ActiveHeraldState,
  ChaosHeraldRoll,
  HeraldCurrency,
  HeraldId,
} from '../../types.js';

export interface HeraldModalOptions {
  gameState: GameStateManager;
  audio: AudioManager;
  notifications: NotificationManager;
  onHeraldChanged?: () => void;
}

const HERALD_NAME_KEYS: Record<HeraldId, Parameters<typeof t>[0]> = {
  anubis: 'gnose.herald.anubis.name',
  hades: 'gnose.herald.hades.name',
  odin: 'gnose.herald.odin.name',
  chaos: 'gnose.herald.chaos.name',
  demiurge: 'gnose.herald.demiurge.name',
};

const HERALD_EPITHET_KEYS: Record<HeraldId, Parameters<typeof t>[0]> = {
  anubis: 'gnose.herald.anubis.epithet',
  hades: 'gnose.herald.hades.epithet',
  odin: 'gnose.herald.odin.epithet',
  chaos: 'gnose.herald.chaos.epithet',
  demiurge: 'gnose.herald.demiurge.epithet',
};

const HERALD_CURRENCY_KEYS: Record<HeraldCurrency, Parameters<typeof t>[0]> = {
  faith: 'gnose.herald.currency.faith',
  followers: 'gnose.herald.currency.followers',
  fervor: 'gnose.herald.currency.fervor',
  relics: 'gnose.herald.currency.relics',
  gnose: 'gnose.herald.currency.gnose',
};

export function getHeraldName(id: HeraldId): string {
  return t(HERALD_NAME_KEYS[id]);
}

export function getHeraldEpithet(id: HeraldId): string {
  return t(HERALD_EPITHET_KEYS[id]);
}

export function getHeraldCurrencyLabel(currency: HeraldCurrency): string {
  return t(HERALD_CURRENCY_KEYS[currency]);
}

export function getHeraldSymbol(id: HeraldId): IconName {
  const def = HERALD_DEFINITIONS.find((h) => h.id === id);
  if (def && isIconName(def.symbol)) return def.symbol;
  return 'crown';
}

export function formatActiveHeraldDetail(herald: ActiveHeraldState, gs: GameStateManager): string {
  switch (herald.id) {
    case 'anubis':
      return herald.stance === 'active'
        ? t('gnose.herald.anubis.activeTag')
        : t('gnose.herald.anubis.passiveTag');
    case 'hades': {
      const sacrificed = gs.sacrificedFollowersThisRun;
      const mult = calculateHadesHeraldMultiplier(sacrificed);
      return t('gnose.herald.hades.liveTag', {
        sacrificed: formatNumber(sacrificed),
        mult: formatNumber(mult),
      });
    }
    case 'odin': {
      const mult = calculateOdinHeraldMultiplier(
        herald.lockedParries,
        gs.miraclesCollectedThisRun,
        gs.totalMiraclesCollected
      );
      return t('gnose.herald.odin.liveTag', {
        parries: formatNumber(herald.lockedParries),
        mult: formatNumber(mult),
        miracles: formatNumber(gs.miraclesCollectedThisRun),
      });
    }
    case 'chaos':
      return herald.rolls
        .map((r) =>
          t('gnose.herald.chaos.revealLine', {
            currency: getHeraldCurrencyLabel(r.currency),
            mult: formatNumber(r.mult),
          })
        )
        .join(' · ');
    case 'demiurge': {
      const mult =
        herald.buffed === 'gnose'
          ? HERALD_BALANCE.demiurge.buffedGnoseMult
          : HERALD_BALANCE.demiurge.buffedResourceMult;
      return t('gnose.herald.demiurge.liveTag', {
        drained: getHeraldCurrencyLabel(herald.drained),
        buffed: getHeraldCurrencyLabel(herald.buffed),
        mult: formatNumber(mult),
      });
    }
  }
}

export function formatActiveHeraldCompact(herald: ActiveHeraldState, gs: GameStateManager): string {
  return `${getHeraldName(herald.id)} · ${formatActiveHeraldDetail(herald, gs)}`;
}

export class HeraldModal {
  private options: HeraldModalOptions;
  private dialogEl: HTMLDialogElement | null = null;
  private selectedHerald: HeraldId = 'anubis';
  private anubisStance: 'active' | 'passive' = 'active';
  private demiurgeDrained: HeraldCurrency = 'fervor';
  private demiurgeBuffed: HeraldCurrency = 'faith';
  private chaosReveal: ChaosHeraldRoll[] | null = null;
  private returnFocusEl: HTMLElement | null = null;

  constructor(options: HeraldModalOptions) {
    this.options = options;
    this.initDOM();
  }

  private initDOM(): void {
    document.getElementById('herald-enthrone-modal')?.remove();

    const dialog = document.createElement('dialog');
    dialog.id = 'herald-enthrone-modal';
    dialog.className = 'cult-dialog herald-modal-dialog';
    dialog.setAttribute('aria-labelledby', 'herald-modal-title');

    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      this.close();
    });

    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      ) {
        this.close();
      }
    });

    document.body.appendChild(dialog);
    this.dialogEl = dialog;
  }

  public isOpen(): boolean {
    return Boolean(this.dialogEl?.open);
  }

  public open(): boolean {
    const gs = this.options.gameState;
    if (!this.dialogEl || !gs.pendingHeraldEntitle) return false;
    if (this.isOpen()) {
      this.render();
      return true;
    }

    this.chaosReveal = null;
    if (gs.activeHerald) {
      this.selectedHerald = gs.activeHerald.id;
      if (gs.activeHerald.id === 'anubis') {
        this.anubisStance = gs.activeHerald.stance;
      } else if (gs.activeHerald.id === 'demiurge') {
        this.demiurgeDrained = gs.activeHerald.drained;
        this.demiurgeBuffed = gs.activeHerald.buffed;
      }
    } else {
      this.selectedHerald = 'anubis';
      this.anubisStance = 'active';
      this.demiurgeDrained = 'fervor';
      this.demiurgeBuffed = 'faith';
    }

    this.returnFocusEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    this.render();
    this.dialogEl.showModal();
    this.options.audio.playTone(523.25, 'triangle', 0.14);
    return true;
  }

  public close(): void {
    if (!this.dialogEl?.open) return;
    this.chaosReveal = null;
    this.dialogEl.close();
    if (this.returnFocusEl?.isConnected) {
      this.returnFocusEl.focus({ preventScroll: true });
    }
    this.returnFocusEl = null;
  }

  public refreshLocale(): void {
    if (this.isOpen()) {
      this.render();
    }
  }

  private render(): void {
    if (!this.dialogEl) return;
    if (this.chaosReveal) {
      this.renderChaosReveal(this.chaosReveal);
      return;
    }

    const gs = this.options.gameState;
    const pending = gs.pendingHeraldEntitle;
    if (!pending) {
      this.close();
      return;
    }

    const activeHerald = gs.activeHerald;
    const currentHeraldLabel = activeHerald
      ? formatActiveHeraldCompact(activeHerald, gs)
      : t('gnose.herald.modal.emptyThrone');

    const cardsHtml = HERALD_DEFINITIONS.map((def) => {
      const isSelected = this.selectedHerald === def.id;
      const isCurrent = activeHerald?.id === def.id;
      const sym = isIconName(def.symbol) ? def.symbol : 'crown';
      return `
        <button
          type="button"
          class="herald-select-card${isSelected ? ' is-selected' : ''}${isCurrent ? ' is-current' : ''}"
          data-herald-id="${def.id}"
          aria-pressed="${isSelected ? 'true' : 'false'}"
        >
          <span class="herald-select-icon" aria-hidden="true">${icon(sym)}</span>
          <span class="herald-select-meta">
            <strong class="herald-select-name">${getHeraldName(def.id)}</strong>
            <span class="herald-select-epithet">${getHeraldEpithet(def.id)}</span>
          </span>
          ${isCurrent ? `<span class="herald-enthroned-pill">${t('gnose.herald.modal.enthronedPill')}</span>` : ''}
        </button>
      `;
    }).join('');

    const detailHtml = this.renderSelectedHeraldConfig(pending.parries);
    const canCommit =
      this.selectedHerald !== 'demiurge' || this.demiurgeDrained !== this.demiurgeBuffed;
    const primaryLabel =
      this.selectedHerald === 'chaos'
        ? t('gnose.herald.modal.enthroneChaosBtn')
        : t('gnose.herald.modal.enthroneBtn', { herald: getHeraldName(this.selectedHerald) });

    this.dialogEl.innerHTML = `
      <div class="herald-modal-shell">
        <header class="herald-modal-header">
          <div class="herald-modal-heading">
            <span class="herald-modal-eyebrow">${t('gnose.herald.modal.eyebrow')}</span>
            <h2 id="herald-modal-title" class="herald-modal-title">${icon('crown')} ${t('gnose.herald.modal.title')}</h2>
          </div>
          <button type="button" class="close-btn-gold herald-close-btn" aria-label="${t('common.close')}">&times;</button>
        </header>

        <div class="herald-run-summary">
          <span class="herald-run-stat">${icon('swords')} ${t('gnose.herald.modal.runStats', {
            duration: formatFixed(pending.durationSec, 1),
            parries: formatNumber(pending.parries),
          })}</span>
          <span class="herald-current-stat">${t('gnose.herald.modal.currentHerald', {
            herald: currentHeraldLabel,
          })}</span>
        </div>

        <div class="herald-warning-box" role="note">
          ${icon('warning')}
          <span>${t('gnose.herald.modal.warning')}</span>
        </div>

        <div class="herald-cards-grid" role="group" aria-label="${t('gnose.herald.modal.title')}">
          ${cardsHtml}
        </div>

        <section class="herald-config-panel" aria-live="polite">
          ${detailHtml}
        </section>

        <footer class="herald-modal-footer">
          <div class="herald-footer-secondary">
            <button type="button" class="herald-btn-secondary" id="btn-herald-decide-later">
              ${t('gnose.herald.modal.decideLaterBtn')}
            </button>
            <button type="button" class="herald-btn-subtle" id="btn-herald-dismiss">
              ${t('gnose.herald.modal.keepCurrentBtn')}
            </button>
          </div>
          <button
            type="button"
            class="herald-btn-primary${this.selectedHerald === 'chaos' ? ' is-chaos' : ''}"
            id="btn-herald-commit"
            ${canCommit ? '' : 'disabled'}
          >
            ${icon(getHeraldSymbol(this.selectedHerald))} ${primaryLabel}
          </button>
        </footer>
      </div>
    `;

    this.bindSelectionEvents(pending.parries);
  }

  private renderSelectedHeraldConfig(parries: number): string {
    const gs = this.options.gameState;
    const sym = getHeraldSymbol(this.selectedHerald);
    const heading = `
      <div class="herald-config-head">
        <span class="herald-config-icon" aria-hidden="true">${icon(sym)}</span>
        <div>
          <h3 class="herald-config-name">${getHeraldName(this.selectedHerald)} — ${getHeraldEpithet(this.selectedHerald)}</h3>
          <p class="herald-config-summary">${t(`gnose.herald.${this.selectedHerald}.summary` as Parameters<typeof t>[0])}</p>
        </div>
      </div>
    `;

    switch (this.selectedHerald) {
      case 'anubis':
        return `
          ${heading}
          <div class="herald-stance-grid" role="radiogroup" aria-label="${getHeraldEpithet('anubis')}">
            <button
              type="button"
              class="herald-stance-card${this.anubisStance === 'active' ? ' is-selected' : ''}"
              data-anubis-stance="active"
              role="radio"
              aria-checked="${this.anubisStance === 'active' ? 'true' : 'false'}"
            >
              <span class="herald-stance-title">${icon('bolt')} ${t('gnose.herald.anubis.stanceActive')}</span>
              <span class="herald-stance-desc">${t('gnose.herald.anubis.stanceActiveDesc')}</span>
            </button>
            <button
              type="button"
              class="herald-stance-card${this.anubisStance === 'passive' ? ' is-selected' : ''}"
              data-anubis-stance="passive"
              role="radio"
              aria-checked="${this.anubisStance === 'passive' ? 'true' : 'false'}"
            >
              <span class="herald-stance-title">${icon('scales')} ${t('gnose.herald.anubis.stancePassive')}</span>
              <span class="herald-stance-desc">${t('gnose.herald.anubis.stancePassiveDesc')}</span>
            </button>
          </div>
        `;

      case 'hades':
        return `
          ${heading}
          <div class="herald-formula-box">
            <p>${t('gnose.herald.hades.detail')}</p>
          </div>
        `;

      case 'odin': {
        const parryFactor = 1 + HERALD_BALANCE.odin.parryWeight * Math.max(0, parries);
        const liveMult = calculateOdinHeraldMultiplier(
          parries,
          gs.miraclesCollectedThisRun,
          gs.totalMiraclesCollected
        );
        return `
          ${heading}
          <div class="herald-formula-box">
            <p>${t('gnose.herald.odin.detail', {
              parries: formatNumber(parries),
              parryFactor: formatNumber(parryFactor),
            })}</p>
            <p class="herald-odin-preview">${icon('eye')} ${t('gnose.herald.odin.preview', {
              mult: formatNumber(liveMult),
              cycle: formatNumber(gs.miraclesCollectedThisRun),
              total: formatNumber(gs.totalMiraclesCollected),
            })}</p>
          </div>
        `;
      }

      case 'chaos':
        return `
          ${heading}
          <div class="herald-formula-box herald-chaos-box">
            <p>${t('gnose.herald.chaos.detail')}</p>
          </div>
        `;

      case 'demiurge': {
        const buffedMult =
          this.demiurgeBuffed === 'gnose'
            ? `${formatNumber(HERALD_BALANCE.demiurge.buffedGnoseMult)}×`
            : `${formatNumber(HERALD_BALANCE.demiurge.buffedResourceMult)}×`;
        const renderPills = (role: 'drained' | 'buffed', activeCurrency: HeraldCurrency) =>
          HERALD_CURRENCIES.map((currency) => {
            const isActive = currency === activeCurrency;
            const isOther =
              role === 'drained' ? currency === this.demiurgeBuffed : currency === this.demiurgeDrained;
            return `
              <button
                type="button"
                class="herald-currency-pill${isActive ? ' is-selected' : ''}${isOther ? ' is-opposite' : ''}"
                data-demiurge-role="${role}"
                data-currency="${currency}"
                aria-pressed="${isActive ? 'true' : 'false'}"
              >
                ${getHeraldCurrencyLabel(currency)}
              </button>
            `;
          }).join('');

        return `
          ${heading}
          <div class="herald-demiurge-selectors">
            <div class="herald-currency-group is-drained">
              <span class="herald-currency-group-label">${t('gnose.herald.demiurge.drainedLabel')}</span>
              <div class="herald-currency-row">${renderPills('drained', this.demiurgeDrained)}</div>
            </div>
            <div class="herald-currency-group is-buffed">
              <span class="herald-currency-group-label">${t('gnose.herald.demiurge.buffedLabel', { mult: buffedMult })}</span>
              <div class="herald-currency-row">${renderPills('buffed', this.demiurgeBuffed)}</div>
              <small class="herald-currency-note">${t('gnose.herald.demiurge.gnoseMultNote')}</small>
            </div>
            ${
              this.demiurgeDrained === this.demiurgeBuffed
                ? `<p class="herald-error-note">${t('gnose.herald.demiurge.sameError')}</p>`
                : ''
            }
          </div>
        `;
      }
    }
  }

  private renderChaosReveal(rolls: ChaosHeraldRoll[]): void {
    if (!this.dialogEl) return;
    const isDouble = rolls.length >= 2;
    const rollsHtml = rolls
      .map(
        (roll) => `
          <div class="herald-chaos-roll-card${isDouble ? ' is-double' : ''}">
            <span class="herald-chaos-roll-currency">${getHeraldCurrencyLabel(roll.currency)}</span>
            <strong class="herald-chaos-roll-mult">×${formatNumber(roll.mult)}</strong>
          </div>
        `
      )
      .join('');

    this.dialogEl.innerHTML = `
      <div class="herald-modal-shell herald-chaos-reveal-shell${isDouble ? ' is-double-roll' : ''}">
        <header class="herald-modal-header">
          <div class="herald-modal-heading">
            <span class="herald-modal-eyebrow">${
              isDouble
                ? t('gnose.herald.chaos.revealDoubleBadge')
                : t('gnose.herald.chaos.revealSingleBadge')
            }</span>
            <h2 id="herald-modal-title" class="herald-modal-title">${icon('ouroboros')} ${t('gnose.herald.chaos.revealTitle')}</h2>
          </div>
        </header>

        <div class="herald-chaos-rolls-grid">
          ${rollsHtml}
        </div>

        <footer class="herald-modal-footer herald-chaos-reveal-footer">
          <button type="button" class="herald-btn-primary is-chaos" id="btn-herald-chaos-accept">
            ${icon('crown')} ${t('gnose.herald.chaos.confirmClose')}
          </button>
        </footer>
      </div>
    `;

    this.dialogEl
      .querySelector<HTMLButtonElement>('#btn-herald-chaos-accept')
      ?.addEventListener('click', () => {
        this.close();
      });
  }

  private bindSelectionEvents(parries: number): void {
    if (!this.dialogEl) return;

    this.dialogEl.querySelector('.herald-close-btn')?.addEventListener('click', () => {
      this.close();
    });

    this.dialogEl.querySelectorAll<HTMLButtonElement>('.herald-select-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.heraldId as HeraldId | undefined;
        if (!id || id === this.selectedHerald) return;
        this.selectedHerald = id;
        this.options.audio.playTone(620, 'sine', 0.06);
        this.render();
      });
    });

    this.dialogEl.querySelectorAll<HTMLButtonElement>('[data-anubis-stance]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const stance = btn.dataset.anubisStance as 'active' | 'passive' | undefined;
        if (!stance || stance === this.anubisStance) return;
        this.anubisStance = stance;
        this.options.audio.playTone(680, 'sine', 0.06);
        this.render();
      });
    });

    this.dialogEl.querySelectorAll<HTMLButtonElement>('[data-demiurge-role]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const role = btn.dataset.demiurgeRole as 'drained' | 'buffed' | undefined;
        const currency = btn.dataset.currency as HeraldCurrency | undefined;
        if (!role || !currency) return;
        if (role === 'drained') {
          if (currency === this.demiurgeBuffed) {
            this.demiurgeBuffed = this.demiurgeDrained;
          }
          this.demiurgeDrained = currency;
        } else {
          if (currency === this.demiurgeDrained) {
            this.demiurgeDrained = this.demiurgeBuffed;
          }
          this.demiurgeBuffed = currency;
        }
        this.options.audio.playTone(640, 'sine', 0.06);
        this.render();
      });
    });

    this.dialogEl
      .querySelector<HTMLButtonElement>('#btn-herald-decide-later')
      ?.addEventListener('click', () => {
        this.close();
      });

    this.dialogEl
      .querySelector<HTMLButtonElement>('#btn-herald-dismiss')
      ?.addEventListener('click', () => {
        void this.handleDismissPending(parries);
      });

    this.dialogEl
      .querySelector<HTMLButtonElement>('#btn-herald-commit')
      ?.addEventListener('click', () => {
        this.commitSelectedHerald(parries);
      });
  }

  private async handleDismissPending(parries: number): Promise<void> {
    const gs = this.options.gameState;
    const currentLabel = gs.activeHerald
      ? getHeraldName(gs.activeHerald.id)
      : t('gnose.herald.modal.emptyThrone');
    const confirmed = await cultDialog(
      t('gnose.herald.modal.keepCurrentConfirmTitle'),
      t('gnose.herald.modal.keepCurrentConfirmDesc', {
        herald: currentLabel,
        parries: formatNumber(parries),
      }),
      t('gnose.herald.modal.keepCurrentConfirmBtn'),
      t('common.cancel')
    );
    if (!confirmed) return;
    gs.dismissPendingHeraldEntitle();
    this.options.onHeraldChanged?.();
    events.emit(GameEvents.STATE_CHANGED);
    this.close();
  }

  private commitSelectedHerald(parries: number): void {
    const gs = this.options.gameState;
    let choice: ActiveHeraldState;

    switch (this.selectedHerald) {
      case 'anubis':
        choice = { id: 'anubis', stance: this.anubisStance };
        break;
      case 'hades':
        choice = { id: 'hades' };
        break;
      case 'odin':
        choice = { id: 'odin', lockedParries: Math.max(0, Math.floor(parries)) };
        break;
      case 'chaos': {
        const rolls = rollChaosHeraldBuffs();
        choice = { id: 'chaos', rolls };
        if (!gs.enthroneHerald(choice)) {
          this.options.audio.playTone(180, 'sawtooth', 0.14);
          return;
        }
        this.options.audio.playChime();
        if (rolls.length >= 2) {
          setTimeout(() => this.options.audio.playTone(880, 'triangle', 0.25), 110);
          setTimeout(() => this.options.audio.playTone(1174.66, 'triangle', 0.35), 220);
        }
        this.options.notifications.showCustomPopup(
          t('gnose.herald.modal.popupTitle', { herald: getHeraldName('chaos').toUpperCase() }),
          formatActiveHeraldDetail(choice, gs),
          getHeraldSymbol('chaos'),
          t('gnose.herald.modal.popupBadge')
        );
        this.options.onHeraldChanged?.();
        events.emit(GameEvents.STATE_CHANGED);
        this.chaosReveal = rolls;
        this.render();
        return;
      }
      case 'demiurge':
        if (this.demiurgeDrained === this.demiurgeBuffed) {
          this.options.audio.playTone(180, 'sawtooth', 0.14);
          return;
        }
        choice = {
          id: 'demiurge',
          drained: this.demiurgeDrained,
          buffed: this.demiurgeBuffed,
        };
        break;
    }

    if (!gs.enthroneHerald(choice)) {
      this.options.audio.playTone(180, 'sawtooth', 0.14);
      return;
    }

    this.options.audio.playChime();
    this.options.notifications.showCustomPopup(
      t('gnose.herald.modal.popupTitle', { herald: getHeraldName(choice.id).toUpperCase() }),
      formatActiveHeraldDetail(choice, gs),
      getHeraldSymbol(choice.id),
      t('gnose.herald.modal.popupBadge')
    );
    this.options.onHeraldChanged?.();
    events.emit(GameEvents.STATE_CHANGED);
    this.close();
  }
}
