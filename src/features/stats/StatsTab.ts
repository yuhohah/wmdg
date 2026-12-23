import { GameStateManager } from '../../core/GameState.js';
import { events, GameEvents } from '../../core/EventBus.js';
import { setText } from '../../ui/dom.js';
import { formatNumber } from '../../systems/calculations.js';
import { formatFixed } from '../../systems/numberFormat.js';
import { t } from '../../i18n/index.js';
import { formatActiveHeraldCompact } from '../gnose/HeraldModal.js';

export interface StatsTabOptions {
  gameState: GameStateManager;
}

export function formatPlayTime(seconds: number): string {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor(total / 60) % 60;
  return `${String(hours).padStart(2, '0')}h ${String(minutes).padStart(2, '0')}m ${String(total % 60).padStart(2, '0')}s`;
}

export class StatsTab {
  private gameState: GameStateManager;
  private dialogEl: HTMLDialogElement | null = null;

  private statPlayTimeEl: HTMLElement | null = null;
  private statTotalFaithEl: HTMLElement | null = null;
  private statClickFaithEl: HTMLElement | null = null;
  private statPassiveFaithEl: HTMLElement | null = null;
  private statTotalFollowersEl: HTMLElement | null = null;
  private statTotalClicksEl: HTMLElement | null = null;
  private statFervorAccumEl: HTMLElement | null = null;
  private statFervorRateEl: HTMLElement | null = null;
  private statAchievementsCountEl: HTMLElement | null = null;

  private statHeraldLabelEl: HTMLElement | null = null;
  private statHeraldValEl: HTMLElement | null = null;
  private statMiraclesLabelEl: HTMLElement | null = null;
  private statMiraclesValEl: HTMLElement | null = null;
  private statRushTimeLabelEl: HTMLElement | null = null;
  private statRushTimeValEl: HTMLElement | null = null;
  private statRushParriesLabelEl: HTMLElement | null = null;
  private statRushParriesValEl: HTMLElement | null = null;

  constructor(options: StatsTabOptions) {
    this.gameState = options.gameState;
    this.initElements();
    this.bindEvents();
  }

  private ensureStatBox(
    container: Element,
    valueId: string,
    labelKey: Parameters<typeof t>[0]
  ): { labelEl: HTMLElement | null; valueEl: HTMLElement | null } {
    const existingVal = document.getElementById(valueId);
    if (existingVal) {
      return {
        labelEl: existingVal.closest('.stat-box')?.querySelector<HTMLElement>('.stat-label') ?? null,
        valueEl: existingVal,
      };
    }
    const box = document.createElement('div');
    box.className = 'stat-box';
    const label = document.createElement('span');
    label.className = 'stat-label';
    label.textContent = t(labelKey);
    const val = document.createElement('span');
    val.className = 'stat-val';
    val.id = valueId;
    val.textContent = '—';
    box.append(label, val);
    container.appendChild(box);
    return { labelEl: label, valueEl: val };
  }

  private initElements(): void {
    this.dialogEl = document.getElementById('cult-status-modal') as HTMLDialogElement | null;
    this.statPlayTimeEl = document.getElementById('stat-total-play-time');
    this.statTotalFaithEl = document.getElementById('stat-total-faith');
    this.statClickFaithEl = document.getElementById('stat-click-faith');
    this.statPassiveFaithEl = document.getElementById('stat-passive-faith');
    this.statTotalFollowersEl = document.getElementById('stat-total-followers');
    this.statTotalClicksEl = document.getElementById('stat-total-clicks');
    this.statFervorAccumEl = document.getElementById('stat-fervor-accum');
    this.statFervorRateEl = document.getElementById('stat-fervor-rate');
    this.statAchievementsCountEl = document.getElementById('stat-achievements-count');

    const statsGrid = this.dialogEl?.querySelector('.cult-status-stats');
    if (statsGrid) {
      const heraldBox = this.ensureStatBox(statsGrid, 'stat-active-herald', 'stats.heraldLabel');
      this.statHeraldLabelEl = heraldBox.labelEl;
      this.statHeraldValEl = heraldBox.valueEl;

      const miraclesBox = this.ensureStatBox(statsGrid, 'stat-miracles-collected', 'stats.miraclesLabel');
      this.statMiraclesLabelEl = miraclesBox.labelEl;
      this.statMiraclesValEl = miraclesBox.valueEl;

      const rushTimeBox = this.ensureStatBox(statsGrid, 'stat-rush-best-time', 'stats.rushBestTimeLabel');
      this.statRushTimeLabelEl = rushTimeBox.labelEl;
      this.statRushTimeValEl = rushTimeBox.valueEl;

      const rushParriesBox = this.ensureStatBox(
        statsGrid,
        'stat-rush-best-parries',
        'stats.rushBestParriesLabel'
      );
      this.statRushParriesLabelEl = rushParriesBox.labelEl;
      this.statRushParriesValEl = rushParriesBox.valueEl;
    }
  }

  private bindEvents(): void {
    const trigger = document.getElementById('cult-status-btn');
    trigger?.addEventListener('click', () => {
      if (!this.dialogEl || this.dialogEl.open) return;
      this.dialogEl.showModal();
      trigger.setAttribute('aria-expanded', 'true');
      this.updateUI();
    });
    document.getElementById('close-cult-status-btn')?.addEventListener('click', () => this.dialogEl?.close());
    this.dialogEl?.addEventListener('close', () => trigger?.setAttribute('aria-expanded', 'false'));
    this.dialogEl?.addEventListener('click', (event) => {
      if (event.target !== this.dialogEl) return;
      const rect = this.dialogEl!.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        this.dialogEl?.close();
      }
    });
    events.on(GameEvents.LOCALE_CHANGED, () => {
      setText(this.statHeraldLabelEl, t('stats.heraldLabel'));
      setText(this.statMiraclesLabelEl, t('stats.miraclesLabel'));
      setText(this.statRushTimeLabelEl, t('stats.rushBestTimeLabel'));
      setText(this.statRushParriesLabelEl, t('stats.rushBestParriesLabel'));
      this.updateUI();
    });
  }

  public updateUI(): void {
    if (!this.dialogEl?.open) return;
    setText(this.statPlayTimeEl, formatPlayTime(this.gameState.getTotalPlayTimeSeconds()));
    const totalFaith = this.gameState.totalFaithAccumulated;
    const fpc = this.gameState.getFaithPerClick();
    const fps = this.gameState.getFaithPerSecond();
    const followers = this.gameState.getTotalFollowersCount();
    const clicks = this.gameState.totalClicks;
    const fervor = this.gameState.fervorPoints;
    const fervorRate = this.gameState.getFervorRatePerSecond();
    const isBoosted = this.gameState.incarnationBoostTimer > 0;

    setText(this.statTotalFaithEl, formatNumber(Math.floor(totalFaith)));
    setText(this.statClickFaithEl, `+${formatNumber(fpc)}`);
    setText(
      this.statPassiveFaithEl,
      isBoosted
        ? t('core.stats.faithPerSecBlessed', { rate: formatNumber(fps) })
        : t('core.common.faithPerSec', { rate: formatNumber(fps) })
    );
    setText(this.statTotalFollowersEl, formatNumber(followers));
    setText(this.statTotalClicksEl, formatNumber(clicks));
    setText(this.statFervorAccumEl, formatNumber(Math.floor(fervor)));
    setText(this.statFervorRateEl, t('core.stats.fervorPerSec', { rate: formatNumber(fervorRate) }));

    if (this.statAchievementsCountEl) {
      const unlockedCount = this.gameState.achievements.filter((a) => a.unlocked).length;
      setText(this.statAchievementsCountEl, `${unlockedCount} / ${this.gameState.achievements.length}`);
    }

    if (this.statHeraldValEl) {
      const herald = this.gameState.activeHerald;
      setText(
        this.statHeraldValEl,
        herald ? formatActiveHeraldCompact(herald, this.gameState) : t('stats.heraldNone')
      );
    }

    if (this.statMiraclesValEl) {
      setText(
        this.statMiraclesValEl,
        `${formatNumber(this.gameState.miraclesCollectedThisRun)} / ${formatNumber(this.gameState.totalMiraclesCollected)}`
      );
    }

    if (this.statRushTimeValEl) {
      const bestTime = this.gameState.bestBossRushTimeSec;
      setText(
        this.statRushTimeValEl,
        typeof bestTime === 'number' ? `${formatFixed(bestTime, 1)}s` : t('stats.noRecord')
      );
    }

    if (this.statRushParriesValEl) {
      const bestParries = this.gameState.bestBossRushParries;
      setText(
        this.statRushParriesValEl,
        bestParries > 0 ? formatNumber(bestParries) : t('stats.noRecord')
      );
    }
  }
}
