import { AutomationToggle } from '../../ui/AutomationToggle.js';
import { setText } from '../../ui/dom.js';
import { icon } from '../../ui/icons.js';
import { GameStateManager } from '../../core/GameState.js';
import { AudioManager } from '../../systems/audio.js';
import { calculateHadesHeraldMultiplier } from '../../config/heralds.js';
import { FollowersArena } from './FollowersArena.js';
import { t } from '../../i18n/index.js';
import {
  formatNumber,
  calculateMaxAffordableFollowers
} from '../../systems/calculations.js';

export interface FollowersTabOptions {
  gameState: GameStateManager;
  audio: AudioManager;
  triggerHaptic: (pattern: number | number[]) => void;
  spawnFloatingText: (x: number, y: number, text: string) => void;
  onFollowersChanged?: () => void;
  grantMiracle: (clientX: number, clientY: number) => number;
  onPreferenceChanged?: () => void;
}

export class FollowersTab {
  private options: FollowersTabOptions;
  public arena: FollowersArena | null = null;
  private automation: AutomationToggle;

  private totalCountEl: HTMLElement | null = null;
  private rateBadgeEl: HTMLElement | null = null;
  private hadesTributeEl: HTMLElement | null = null;
  private hadesTributeTextEl: HTMLElement | null = null;
  private btnConvertOneEl: HTMLButtonElement | null = null;
  private convertOneCostValEl: HTMLElement | null = null;
  private convertOneBenefitEl: HTMLElement | null = null;
  private btnConvertMaxEl: HTMLButtonElement | null = null;
  private convertMaxTitleEl: HTMLElement | null = null;
  private convertMaxSubEl: HTMLElement | null = null;
  private convertMaxCostLabelEl: HTMLElement | null = null;
  private convertMaxCostValEl: HTMLElement | null = null;

  constructor(options: FollowersTabOptions) {
    this.options = options;
    this.automation = new AutomationToggle('auto-followers', {
      isUnlocked: () => options.gameState.hasGnoseUpgrade('gn_automation'),
      isEnabled: () => options.gameState.autoFollowersEnabled,
      setEnabled: enabled => {
        options.gameState.autoFollowersEnabled = enabled;
        options.onPreferenceChanged?.();
      },
    });
    this.initElements();
    this.bindEvents();
  }

  private initElements(): void {
    const canvas = document.getElementById('followers-walk-canvas') as HTMLCanvasElement | null;
    if (canvas) {
      this.arena = new FollowersArena('followers-walk-canvas');
      this.arena.setMiraclePolicy(
        () => this.options.gameState.areMiraclesUnlocked(),
        () => this.options.gameState.areMiraclesAutoCollected()
      );
      this.arena.setOnClickCallback((_clientX, _clientY) => {
        this.options.audio.init();
        this.options.triggerHaptic(6);
        this.options.audio.playTone(480, 'triangle', 0.08);
      });
      this.arena.setOnMiracleClickCallback((clientX, clientY) => {
        this.options.grantMiracle(clientX, clientY);
      });
    }

    this.totalCountEl = document.getElementById('followers-total-count');
    this.rateBadgeEl = document.getElementById('followers-rate-badge');
    this.btnConvertOneEl = document.getElementById('btn-convert-one') as HTMLButtonElement | null;
    this.convertOneCostValEl = document.getElementById('convert-one-cost-val');
    this.convertOneBenefitEl = document.getElementById('convert-one-benefit');
    this.btnConvertMaxEl = document.getElementById('btn-convert-max') as HTMLButtonElement | null;
    this.convertMaxTitleEl = document.getElementById('convert-max-title');
    this.convertMaxSubEl = document.getElementById('convert-max-sub');
    this.convertMaxCostLabelEl = document.getElementById('convert-max-cost-label');
    this.convertMaxCostValEl = document.getElementById('convert-max-cost-val');

    const existingBadge = document.getElementById('followers-hades-tribute');
    if (existingBadge) {
      this.hadesTributeEl = existingBadge;
      this.hadesTributeTextEl = existingBadge.querySelector('.followers-hades-tribute-text');
    } else {
      const followersHeader =
        document.querySelector('#card-followers .followers-tab-header') ??
        this.totalCountEl?.closest('.followers-tab-header');
      if (followersHeader?.parentElement) {
        const badge = document.createElement('div');
        badge.id = 'followers-hades-tribute';
        badge.className = 'followers-hades-tribute';
        badge.hidden = true;
        badge.innerHTML = `<span class="followers-hades-tribute-icon" aria-hidden="true">${icon('warning')}</span><span class="followers-hades-tribute-text"></span>`;
        followersHeader.insertAdjacentElement('afterend', badge);
        this.hadesTributeEl = badge;
        this.hadesTributeTextEl = badge.querySelector('.followers-hades-tribute-text');
      }
    }
  }

  private bindEvents(): void {
    this.btnConvertOneEl?.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      this.buyOneFollower();
    });

    this.btnConvertMaxEl?.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      this.buyMaxFollowers();
    });
  }

  public buyOneFollower(): void {
    const devotee = this.options.gameState.followers[0];
    if (!devotee) return;

    const success = this.options.gameState.buyOneFollower(0);
    if (success) {
      this.options.triggerHaptic(12);
      this.options.audio.playTone(640, 'triangle', 0.15);
      this.arena?.onFollowersAdded(1);
      this.updateUI();
      this.options.onFollowersChanged?.();
    } else {
      this.options.audio.playTone(180, 'sawtooth', 0.1);
    }
  }

  public buyMaxFollowers(): void {
    const devotee = this.options.gameState.followers[0];
    if (!devotee) return;
    if (!this.options.gameState.isConvertMaxUnlocked()) return;

    const result = this.options.gameState.buyMaxFollowers(0);
    if (result.success && result.count > 0) {
      this.options.triggerHaptic([15, 20, 25]);
      this.options.audio.playTone(720, 'triangle', 0.25);
      this.arena?.onFollowersAdded(result.count);
      this.updateUI();
      this.options.spawnFloatingText(
        window.innerWidth / 3,
        window.innerHeight / 2,
        t('core.followers.floatingBulk', { count: formatNumber(result.count) })
      );
      this.options.onFollowersChanged?.();
    } else {
      this.options.audio.playTone(180, 'sawtooth', 0.1);
    }
  }

  public updateUI(): void {
    this.automation.update();
    const gs = this.options.gameState;
    const devotee = gs.followers[0];
    if (!devotee) return;

    const totalCount = gs.getTotalFollowersCount();
    const followerOutput = gs.getFaithPerSecond();
    const ratePerFollower = gs.getFollowerPurchaseFaithGain(1);
    const recruitmentBlocked = gs.isFollowerRecruitmentBlockedByHerald();

    if (this.totalCountEl) {
      setText(this.totalCountEl, formatNumber(totalCount));
    }
    if (this.rateBadgeEl) {
      setText(this.rateBadgeEl, t('core.common.faithPerSec', { rate: formatNumber(followerOutput) }));
    }
    if (this.convertOneBenefitEl) {
      setText(
        this.convertOneBenefitEl,
        recruitmentBlocked
          ? t('core.followers.drainedSub')
          : t('core.common.faithPerSec', { rate: formatNumber(ratePerFollower) })
      );
    }

    if (this.hadesTributeEl) {
      const showHades = gs.activeHerald?.id === 'hades' || gs.sacrificedFollowersThisRun > 0;
      if (this.hadesTributeEl.hidden !== !showHades) {
        this.hadesTributeEl.hidden = !showHades;
      }
      if (showHades) {
        const sacrificed = gs.sacrificedFollowersThisRun;
        const mult = calculateHadesHeraldMultiplier(sacrificed);
        setText(
          this.hadesTributeTextEl,
          t('core.followers.hadesTributeBadge', {
            sacrificed: formatNumber(sacrificed),
            mult: formatNumber(mult),
          })
        );
      }
    }

    const costOne = gs.getItemCost(devotee);
    if (this.convertOneCostValEl) {
      setText(
        this.convertOneCostValEl,
        recruitmentBlocked
          ? t('core.followers.drainedByDemiurge')
          : t('core.common.faithCost', { amount: formatNumber(costOne) })
      );
    }
    if (this.btnConvertOneEl) {
      const disableOne = recruitmentBlocked || gs.faithPoints < costOne;
      if (this.btnConvertOneEl.disabled !== disableOne) this.btnConvertOneEl.disabled = disableOne;
      this.btnConvertOneEl.classList.toggle('is-herald-drained', recruitmentBlocked);
    }

    // Max Button Unlock (At 25 faithful or Memória Hermética Gnose upgrade)
    if (
      this.btnConvertMaxEl &&
      this.convertMaxTitleEl &&
      this.convertMaxSubEl &&
      this.convertMaxCostLabelEl &&
      this.convertMaxCostValEl
    ) {
      this.btnConvertMaxEl.classList.toggle('is-herald-drained', recruitmentBlocked);
      if (recruitmentBlocked) {
        if (!this.btnConvertMaxEl.disabled) this.btnConvertMaxEl.disabled = true;
        setText(this.convertMaxTitleEl, t('core.followers.drainedByDemiurge'));
        setText(this.convertMaxSubEl, t('core.followers.drainedSub'));
        setText(this.convertMaxCostLabelEl, t('core.followers.drainedByDemiurge'));
        setText(this.convertMaxCostValEl, '');
      } else if (!gs.isConvertMaxUnlocked()) {
        if (!this.btnConvertMaxEl.classList.contains('locked')) this.btnConvertMaxEl.classList.add('locked');
        if (!this.btnConvertMaxEl.disabled) this.btnConvertMaxEl.disabled = true;
        setText(this.convertMaxTitleEl, t('core.followers.convertMaxCount', { count: '0' }));
        setText(this.convertMaxSubEl, t('core.followers.unlockAt', { current: formatNumber(totalCount), target: 25 }));
        setText(this.convertMaxCostLabelEl, t('core.followers.locked'));
        setText(this.convertMaxCostValEl, '');
      } else {
        if (this.btnConvertMaxEl.classList.contains('locked')) this.btnConvertMaxEl.classList.remove('locked');
        const discount = gs.getDevoteeCostDiscount();
        const mult = gs.getDevoteeBaseMultiplier();
        const { count: maxCount, totalCost } = calculateMaxAffordableFollowers(
          devotee,
          gs.faithPoints,
          discount,
          mult,
          gs.sacrificedFollowersThisRun
        );
        const extraRate = gs.getFollowerPurchaseFaithGain(maxCount);

        if (maxCount > 0) {
          if (this.btnConvertMaxEl.disabled) this.btnConvertMaxEl.disabled = false;
          setText(this.convertMaxTitleEl, t('core.followers.convertMaxCount', { count: formatNumber(maxCount) }));
          setText(this.convertMaxSubEl, t('core.common.faithPerSec', { rate: formatNumber(extraRate) }));
          setText(this.convertMaxCostLabelEl, t('core.common.costLabel'));
          setText(this.convertMaxCostValEl, t('core.common.faithCost', { amount: formatNumber(totalCost) }));
        } else {
          if (!this.btnConvertMaxEl.disabled) this.btnConvertMaxEl.disabled = true;
          setText(this.convertMaxTitleEl, t('core.followers.convertMaxCount', { count: '0' }));
          setText(this.convertMaxSubEl, t('core.common.faithPerSec', { rate: '0' }));
          setText(this.convertMaxCostLabelEl, t('core.common.costLabel'));
          setText(this.convertMaxCostValEl, t('core.common.faithCost', { amount: formatNumber(costOne) }));
        }
      }
    }

    this.arena?.syncFollowerCount(totalCount);
  }

  public updateRealtime(): void {
    const devotee = this.options.gameState.followers[0];
    if (!devotee) return;
    const followerOutput = this.options.gameState.getFaithPerSecond();

    if (this.rateBadgeEl) {
      setText(this.rateBadgeEl, t('core.common.faithPerSec', { rate: formatNumber(followerOutput) }));
    }
    if (this.convertOneBenefitEl) {
      const ratePerFollower = this.options.gameState.getFollowerPurchaseFaithGain(1);
      setText(this.convertOneBenefitEl, t('core.common.faithPerSec', { rate: formatNumber(ratePerFollower) }));
    }
  }

  public pause(): void {
    this.arena?.pause();
  }

  public resume(): void {
    this.arena?.resume();
  }

  public resize(): void {
    this.arena?.resize();
  }

  public syncFollowerCount(count: number): void {
    this.arena?.syncFollowerCount(count);
  }

  public triggerMiraclePlea(): void {
    this.arena?.triggerMiraclePlea();
  }
}
