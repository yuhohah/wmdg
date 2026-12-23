import { getGnosePassiveFormula } from '../config/gnose.js';
import { setText } from './dom.js';
import { icon } from './icons.js';
import { GameStateManager } from '../core/GameState.js';
import { formatNumber } from '../systems/calculations.js';
import { events, GameEvents } from '../core/EventBus.js';
import { t } from '../i18n/index.js';
import {
  formatActiveHeraldDetail,
  getHeraldName,
  getHeraldSymbol,
} from '../features/gnose/HeraldModal.js';

export interface HUDControllerOptions {
  gameState: GameStateManager;
}

export type CurrencyId = 'faith' | 'followers' | 'fervor' | 'relics' | 'gnose';

interface CurrencyTooltipData {
  title: string;
  description: string;
  stats: string[];
}

export class HUDController {
  private gameState: GameStateManager;

  private faithCounterEl: HTMLElement | null = null;
  private faithPerSecCounterEl: HTMLElement | null = null;
  private followersCounterEl: HTMLElement | null = null;
  private sphereClickValEl: HTMLElement | null = null;

  private fervorCounterHudEl: HTMLElement | null = null;
  private fervorRateCounterHudEl: HTMLElement | null = null;

  private relicCounterHudEl: HTMLElement | null = null;
  private relicRateCounterHudEl: HTMLElement | null = null;

  private gnoseCounterHudEl: HTMLElement | null = null;
  private gnoseMultCounterHudEl: HTMLElement | null = null;

  private heraldPillEl: HTMLElement | null = null;
  private heraldIconEl: HTMLElement | null = null;
  private heraldNameEl: HTMLElement | null = null;
  private heraldMetaEl: HTMLElement | null = null;
  private lastHeraldIconId = '';

  private currencyItems = new Map<CurrencyId, HTMLElement>();
  private tooltipEl: HTMLDivElement | null = null;
  private tooltipTitleEl: HTMLElement | null = null;
  private tooltipDescEl: HTMLElement | null = null;
  private tooltipStatsEl: HTMLElement | null = null;
  private activeCurrency: CurrencyId | null = null;
  private activeAnchorEl: HTMLElement | null = null;

  constructor(options: HUDControllerOptions) {
    this.gameState = options.gameState;
    this.initElements();
    this.initCurrencyTooltips();
    this.bindEvents();
    this.update();
    this.updateCard('card-altar-sphere');
  }

  private initElements(): void {
    this.faithCounterEl = document.getElementById('faith-counter');
    this.faithPerSecCounterEl = document.getElementById('faith-per-sec-counter');
    this.followersCounterEl = document.getElementById('followers-counter');
    this.sphereClickValEl = document.getElementById('sphere-click-val');

    this.fervorCounterHudEl = document.getElementById('fervor-counter-hud');
    this.fervorRateCounterHudEl = document.getElementById('fervor-rate-counter-hud');

    this.relicCounterHudEl = document.getElementById('relic-counter-hud');
    this.relicRateCounterHudEl = document.getElementById('relic-rate-counter-hud');

    this.gnoseCounterHudEl = document.getElementById('gnose-counter-hud');
    this.gnoseMultCounterHudEl = document.getElementById('gnose-mult-counter-hud');

    const existingPill = document.getElementById('hud-herald-pill');
    if (existingPill) {
      this.heraldPillEl = existingPill;
      this.heraldIconEl = existingPill.querySelector('.hud-herald-icon');
      this.heraldNameEl = existingPill.querySelector('.hud-herald-name');
      this.heraldMetaEl = existingPill.querySelector('.hud-herald-meta');
    } else {
      const hudCard = document.querySelector('.resources-hud-card');
      if (hudCard) {
        const pill = document.createElement('div');
        pill.id = 'hud-herald-pill';
        pill.className = 'hud-herald-pill';
        pill.hidden = true;
        pill.innerHTML =
          '<span class="hud-herald-icon" aria-hidden="true"></span>' +
          '<span class="hud-herald-text">' +
          '<strong class="hud-herald-name"></strong>' +
          '<span class="hud-herald-meta"></span>' +
          '</span>';
        hudCard.appendChild(pill);
        this.heraldPillEl = pill;
        this.heraldIconEl = pill.querySelector('.hud-herald-icon');
        this.heraldNameEl = pill.querySelector('.hud-herald-name');
        this.heraldMetaEl = pill.querySelector('.hud-herald-meta');
      }
    }
  }

  private initCurrencyTooltips(): void {
    const selectorMap: Record<CurrencyId, string> = {
      faith: '.resource-item-faith',
      followers: '.resource-item-followers',
      fervor: '.resource-item-fervor',
      relics: '.resource-item-relic',
      gnose: '.resource-item-gnose',
    };

    (Object.keys(selectorMap) as CurrencyId[]).forEach((currency) => {
      const el = document.querySelector<HTMLElement>(selectorMap[currency]);
      if (!el) return;
      el.dataset.currency = currency;
      if (!el.hasAttribute('tabindex')) {
        el.tabIndex = 0;
      }
      this.currencyItems.set(currency, el);

      el.addEventListener('mouseenter', () => this.showTooltip(currency, el));
      el.addEventListener('mouseleave', () => {
        if (this.activeAnchorEl === el) this.hideTooltip();
      });
      el.addEventListener('focusin', () => this.showTooltip(currency, el));
      el.addEventListener('focusout', () => {
        if (this.activeAnchorEl === el) this.hideTooltip();
      });
    });

    const existing = document.getElementById('currency-tooltip') as HTMLDivElement | null;
    if (existing) {
      existing.remove();
    }

    const tooltip = document.createElement('div');
    tooltip.id = 'currency-tooltip';
    tooltip.className = 'currency-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.hidden = true;
    tooltip.innerHTML =
      '<div class="currency-tooltip-title"></div>' +
      '<div class="currency-tooltip-desc"></div>' +
      '<div class="currency-tooltip-stats"></div>';
    document.body.appendChild(tooltip);

    this.tooltipEl = tooltip;
    this.tooltipTitleEl = tooltip.querySelector('.currency-tooltip-title');
    this.tooltipDescEl = tooltip.querySelector('.currency-tooltip-desc');
    this.tooltipStatsEl = tooltip.querySelector('.currency-tooltip-stats');

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.hideTooltip();
    });
    document.addEventListener('pointerdown', (e) => {
      if (!this.activeAnchorEl || !this.tooltipEl || this.tooltipEl.hidden) return;
      const target = e.target as Node | null;
      if (target && (this.activeAnchorEl.contains(target) || this.tooltipEl.contains(target))) return;
      this.hideTooltip();
    });
    window.addEventListener('blur', () => this.hideTooltip());
    window.addEventListener('resize', () => this.hideTooltip());
  }

  private appendHeraldTooltipStat(currency: CurrencyId, stats: string[]): void {
    const herald = this.gameState.activeHerald;
    if (!herald) return;
    const mult = this.gameState.getHeraldMultiplierForCurrency(currency);
    const heraldName = getHeraldName(herald.id);
    if (mult === 0) {
      stats.push(t('hud.tooltip.heraldDrained', { herald: heraldName }));
    } else if (Math.abs(mult - 1) > 1e-6) {
      stats.push(
        t('hud.tooltip.heraldMult', {
          herald: heraldName,
          mult: formatNumber(mult),
        })
      );
    }
  }

  public getCurrencyTooltipData(currency: CurrencyId): CurrencyTooltipData {
    const nerds = this.gameState.nerdsEnabled;
    switch (currency) {
      case 'faith': {
        const faith = Math.floor(this.gameState.faithPoints);
        const fps = this.gameState.getFaithPerSecond();
        const fpc = this.gameState.getFaithPerClick();
        const isBoosted = this.gameState.incarnationBoostTimer > 0;
        const stats = [
          t('hud.tooltip.faith.balance', { amount: formatNumber(faith) }),
          t('hud.tooltip.faith.production', {
            fps: formatNumber(fps),
            boost: isBoosted ? ' (2×)' : '',
            fpc: formatNumber(fpc),
          }),
        ];
        this.appendHeraldTooltipStat('faith', stats);
        if (nerds) {
          stats.push(
            t('hud.tooltip.faith.formulaFps'),
            t('hud.tooltip.faith.formulaClick')
          );
        }
        return {
          title: t('resource.faith'),
          description: t('hud.tooltip.faith.desc'),
          stats,
        };
      }
      case 'followers': {
        const count = this.gameState.getTotalFollowersCount();
        const devotee = this.gameState.followers[0];
        const nextCost = devotee ? this.gameState.getItemCost(devotee) : 20;
        const nextGain = this.gameState.getFollowerPurchaseFaithGain(1);
        const stats = [
          t('hud.tooltip.faithful.congregation', { count: formatNumber(count) }),
          t('hud.tooltip.faithful.next', {
            cost: formatNumber(nextCost),
            gain: formatNumber(nextGain),
          }),
        ];
        this.appendHeraldTooltipStat('followers', stats);
        if (nerds) {
          const scale = formatNumber(this.gameState.getDevoteeBaseMultiplier(), 12);
          stats.push(t('hud.tooltip.faithful.formulaCost', { scale }));
        }
        return {
          title: t('resource.faithful'),
          description: t('hud.tooltip.faithful.desc'),
          stats,
        };
      }
      case 'fervor': {
        const fervor = Math.floor(this.gameState.fervorPoints);
        const fervorRate = this.gameState.getFervorRatePerSecond();
        const followerMult = this.gameState.getEffectiveIncarnationFollowerMultiplier();
        const stats = [
          t('hud.tooltip.fervor.balance', {
            amount: formatNumber(fervor),
            rate: formatNumber(fervorRate),
          }),
          t('hud.tooltip.fervor.followerMult', { mult: formatNumber(followerMult) }),
        ];
        this.appendHeraldTooltipStat('fervor', stats);
        if (nerds) {
          stats.push(
            t('hud.tooltip.fervor.formulaProd'),
            t('hud.tooltip.fervor.formulaBonus')
          );
        }
        return {
          title: t('resource.fervor'),
          description: t('hud.tooltip.fervor.desc'),
          stats,
        };
      }
      case 'relics': {
        const relics = Math.floor(this.gameState.relicPoints);
        const relicRate = this.gameState.getRelicsRatePerSecond();
        const pending = this.gameState.getRelicsToGet();
        const stats = [
          t('hud.tooltip.fragments.balance', {
            amount: formatNumber(relics),
            rate: formatNumber(relicRate),
          }),
          t('hud.tooltip.fragments.pending', { amount: formatNumber(pending) }),
        ];
        this.appendHeraldTooltipStat('relics', stats);
        if (nerds) {
          stats.push(
            t('hud.tooltip.fragments.formulaTransmute'),
            t('hud.tooltip.fragments.formulaRate')
          );
        }
        return {
          title: t('resource.fragments'),
          description: t('hud.tooltip.fragments.desc'),
          stats,
        };
      }
      case 'gnose': {
        const gnose = Math.floor(this.gameState.gnosePoints);
        const totalGnose = Math.floor(this.gameState.totalGnoseEarned);
        const gnoseMult = this.gameState.getTotalGnosePassiveMultiplier();
        const nodes = this.gameState.unlockedGnoseUpgrades.size;
        const stats = [
          t('hud.tooltip.gnosis.balance', {
            amount: formatNumber(gnose),
            total: formatNumber(totalGnose),
          }),
          t('hud.tooltip.gnosis.passiveMult', {
            mult: formatNumber(gnoseMult),
            nodes,
          }),
        ];
        this.appendHeraldTooltipStat('gnose', stats);
        if (nerds) {
          const exp = formatNumber(this.gameState.getGnoseGainExponent(), 12);
          stats.push(
            t('hud.tooltip.gnosis.formula', {
              exp,
              passive: getGnosePassiveFormula(),
            })
          );
        }
        return {
          title: t('resource.gnosis'),
          description: t('hud.tooltip.gnosis.desc'),
          stats,
        };
      }
    }
  }

  private cachedTipWidth = 0;
  private lastTooltipSig = '';
  private lastTooltipLeft = '';
  private lastTooltipTop = '';

  private showTooltip(currency: CurrencyId, anchorEl: HTMLElement): void {
    const changedAnchor = this.activeAnchorEl !== anchorEl || this.activeCurrency !== currency;
    this.activeCurrency = currency;
    this.activeAnchorEl = anchorEl;
    if (changedAnchor) this.cachedTipWidth = 0;
    this.renderActiveTooltip(changedAnchor);
  }

  public hideTooltip(): void {
    this.activeCurrency = null;
    this.activeAnchorEl = null;
    this.cachedTipWidth = 0;
    if (this.tooltipEl && !this.tooltipEl.hidden) {
      this.tooltipEl.hidden = true;
    }
  }

  private renderActiveTooltip(forceReposition = false): void {
    if (!this.activeCurrency || !this.activeAnchorEl || !this.tooltipEl) return;
    if (!this.activeAnchorEl.isConnected || this.activeAnchorEl.style.display === 'none') {
      this.hideTooltip();
      return;
    }

    const data = this.getCurrencyTooltipData(this.activeCurrency);
    const statsText = data.stats.join('\n');
    const sig = `${data.title}\n${data.description}\n${statsText}`;
    if (sig !== this.lastTooltipSig) {
      this.lastTooltipSig = sig;
      if (this.tooltipTitleEl) setText(this.tooltipTitleEl, data.title);
      if (this.tooltipDescEl) setText(this.tooltipDescEl, data.description);
      if (this.tooltipStatsEl) setText(this.tooltipStatsEl, statsText);
    }

    const wasHidden = this.tooltipEl.hidden;
    if (wasHidden) {
      this.tooltipEl.hidden = false;
    }
    if (forceReposition || wasHidden || this.cachedTipWidth <= 0) {
      const anchorRect = this.activeAnchorEl.getBoundingClientRect();
      const tipRect = this.tooltipEl.getBoundingClientRect();
      this.cachedTipWidth = tipRect.width;
      const leftStr = `${Math.round(Math.max(8, Math.min(window.innerWidth - this.cachedTipWidth - 8, anchorRect.left)))}px`;
      const maxTop = Math.max(8, window.innerHeight - tipRect.height - 8);
      const preferredTop = anchorRect.bottom + 8;
      const topPx = preferredTop <= maxTop
        ? preferredTop
        : Math.max(8, Math.min(maxTop, anchorRect.top - tipRect.height - 8));
      const topStr = `${Math.round(topPx)}px`;
      if (this.lastTooltipLeft !== leftStr) {
        this.lastTooltipLeft = leftStr;
        this.tooltipEl.style.left = leftStr;
      }
      if (this.lastTooltipTop !== topStr) {
        this.lastTooltipTop = topStr;
        this.tooltipEl.style.top = topStr;
      }
    }
  }

  private bindEvents(): void {
    events.on(GameEvents.STATE_CHANGED, () => this.update());
    events.on(GameEvents.GAME_TICK, () => this.update());
    events.on(GameEvents.LOCALE_CHANGED, () => {
      this.update();
      this.updateCard('card-altar-sphere');
    });
  }

  public update(): void {
    const faithInt = Math.floor(this.gameState.faithPoints);
    if (this.faithCounterEl) {
      setText(this.faithCounterEl, formatNumber(faithInt));
    }

    const fps = this.gameState.getFaithPerSecond();
    const isBoosted = this.gameState.incarnationBoostTimer > 0;
    if (this.faithPerSecCounterEl) {
      setText(this.faithPerSecCounterEl, `${formatNumber(fps)}/s${isBoosted ? ' (2×)' : ''}`);
      if (this.faithPerSecCounterEl.classList.contains('boosted') !== isBoosted) {
        this.faithPerSecCounterEl.classList.toggle('boosted', isBoosted);
      }
    }

    if (this.followersCounterEl) {
      setText(this.followersCounterEl, formatNumber(this.gameState.getTotalFollowersCount()));
    }

    const fervor = Math.floor(this.gameState.fervorPoints);
    const fervorRate = this.gameState.getFervorRatePerSecond();
    if (this.fervorCounterHudEl) {
      setText(this.fervorCounterHudEl, formatNumber(fervor));
    }
    if (this.fervorRateCounterHudEl) {
      setText(this.fervorRateCounterHudEl, `${formatNumber(fervorRate)}/s`);
    }

    const relic = Math.floor(this.gameState.relicPoints);
    const relicRate = this.gameState.getRelicsRatePerSecond();
    if (this.relicCounterHudEl) {
      setText(this.relicCounterHudEl, formatNumber(relic));
    }
    if (this.relicRateCounterHudEl) {
      setText(this.relicRateCounterHudEl, `${formatNumber(relicRate)}/s`);
    }

    const gnose = Math.floor(this.gameState.gnosePoints);
    const gnoseMult = this.gameState.getTotalGnosePassiveMultiplier();
    if (this.gnoseCounterHudEl) {
      setText(this.gnoseCounterHudEl, formatNumber(gnose));
    }
    if (this.gnoseMultCounterHudEl) {
      setText(this.gnoseMultCounterHudEl, `×${formatNumber(gnoseMult)}`);
    }

    const herald = this.gameState.activeHerald;
    if (this.heraldPillEl) {
      const shouldHide = herald === null;
      if (this.heraldPillEl.hidden !== shouldHide) {
        this.heraldPillEl.hidden = shouldHide;
      }
      if (herald) {
        if (this.heraldIconEl && this.lastHeraldIconId !== herald.id) {
          this.lastHeraldIconId = herald.id;
          this.heraldIconEl.innerHTML = icon(getHeraldSymbol(herald.id));
        }
        const heraldName = getHeraldName(herald.id);
        const detail = formatActiveHeraldDetail(herald, this.gameState);
        setText(this.heraldNameEl, heraldName);
        setText(this.heraldMetaEl, detail);
        const nextTitle = t('hud.herald.badgeTitle', {
          herald: heraldName,
          detail,
        });
        if (this.heraldPillEl.title !== nextTitle) {
          this.heraldPillEl.title = nextTitle;
        }
      }
    }

    this.currencyItems.forEach((el, currency) => {
      const mult = herald ? this.gameState.getHeraldMultiplierForCurrency(currency) : 1;
      const isDrained = mult === 0;
      const isExalted = mult > 1.0001;
      if (el.classList.contains('is-herald-drained') !== isDrained) {
        el.classList.toggle('is-herald-drained', isDrained);
      }
      if (el.classList.contains('is-herald-exalted') !== isExalted) {
        el.classList.toggle('is-herald-exalted', isExalted);
      }
    });

    if (this.activeCurrency) {
      this.renderActiveTooltip(false);
    }
  }

  public updateCard(id: string): void {
    if (id === 'card-altar-sphere') {
      if (this.gameState.isManualClickBlockedByHerald()) {
        setText(this.sphereClickValEl, t('hud.sphereClickSealed'));
      } else {
        setText(
          this.sphereClickValEl,
          t('hud.sphereClickVal', { amount: formatNumber(this.gameState.getFaithPerClick()) })
        );
      }
    }
  }
}
