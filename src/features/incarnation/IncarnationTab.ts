import { GameStateManager } from '../../core/GameState.js';
import { AudioManager } from '../../systems/audio.js';
import { NotificationManager } from '../../systems/notifications.js';
import {
  INCARNATION_STAGES,
  BLESSING_SECONDS_PER_PRESS,
  getIncarnationStageName,
} from '../../config/incarnation.js';
import { formatNumber } from '../../systems/calculations.js';
import { IncarnationAltar } from './IncarnationAltar.js';
import { setText } from '../../ui/dom.js';
import { AutomationToggle } from '../../ui/AutomationToggle.js';
import { events, GameEvents } from '../../core/EventBus.js';
import { t } from '../../i18n/index.js';

export interface IncarnationTabOptions {
  gameState: GameStateManager;
  audio: AudioManager;
  triggerHaptic: (pattern: number | number[]) => void;
  notifications: NotificationManager;
  spawnFloatingText?: (x: number, y: number, text: string) => void;
  onIncarnationEvolved?: (newStage: number) => void;
  onPreferenceChanged?: () => void;
}

export class IncarnationTab {
  private options: IncarnationTabOptions;
  public altar: IncarnationAltar | null = null;
  private incarnationAutomation: AutomationToggle;

  // DOM Elements
  private stageBadgeEl: HTMLElement | null = null;
  private stageEffectEl: HTMLElement | null = null;
  private rateBadgeEl: HTMLElement | null = null;
  private btnUpgradeEl: HTMLButtonElement | null = null;
  private upgradeTitleEl: HTMLElement | null = null;
  private upgradeBenefitEl: HTMLElement | null = null;
  private upgradeCostValEl: HTMLElement | null = null;

  // Blessing 2x Elements
  private blessingPanelEl: HTMLElement | null = null;
  private blessingStatusEl: HTMLElement | null = null;
  private blessingFillEl: HTMLElement | null = null;
  private lastBlessingWidth: string = '';

  constructor(options: IncarnationTabOptions) {
    this.options = options;
    this.incarnationAutomation = new AutomationToggle('auto-incarnation', {
      isUnlocked: () => options.gameState.hasGnoseUpgrade('gn_bencao_eterna'),
      isEnabled: () => options.gameState.autoIncarnationEnabled,
      setEnabled: enabled => {
        options.gameState.autoIncarnationEnabled = enabled;
        options.onPreferenceChanged?.();
      },
    });
    this.initElements();
    this.bindEvents();
  }

  private initElements(): void {
    const altarContainer = document.getElementById('incarnation-altar-container');
    if (altarContainer) {
      this.altar = new IncarnationAltar('incarnation-altar-container', {
        triggerHaptic: this.options.triggerHaptic,
        onAltarClick: (e?: MouseEvent) => {
          this.handleAltarClick(e);
        }
      });
      this.altar.setStage(this.options.gameState.incarnationStage, true);
    }

    this.stageBadgeEl = document.getElementById('incarnation-stage-badge');
    this.stageEffectEl = document.getElementById('incarnation-stage-effect');
    this.rateBadgeEl = document.getElementById('incarnation-rate-badge');
    this.btnUpgradeEl = document.getElementById('btn-upgrade-incarnation') as HTMLButtonElement | null;
    this.upgradeTitleEl = document.getElementById('incarnation-upgrade-title');
    this.upgradeBenefitEl = document.getElementById('incarnation-upgrade-benefit');
    this.upgradeCostValEl = document.getElementById('incarnation-cost-val');

    this.blessingPanelEl = document.getElementById('incarnation-blessing-panel');
    this.blessingStatusEl = document.getElementById('incarnation-blessing-status');
    this.blessingFillEl = document.getElementById('incarnation-blessing-fill');
  }

  private bindEvents(): void {
    this.btnUpgradeEl?.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      this.upgradeIncarnation();
    });
  }

  public handleAltarClick(e?: MouseEvent): void {
    this.options.audio.playTone(660, 'sine', 0.12);
    this.options.triggerHaptic(12);

    this.options.gameState.addIncarnationBoost(BLESSING_SECONDS_PER_PRESS);
    events.emit(GameEvents.STATE_CHANGED);

    let clientX = e?.clientX;
    let clientY = e?.clientY;
    if (!clientX || !clientY) {
      const rect = document.getElementById('incarnation-altar-container')?.getBoundingClientRect();
      clientX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      clientY = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;
    }

    if (this.options.spawnFloatingText) {
      this.options.spawnFloatingText(
        clientX,
        clientY,
        t('core.incarnation.floatingBlessing', { seconds: BLESSING_SECONDS_PER_PRESS })
      );
    }

    this.updateBlessingBar();
  }

  public updateBlessingBar(): void {
    const boostSec = this.options.gameState.incarnationBoostTimer;
    const eternalBlessing = this.options.gameState.hasGnoseUpgrade('gn_bencao_eterna') &&
      this.options.gameState.isIncarnationUnlocked();
    this.altar?.setBlessingActive(boostSec > 0 || eternalBlessing);
    if (!this.blessingFillEl || !this.blessingStatusEl) return;
    if (this.blessingStatusEl.hidden !== eternalBlessing) {
      this.blessingStatusEl.hidden = eternalBlessing;
    }
    if (eternalBlessing) {
      setText(this.blessingStatusEl, '');
      if (this.lastBlessingWidth !== '100%') {
        this.lastBlessingWidth = '100%';
        this.blessingFillEl.style.width = '100%';
      }
      if (this.blessingPanelEl && !this.blessingPanelEl.classList.contains('active')) {
        this.blessingPanelEl.classList.add('active');
      }
      return;
    }
    const maxCap = this.options.gameState.getMaxIncarnationBoost();
    const percent = Math.min(100, Math.max(0, (boostSec / maxCap) * 100));
    const width = `${percent.toFixed(1)}%`;

    if (this.lastBlessingWidth !== width) {
      this.lastBlessingWidth = width;
      this.blessingFillEl.style.width = width;
    }

    const isActive = boostSec > 0;
    setText(
      this.blessingStatusEl,
      isActive
        ? t('core.incarnation.blessingActive', { current: Math.ceil(boostSec), max: maxCap })
        : t('core.incarnation.blessingInactive')
    );
    if (this.blessingPanelEl && this.blessingPanelEl.classList.contains('active') !== isActive) {
      this.blessingPanelEl.classList.toggle('active', isActive);
    }
  }

  public upgradeIncarnation(): void {
    const nextStage = INCARNATION_STAGES.find((s) => s.stage === this.options.gameState.incarnationStage + 1);
    if (!nextStage) return;

    const success = this.options.gameState.upgradeIncarnation();
    if (success) {
      this.options.triggerHaptic([20, 30, 40]);
      this.options.audio.playChime();
      this.altar?.evolveToStage(nextStage.stage);
      const stageName = getIncarnationStageName(nextStage.stage);
      const stageMult = formatNumber(this.options.gameState.getIncarnationStageMultiplier(nextStage.stage));
      this.options.notifications.showCustomPopup(
        t('core.incarnation.evolvePopupTitle'),
        t('core.incarnation.evolvePopupDesc', { name: stageName, mult: stageMult }),
        'crown',
        t('core.incarnation.evolvePopupBadge')
      );
      this.updateUI();
      this.options.onIncarnationEvolved?.(this.options.gameState.incarnationStage);
    }
  }

  public updateUI(): void {
    this.incarnationAutomation.update();
    const stage = this.options.gameState.incarnationStage;
    const currentStage = INCARNATION_STAGES.find((s) => s.stage === stage);
    const nextStage = INCARNATION_STAGES.find((s) => s.stage === stage + 1);

    if (this.altar) {
      if (this.altar.getCurrentStage() !== stage) this.altar.setStage(stage, true);
      else this.altar.refreshLocale();
    }

    setText(
      this.stageBadgeEl,
      currentStage ? getIncarnationStageName(currentStage.stage) : t('core.incarnation.fallbackName')
    );
    setText(
      this.stageEffectEl,
      currentStage
        ? t('core.incarnation.stageEffect', { mult: formatNumber(this.options.gameState.getIncarnationStageMultiplier()) })
        : ''
    );
    const incFollowerMult = this.options.gameState.getEffectiveIncarnationFollowerMultiplier();
    setText(this.rateBadgeEl, `x${formatNumber(incFollowerMult)}`);

    if (this.btnUpgradeEl && this.upgradeTitleEl && this.upgradeCostValEl) {
      if (nextStage) {
        const stageCost = this.options.gameState.getIncarnationStageCost(nextStage);
        setText(this.upgradeTitleEl, t('core.incarnation.evolve'));
        if (this.upgradeBenefitEl) {
          const mult = formatNumber(this.options.gameState.getIncarnationStageMultiplier(nextStage.stage));
          setText(
            this.upgradeBenefitEl,
            nextStage.stage === 5
              ? t('core.incarnation.nextBenefitSolar', { mult })
              : t('core.incarnation.nextBenefit', { mult })
          );
          if (this.upgradeBenefitEl.style.display !== 'block') this.upgradeBenefitEl.style.display = 'block';
        }
        setText(this.upgradeCostValEl, t('core.common.faithCost', { amount: formatNumber(stageCost) }));
        const disabled = !this.options.gameState.canAccessIncarnationStage(nextStage.stage) || this.options.gameState.faithPoints < stageCost;
        if (this.btnUpgradeEl.disabled !== disabled) this.btnUpgradeEl.disabled = disabled;
      } else {
        setText(this.upgradeTitleEl, t('core.incarnation.maxTitle'));
        if (this.upgradeBenefitEl) {
          setText(this.upgradeBenefitEl, t('core.incarnation.maxBenefit'));
          if (this.upgradeBenefitEl.style.display !== 'block') this.upgradeBenefitEl.style.display = 'block';
        }
        setText(this.upgradeCostValEl, t('core.incarnation.maxCost'));
        if (!this.btnUpgradeEl.disabled) this.btnUpgradeEl.disabled = true;
      }
    }

    this.updateBlessingBar();
  }

  public updateUpgradeButtonState(): void {
    if (!this.btnUpgradeEl) return;
    const nextStage = INCARNATION_STAGES.find((s) => s.stage === this.options.gameState.incarnationStage + 1);
    if (nextStage) {
      const stageCost = this.options.gameState.getIncarnationStageCost(nextStage);
      this.btnUpgradeEl.disabled = !this.options.gameState.canAccessIncarnationStage(nextStage.stage) || this.options.gameState.faithPoints < stageCost;
    }
  }

  public updateRealtime(): void {
    if (this.rateBadgeEl) {
      const incFollowerMult = this.options.gameState.getEffectiveIncarnationFollowerMultiplier();
      setText(this.rateBadgeEl, `x${formatNumber(incFollowerMult)}`);
    }
    this.updateUpgradeButtonState();
    this.updateBlessingBar();
  }
}
