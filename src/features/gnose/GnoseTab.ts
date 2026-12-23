import { GameStateManager } from '../../core/GameState.js';
import { events, GameEvents } from '../../core/EventBus.js';
import { AudioManager } from '../../systems/audio.js';
import { NotificationManager } from '../../systems/notifications.js';
import {
  getGnoseTierLabel,
  getGnoseUpgradeEffectText,
  getGnoseUpgradeName,
  GNOSE_UPGRADES,
  GNOSE_MIN_FAITH_REQ,
} from '../../config/gnose.js';
import {
  BOSS_DAMAGE_READINESS_THRESHOLD,
  BOSS_DEFENSE_READINESS_THRESHOLD,
  getBossName,
  GNOSE_BOSSES,
} from '../../config/bosses.js';
import {
  calculateFaithForNextGnose,
  calculateTotalGnoseMultiplier,
  formatNumber,
} from '../../systems/calculations.js';
import { formatFixed } from '../../systems/numberFormat.js';
import { formatInteger } from '../../i18n/format.js';
import { getLocale, t } from '../../i18n/index.js';
import { cultDialog } from '../../ui/CultDialog.js';
import { BossBattleModal, type BattleCameraTarget } from './BossBattleModal.js';
import {
  HeraldModal,
  formatActiveHeraldDetail,
  getHeraldEpithet,
  getHeraldName,
  getHeraldSymbol,
} from './HeraldModal.js';
import type { BossCombatBreakdown, GnoseUpgrade } from '../../types.js';
import { icon, iconOrText } from '../../ui/icons.js';
import { setHudSectionVisibility, setText } from '../../ui/dom.js';

export interface GnoseTabOptions {
  gameState: GameStateManager;
  audio: AudioManager;
  notifications: NotificationManager;
  spawnFloatingText: (x: number, y: number, text: string, small?: boolean) => void;
  onGnoseReset?: () => void;
  onUpgradePurchased?: (upg: GnoseUpgrade) => void;
  onBossDefeated?: () => void;
  onBattleCamera?: (target: BattleCameraTarget, elapsedSec: number) => void;
  onPreferenceChanged?: () => void;
}

function joinList(items: string[]): string {
  if (items.length < 2) return items.join('');
  if (items.length === 2) return t('gnose.list.joinTwo', { a: items[0], b: items[1] });
  return t('gnose.list.joinMany', {
    head: items.slice(0, -1).join(', '),
    last: items[items.length - 1],
  });
}

export function ascensionHint(faith: number, gainExponent: number): string {
  if (faith < GNOSE_MIN_FAITH_REQ) {
    return t('gnose.hint.first', {
      req: formatNumber(GNOSE_MIN_FAITH_REQ),
      current: formatNumber(faith),
    });
  }
  const nextFaith = calculateFaithForNextGnose(faith, gainExponent);
  const missing = Math.max(0, nextFaith - faith);
  if (formatNumber(nextFaith) === formatNumber(faith)) {
    return t('gnose.hint.nextSame', {
      missing: formatNumber(missing),
      target: formatNumber(nextFaith, 4),
    });
  }
  return t('gnose.hint.next', {
    target: formatNumber(nextFaith),
    missing: formatNumber(missing),
  });
}

export function requiredGnoseForReadiness(
  bossId: string,
  readinessGnose: number,
  targetReadiness: number
): number {
  const base = bossId === 'boss_anubis' ? BOSS_DAMAGE_READINESS_THRESHOLD : 0;
  if (targetReadiness <= base) return 0;
  const ratio = (targetReadiness - base) / (1 - base);
  return Math.max(0, Math.ceil(Math.expm1(ratio * Math.log1p(readinessGnose)) - 1e-9));
}

function formatGnoseThreshold(gnose: number): string {
  return gnose < 10_000 ? formatInteger(gnose) : formatNumber(gnose);
}

const TIER_REWARD_KEYS: Record<1 | 2 | 3 | 4, { goal: 'gnose.tierReward.1.goal' | 'gnose.tierReward.2.goal' | 'gnose.tierReward.3.goal' | 'gnose.tierReward.4.goal'; active: 'gnose.tierReward.1.active' | 'gnose.tierReward.2.active' | 'gnose.tierReward.3.active' | 'gnose.tierReward.4.active' }> = {
  1: { goal: 'gnose.tierReward.1.goal', active: 'gnose.tierReward.1.active' },
  2: { goal: 'gnose.tierReward.2.goal', active: 'gnose.tierReward.2.active' },
  3: { goal: 'gnose.tierReward.3.goal', active: 'gnose.tierReward.3.active' },
  4: { goal: 'gnose.tierReward.4.goal', active: 'gnose.tierReward.4.active' },
};

export type BossReadinessTier = 'blocked' | 'hard' | 'ready';

export function bossReadinessTier(breakdown: BossCombatBreakdown): BossReadinessTier {
  if (!breakdown.canDamageBoss) return 'blocked';
  if (!breakdown.canWithstandBoss) return 'hard';
  return 'ready';
}

export function bossReadinessBadgeText(breakdown: BossCombatBreakdown): string {
  const pct = Math.round(breakdown.cultReadiness * 100);
  const tier = bossReadinessTier(breakdown);
  if (tier === 'blocked') return t('gnose.readiness.badge.blocked', { pct });
  if (tier === 'hard') return t('gnose.readiness.badge.hard', { pct });
  return t('gnose.readiness.badge.ready', { pct });
}

export function readinessLine(breakdown: BossCombatBreakdown, bossId?: string): string {
  const resolvedBossId = bossId ?? (breakdown.readinessGnose <= 4 ? 'boss_anubis' : '');
  const pct = Math.round(breakdown.cultReadiness * 100);
  const tier = bossReadinessTier(breakdown);
  const min60 = requiredGnoseForReadiness(resolvedBossId, breakdown.readinessGnose, BOSS_DAMAGE_READINESS_THRESHOLD);
  const rec80 = requiredGnoseForReadiness(resolvedBossId, breakdown.readinessGnose, BOSS_DEFENSE_READINESS_THRESHOLD);
  const status = tier === 'blocked'
    ? t('gnose.readiness.status.blocked', { min60: formatGnoseThreshold(min60) })
    : tier === 'hard'
      ? t('gnose.readiness.status.hard')
      : t('gnose.readiness.status.ready');
  const curseTip = resolvedBossId && resolvedBossId !== 'boss_anubis'
    ? t('gnose.readiness.curseTip')
    : '';
  return t('gnose.readiness.line', {
    pct,
    totalGnosis: formatNumber(breakdown.totalGnoseEarned),
    status,
    rec80: formatGnoseThreshold(rec80),
    max100: formatNumber(breakdown.readinessGnose),
    curseTip,
  });
}

export function guardianRequirement(tier: number, canChallenge: boolean, previousTierOwned: number): string {
  if (tier === 1 && !canChallenge) return t('gnose.guardianReq.sealAnubis');
  if (canChallenge) return t('gnose.guardianReq.ready');
  const previousTier = tier - 1;
  const label = previousTier === 1 ? 'I' : previousTier === 2 ? 'II' : 'III';
  return t('gnose.guardianReq.needPrevNode', {
    tier: label,
    owned: Math.min(1, previousTierOwned),
  });
}

export function ascensionSummary(gs: GameStateManager): string {
  const keepRelics = gs.hasGnoseUpgrade('gn_keep_relics');
  const keepEncarnacao = gs.hasGnoseUpgrade('gn_memoria_selos');
  const lost = [
    t('gnose.ascension.lost.faith'),
    t('gnose.ascension.lost.faithful'),
    t('gnose.ascension.lost.fervor'),
    t('gnose.ascension.lost.rites'),
    t('gnose.ascension.lost.incarnationStages'),
    t('gnose.ascension.lost.fragments'),
    ...(keepRelics
      ? [t('gnose.ascension.lost.partialRelics', { pct: formatNumber(100 - gs.getEternalRelicRetention() * 100) })]
      : [t('gnose.ascension.lost.relics')]),
    t('gnose.ascension.lost.seals'),
  ];
  const kept = [
    t('gnose.ascension.kept.gnosis'),
    t('gnose.ascension.kept.treeNodes'),
    t('gnose.ascension.kept.defeatedGuardians'),
    t('gnose.ascension.kept.achievements'),
    ...(keepRelics
      ? [t('gnose.ascension.kept.eternalRelics', { pct: formatNumber(gs.getEternalRelicRetention() * 100) })]
      : []),
    ...(keepEncarnacao ? [t('gnose.ascension.kept.incarnationSeal')] : []),
  ];
  return t('gnose.ascension.summary', {
    amount: formatNumber(gs.getGnoseToGet()),
    lost: joinList(lost),
    kept: joinList(kept),
  });
}

export class GnoseTab {
  private options: GnoseTabOptions;
  public bossBattleModal: BossBattleModal;
  public heraldModal: HeraldModal;

  private hudDividerEl: HTMLElement | null = null;
  private hudItemEl: HTMLElement | null = null;

  private btnGnoseResetEl: HTMLButtonElement | null = null;
  private gnoseToGetEl: HTMLElement | null = null;
  private gnoseReqHintEl: HTMLElement | null = null;
  private gnoseAvailableValEl: HTMLElement | null = null;
  private gnoseBalanceValEl: HTMLElement | null = null;
  private gnosePassiveMultValEl: HTMLElement | null = null;
  private gnoseProductionHintEl: HTMLElement | null = null;

  private confirmToggleEl: HTMLInputElement | null = null;
  private skipProcessionToggleEl: HTMLInputElement | null = null;
  private pendingChallengeDialog = false;
  private treeContainerEl: HTMLElement | null = null;
  private lastRenderedCurseSig = '';
  private lastRenderedPantheonSig = '';
  private pantheonDetailEl: HTMLElement | null = null;
  private pantheonRecordsEl: HTMLElement | null = null;
  private pantheonRushBtnEl: HTMLButtonElement | null = null;
  private pantheonConsecrateBtnEl: HTMLButtonElement | null = null;
  private nodeEls = new Map<string, HTMLButtonElement>();
  private sealRefs: Array<{
    boss: (typeof GNOSE_BOSSES)[number];
    btn: HTMLButtonElement;
    pillEl: HTMLElement | null;
    reqEl: HTMLElement | null;
    readinessEl: HTMLElement | null;
  }> = [];

  constructor(options: GnoseTabOptions) {
    this.options = options;
    this.heraldModal = new HeraldModal({
      gameState: options.gameState,
      audio: options.audio,
      notifications: options.notifications,
      onHeraldChanged: () => {
        this.renderTree();
        this.updateUI();
        this.options.onPreferenceChanged?.();
      },
    });
    this.bossBattleModal = new BossBattleModal({
      gameState: options.gameState,
      audio: options.audio,
      notifications: options.notifications,
      spawnFloatingText: options.spawnFloatingText,
      onCameraFrame: options.onBattleCamera,
      onBattleEnded: (_boss, victory) => {
        this.renderTree();
        this.updateUI();
        this.options.onUpgradePurchased?.(GNOSE_UPGRADES[0]);
        if (victory) this.options.onBossDefeated?.();
      },
      onBossRushCompleted: () => {
        this.renderTree();
        this.updateUI();
        this.options.onPreferenceChanged?.();
        this.heraldModal.open();
      },
    });
    this.initElements();
    this.bindEvents();
    events.on(GameEvents.LOCALE_CHANGED, () => {
      this.heraldModal.refreshLocale();
      this.renderTree();
      this.updateUI();
    });
  }

  private initElements(): void {
    this.hudDividerEl = document.getElementById('hud-gnose-divider');
    this.hudItemEl = document.getElementById('hud-gnose-item');

    this.btnGnoseResetEl = document.getElementById('btn-gnose-reset') as HTMLButtonElement | null;
    this.gnoseToGetEl = document.getElementById('gnose-to-get');
    this.gnoseReqHintEl = document.getElementById('gnose-req-hint');
    this.gnoseAvailableValEl = document.getElementById('gnose-available-val');
    this.gnoseBalanceValEl = document.getElementById('gnose-balance-val');
    this.gnosePassiveMultValEl = document.getElementById('gnose-passive-mult-val');
    this.gnoseProductionHintEl = document.getElementById('gnose-production-hint');

    this.confirmToggleEl = document.getElementById('gnose-confirm-toggle') as HTMLInputElement | null;
    this.skipProcessionToggleEl = document.getElementById('gnose-skip-procession-toggle') as HTMLInputElement | null;
    this.treeContainerEl = document.getElementById('gnose-upgrades-tree');
  }

  private bindEvents(): void {
    this.btnGnoseResetEl?.addEventListener('click', (e) => {
      if (!e.isTrusted) return;
      void this.handleResetClick();
    });

    this.confirmToggleEl?.addEventListener('change', () => {
      this.options.gameState.confirmGnoseReset = !!this.confirmToggleEl?.checked;
      this.options.onPreferenceChanged?.();
    });

    this.skipProcessionToggleEl?.addEventListener('change', () => {
      this.options.gameState.skipBossProcession = !!this.skipProcessionToggleEl?.checked;
      events.emit(GameEvents.STATE_CHANGED);
      this.options.onPreferenceChanged?.();
    });
  }

  private async challengeBoss(bossId: string, options?: { isRematch?: boolean }): Promise<void> {
    if (this.pendingChallengeDialog) return;
    const gs = this.options.gameState;
    const boss = GNOSE_BOSSES.find((b) => b.id === bossId);
    const breakdown = gs.getBossCombatBreakdown(bossId);

    if (boss && !breakdown.canWithstandBoss) {
      this.pendingChallengeDialog = true;
      try {
        const pct = Math.round(breakdown.cultReadiness * 100);
        const min60 = requiredGnoseForReadiness(boss.id, breakdown.readinessGnose, BOSS_DAMAGE_READINESS_THRESHOLD);
        const rec80 = requiredGnoseForReadiness(boss.id, breakdown.readinessGnose, BOSS_DEFENSE_READINESS_THRESHOLD);
        const curseWarning = boss.id !== 'boss_anubis'
          ? t('gnose.challengeWarn.curseWarning')
          : '';
        const title = !breakdown.canDamageBoss
          ? t('gnose.challengeWarn.titleBlocked', { pct })
          : t('gnose.challengeWarn.titleHard', { pct });
        const params = {
          boss: getBossName(boss.id),
          pct,
          min60: formatGnoseThreshold(min60),
          rec80: formatGnoseThreshold(rec80),
          max100: formatNumber(breakdown.readinessGnose),
          curseWarning,
        };
        const message = !breakdown.canDamageBoss
          ? t('gnose.challengeWarn.msgBlocked', params)
          : t('gnose.challengeWarn.msgHard', params);
        const confirmLabel = !breakdown.canDamageBoss
          ? t('gnose.challengeWarn.confirmBlocked')
          : t('gnose.challengeWarn.confirmHard');
        const confirmed = await cultDialog(title, message, confirmLabel, t('gnose.challengeWarn.cancel'));
        if (!confirmed) return;
      } finally {
        this.pendingChallengeDialog = false;
      }
    }

    this.bossBattleModal.openForBoss(bossId, options);
  }

  private previousTierOwned(tier: number): number {
    let count = 0;
    const prevTier = tier - 1;
    for (let i = 0; i < GNOSE_UPGRADES.length; i++) {
      const u = GNOSE_UPGRADES[i];
      if (u.tier === prevTier && this.options.gameState.hasGnoseUpgrade(u.id)) count++;
    }
    return count;
  }

  public async handleResetClick(): Promise<void> {
    const toGet = this.options.gameState.getGnoseToGet();
    if (toGet <= 0) {
      this.options.audio.playTone(180, 'sawtooth', 0.1);
      return;
    }

    if (this.options.gameState.confirmGnoseReset) {
      const confirmed = await cultDialog(
        t('gnose.ascension.dialogTitle'),
        () => ascensionSummary(this.options.gameState),
        t('gnose.ascension.dialogConfirm'),
        t('gnose.ascension.dialogCancel')
      );
      if (!confirmed) return;
      // Only the first Ascension needs the warning; the toggle can turn it back on.
      if (this.options.gameState.gnoseResets === 0) this.options.gameState.confirmGnoseReset = false;
    }

    this.executeGnoseReset();
  }

  public executeGnoseReset(): void {
    const result = this.options.gameState.performGnoseReset();
    if (result.success && result.gained > 0) {
      this.options.audio.playChime();
      this.options.spawnFloatingText(
        window.innerWidth / 2,
        window.innerHeight / 2,
        t('gnose.ascension.floatingGain', { amount: formatNumber(result.gained) })
      );
      this.updateUI();
      this.renderTree();
      this.options.onGnoseReset?.();
    }
  }

  public buyUpgrade(upg: GnoseUpgrade): void {
    const gs = this.options.gameState;
    if (!gs.isGnoseTierUnlocked(upg.tier)) {
      const guardian = gs.getBossForTier(upg.tier);
      if (guardian && gs.canChallengeBoss(guardian.id)) {
        void this.challengeBoss(guardian.id);
        return;
      }
      this.options.audio.playTone(180, 'sawtooth', 0.1);
      return;
    }

    const success = gs.buyGnoseUpgrade(upg.id);
    if (success) {
      this.options.audio.playTone(820, 'triangle', 0.22);
      this.updateUI();
      this.renderTree();
      this.options.onUpgradePurchased?.(upg);
    } else {
      this.options.audio.playTone(180, 'sawtooth', 0.1);
    }
  }

  public renderTree(): void {
    if (!this.treeContainerEl) return;
    this.treeContainerEl.innerHTML = '';
    this.nodeEls.clear();
    this.sealRefs.length = 0;

    const gs = this.options.gameState;
    const curseStacks = gs.getBossCurseStacks();
    const cleanseBoss = gs.getBossCurseCleanseBoss();
    this.lastRenderedCurseSig = `${getLocale()}:${curseStacks}:${gs.bossCurseBossId ?? ''}`;

    // Active curse banner (stacked when losing to Hades, Odin, Primordial Chaos, or Demiurge)
    const curseBanner = document.createElement('div');
    curseBanner.id = 'gnose-curse-banner';
    curseBanner.className = 'gnose-curse-banner';
    curseBanner.style.display = curseStacks > 0 ? 'flex' : 'none';
    if (curseStacks > 0) {
      const mods = gs.getBossCurseModifiers('boss_cronos');
      const dmgRedPct = Math.round(mods.damageReduction * 100);
      const extraDmgPct = Math.round(mods.extraDamageRatio * 100);
      const hitkillNote = curseStacks >= 5 ? t('gnose.curse.hitkillNote') : '';
      const purifyHtml = cleanseBoss
        ? `<button type="button" class="btn-purify-curse" data-cleanse-boss-id="${cleanseBoss.id}">${t('gnose.curse.purifyBtn', { boss: getBossName(cleanseBoss.id) })}</button>`
        : `<span class="gnose-curse-hint">${t('gnose.curse.purifyHint')}</span>`;
      curseBanner.innerHTML = `
        <span class="gnose-curse-summary">
          ${icon('warning')}
          <span class="gnose-curse-text">${t('gnose.curse.bannerHtml', { stacks: curseStacks, dmgRed: dmgRedPct, extraDmg: extraDmgPct, hitkillNote })}</span>
        </span>
        ${purifyHtml}
      `;
      const purifyBtn = curseBanner.querySelector<HTMLButtonElement>('.btn-purify-curse');
      purifyBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!e.isTrusted) return;
        const bossId = purifyBtn.getAttribute('data-cleanse-boss-id');
        if (bossId) this.bossBattleModal.openForBoss(bossId, { isRematch: true });
      });
    }
    this.treeContainerEl.appendChild(curseBanner);

    const tiersToRender: Array<1 | 2 | 3 | 4> = [1, 2, 3, 4];

    tiersToRender.forEach((tier) => {
      const tierSection = document.createElement('div');
      tierSection.className = 'gnose-tier-section';
      tierSection.dataset.tier = String(tier);

      const tierHeader = document.createElement('div');
      tierHeader.className = 'gnose-tier-header';
      const tierUpgrades = GNOSE_UPGRADES.filter((u) => u.tier === tier);
      const unlockedCount = tierUpgrades.filter((u) => gs.hasGnoseUpgrade(u.id)).length;

      let guardianBadgeHtml = '';
      let guardianSealHtml = '';
      const guardian = gs.getBossForTier(tier);
      if (guardian) {
        const guardianName = getBossName(guardian.id);
        const isTierOpen = gs.isGnoseTierUnlocked(tier);
        const canChallenge = gs.canChallengeBoss(guardian.id);
        if (isTierOpen) {
          const bestTime = gs.getBossBestTimeSec(guardian.id);
          const bestTimeTag = typeof bestTime === 'number'
            ? t('gnose.guardian.bestTimeTag', { time: formatFixed(bestTime, 1) })
            : '';
          const isCleanseTarget = cleanseBoss?.id === guardian.id && curseStacks > 0;
          const rematchLabel = isCleanseTarget
            ? t('gnose.guardian.purifyLabel', { stacks: curseStacks })
            : t('gnose.guardian.reliveLabel');
          const rematchTitle = isCleanseTarget
            ? t('gnose.guardian.purifyTitle', { boss: guardianName })
            : guardian.id === 'boss_anubis'
              ? t('gnose.guardian.reliveSafeTitle', { boss: guardianName })
              : t('gnose.guardian.reliveCurseTitle', { boss: guardianName });
          guardianBadgeHtml = `
            <span class="gnose-guardian-badge defeated">
              ${iconOrText(guardian.symbol)} ${t('gnose.guardian.subjugatedBadge', {
                boss: guardianName,
                mult: formatNumber(guardian.faithFervorMult),
                bestTimeTag,
              })}
            </span>
            <button type="button" class="btn-rematch-guardian${isCleanseTarget ? ' is-cleanse-target' : ''}" data-boss-id="${guardian.id}" title="${rematchTitle}">
              ${rematchLabel}
            </button>
          `;
        } else {
          const breakdown = canChallenge ? gs.getBossCombatBreakdown(guardian.id) : null;
          const tierState = breakdown ? bossReadinessTier(breakdown) : '';
          const readiness = breakdown ? readinessLine(breakdown, guardian.id) : '';
          const badgeText = breakdown ? bossReadinessBadgeText(breakdown) : '';
          const readinessClass = tierState ? ` readiness-${tierState}` : '';
          const readinessAttr = tierState ? ` data-readiness="${tierState}"` : '';
          guardianSealHtml = `
            <div class="gnose-tier-seal" role="group" aria-label="${t('gnose.guardian.sealAria', { boss: guardianName })}">
              <span class="gnose-seal-chain gnose-seal-chain-left" aria-hidden="true"></span>
              <span class="gnose-seal-chain gnose-seal-chain-right" aria-hidden="true"></span>
              <div class="gnose-tier-seal-content">
                <span class="gnose-tier-padlock" aria-hidden="true">${icon('lock')}</span>
                <span class="gnose-guardian-requirement">${guardianRequirement(tier, canChallenge, this.previousTierOwned(tier))}</span>
                <button type="button" class="btn-challenge-guardian ${canChallenge ? 'ready' : 'locked'}${readinessClass}" data-boss-id="${guardian.id}"${readinessAttr} ${canChallenge ? '' : 'disabled'}>
                  <span class="gnose-guardian-btn-main">${icon('swords')} <span class="gnose-guardian-label">${t('gnose.guardian.challengeBtn', { boss: guardianName })}</span></span>
                  <span class="gnose-readiness-pill"${badgeText ? '' : ' hidden'}>${badgeText}</span>
                </button>
                <span class="gnose-guardian-readiness"${readinessAttr}>${readiness}</span>
              </div>
            </div>
          `;
        }
      }

      const isTierComplete = unlockedCount >= tierUpgrades.length;
      const tierBonusText = t(isTierComplete ? TIER_REWARD_KEYS[tier].active : TIER_REWARD_KEYS[tier].goal);

      tierHeader.innerHTML = `
        <span class="gnose-tier-title">${getGnoseTierLabel(tier)}</span>
        <div class="gnose-tier-right">
          ${guardianBadgeHtml}
          <span class="gnose-tier-bonus${isTierComplete ? ' completed' : ''}">${tierBonusText}</span>
          <span class="gnose-tier-progress">${unlockedCount}/${tierUpgrades.length}</span>
        </div>
      `;

      const rematchBtn = tierHeader.querySelector<HTMLButtonElement>('.btn-rematch-guardian');
      rematchBtn?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!e.isTrusted) return;
        const bossId = rematchBtn.getAttribute('data-boss-id');
        if (bossId) this.bossBattleModal.openForBoss(bossId, { isRematch: true });
      });

      tierSection.appendChild(tierHeader);

      const tierGrid = document.createElement('div');
      tierGrid.className = 'gnose-tier-grid';

      const isTierUnlocked = gs.isGnoseTierUnlocked(tier);
      if (!isTierUnlocked) {
        tierGrid.inert = true;
        tierGrid.setAttribute('aria-hidden', 'true');
        tierSection.classList.add('gnose-tier-sealed');
      }

      tierUpgrades.forEach((upg) => {
        const isUnlocked = gs.hasGnoseUpgrade(upg.id);
        const canAfford = gs.gnosePoints >= upg.cost;

        const stateClass = isUnlocked
          ? 'gnose-node-unlocked'
          : !isTierUnlocked
            ? 'gnose-node-locked-prereq'
            : canAfford
              ? 'gnose-node-available'
              : 'gnose-node-unaffordable';

        const nodeEl = document.createElement('button');
        nodeEl.type = 'button';
        nodeEl.disabled = !gs.canBuyGnoseUpgrade(upg);
        nodeEl.className = `cult-action-card gnose-tree-node ${stateClass}`;
        nodeEl.id = `card-${upg.id}`;

        const costText = t('gnose.node.cost', { cost: formatNumber(upg.cost) });
        const statusBadge = isUnlocked
          ? `<span class="gnose-node-badge unlocked">${t('gnose.node.assimilated')}</span>`
          : !isTierUnlocked
            ? `<span class="gnose-node-badge locked">${icon('lock')} ${costText}</span>`
            : `<span class="gnose-node-badge cost">${costText}</span>`;

        nodeEl.innerHTML = `
          <div class="gnose-node-body">
            <p class="gnose-node-title">${getGnoseUpgradeName(upg.id)}</p>
            <p class="gnose-node-effect">${getGnoseUpgradeEffectText(upg.id)}</p>
          </div>
          <div class="gnose-node-footer">
            ${statusBadge}
          </div>
        `;

        nodeEl.addEventListener('click', (e) => {
          if (!e.isTrusted) return;
          this.buyUpgrade(upg);
        });

        this.nodeEls.set(upg.id, nodeEl);
        tierGrid.appendChild(nodeEl);
      });

      const tierContent = document.createElement('div');
      tierContent.className = 'gnose-tier-content';
      tierContent.appendChild(tierGrid);
      if (guardianSealHtml && guardian) {
        tierContent.insertAdjacentHTML('beforeend', guardianSealHtml);
        const challengeBtn = tierContent.querySelector<HTMLButtonElement>('.btn-challenge-guardian');
        challengeBtn?.addEventListener('click', (e) => {
          e.stopPropagation();
          if (!e.isTrusted) return;
          const bossId = challengeBtn.getAttribute('data-boss-id');
          if (bossId) void this.challengeBoss(bossId);
        });
        if (challengeBtn) {
          const seal = challengeBtn.closest('.gnose-tier-seal');
          this.sealRefs.push({
            boss: guardian,
            btn: challengeBtn,
            pillEl: challengeBtn.querySelector<HTMLElement>('.gnose-readiness-pill'),
            reqEl: seal?.querySelector<HTMLElement>('.gnose-guardian-requirement') ?? null,
            readinessEl: seal?.querySelector<HTMLElement>('.gnose-guardian-readiness') ?? null,
          });
        }
      }
      tierSection.appendChild(tierContent);
      this.treeContainerEl!.appendChild(tierSection);
    });

    const totalNodes = GNOSE_UPGRADES.length;
    const totalOwned = GNOSE_UPGRADES.filter((u) => gs.hasGnoseUpgrade(u.id)).length;
    const demiurgeDefeated = gs.defeatedBosses.has('boss_demiurge');
    const allGuardiansDefeated = GNOSE_BOSSES.every((b) => gs.defeatedBosses.has(b.id));
    const endgameReady = totalOwned >= totalNodes && allGuardiansDefeated && !demiurgeDefeated;
    const missingNodes = totalNodes - totalOwned;

    const endgameBar = document.createElement('div');
    endgameBar.className = `gnose-endgame-boss-bar${demiurgeDefeated ? ' defeated' : endgameReady ? ' ready' : ''}`;
    const endgameStatus = demiurgeDefeated
      ? t('gnose.endgame.defeated')
      : endgameReady
        ? t('gnose.endgame.ready', { total: totalNodes })
        : t('gnose.endgame.locked', { total: totalNodes });
    const endgameRight = demiurgeDefeated
      ? t('gnose.endgame.rightDefeated')
      : endgameReady
        ? t('gnose.endgame.rightReady')
        : `${icon('lock')} ${t(missingNodes === 1 ? 'gnose.endgame.missingOne' : 'gnose.endgame.missingMany', { count: missingNodes })}`;
    endgameBar.innerHTML = `
      <div class="gnose-endgame-info">
        <span class="gnose-endgame-title">${icon('orb')} ${t('gnose.endgame.title', { owned: totalOwned, total: totalNodes })}</span>
        <span class="gnose-endgame-desc">${endgameStatus}</span>
      </div>
      <div class="gnose-endgame-action">
        <span class="gnose-endgame-lock-hint">${endgameRight}</span>
      </div>
    `;
    this.treeContainerEl.appendChild(endgameBar);

    this.pantheonDetailEl = null;
    this.pantheonRecordsEl = null;
    this.pantheonRushBtnEl = null;
    this.pantheonConsecrateBtnEl = null;
    this.lastRenderedPantheonSig = this.getPantheonSig();

    const showPantheon =
      gs.isCampaignComplete() || gs.activeHerald !== null || gs.pendingHeraldEntitle !== null;
    if (showPantheon) {
      const panel = document.createElement('section');
      panel.id = 'gnose-pantheon-panel';
      panel.className = `gnose-pantheon-panel${gs.activeHerald ? ' has-herald' : ''}${gs.pendingHeraldEntitle ? ' has-pending' : ''}`;

      const activeHerald = gs.activeHerald;
      const pending = gs.pendingHeraldEntitle;
      const heraldBodyHtml = activeHerald
        ? `
          <div class="gnose-pantheon-herald-card">
            <span class="gnose-pantheon-herald-icon" aria-hidden="true">${icon(getHeraldSymbol(activeHerald.id))}</span>
            <div class="gnose-pantheon-herald-copy">
              <div class="gnose-pantheon-herald-head">
                <strong class="gnose-pantheon-herald-name">${getHeraldName(activeHerald.id)}</strong>
                <span class="gnose-pantheon-herald-epithet">${getHeraldEpithet(activeHerald.id)}</span>
              </div>
              <p class="gnose-pantheon-herald-detail" id="gnose-pantheon-detail">${formatActiveHeraldDetail(activeHerald, gs)}</p>
            </div>
          </div>
        `
        : `
          <div class="gnose-pantheon-empty">
            <span class="gnose-pantheon-herald-icon is-empty" aria-hidden="true">${icon('crown')}</span>
            <div class="gnose-pantheon-herald-copy">
              <strong class="gnose-pantheon-herald-name">${t('gnose.pantheon.emptyTitle')}</strong>
              <p class="gnose-pantheon-herald-detail">${t('gnose.pantheon.emptyDesc')}</p>
            </div>
          </div>
        `;

      const consecrateBtnHtml = pending
        ? `<button type="button" id="btn-gnose-consecrate-herald" class="btn-gnose-consecrate-herald">
            ${icon('crown')} <span>${t('gnose.pantheon.consecrateBtn', { parries: formatNumber(pending.parries) })}</span>
          </button>`
        : '';

      panel.innerHTML = `
        <div class="gnose-pantheon-header">
          <span class="gnose-pantheon-title">${icon('crown')} ${t('gnose.pantheon.title')}</span>
          <span class="gnose-pantheon-records" id="gnose-pantheon-records">${this.formatPantheonRecordsText()}</span>
        </div>
        <div class="gnose-pantheon-body">
          ${heraldBodyHtml}
          <div class="gnose-pantheon-actions">
            ${consecrateBtnHtml}
            <button type="button" id="btn-gnose-start-rush" class="btn-gnose-start-rush" title="${t('gnose.pantheon.startRushTitle')}">
              ${icon('swords')} <span>${t('gnose.pantheon.startRushBtn')}</span>
            </button>
          </div>
        </div>
      `;

      this.pantheonDetailEl = panel.querySelector<HTMLElement>('#gnose-pantheon-detail');
      this.pantheonRecordsEl = panel.querySelector<HTMLElement>('#gnose-pantheon-records');
      this.pantheonRushBtnEl = panel.querySelector<HTMLButtonElement>('#btn-gnose-start-rush');
      this.pantheonConsecrateBtnEl = panel.querySelector<HTMLButtonElement>(
        '#btn-gnose-consecrate-herald'
      );

      this.pantheonRushBtnEl?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!e.isTrusted) return;
        this.bossBattleModal.openBossRush();
      });

      this.pantheonConsecrateBtnEl?.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!e.isTrusted) return;
        this.heraldModal.open();
      });

      this.treeContainerEl.appendChild(panel);
      this.updatePantheonLiveUI();
    }
  }

  private getPantheonSig(): string {
    const gs = this.options.gameState;
    const visible =
      gs.isCampaignComplete() || gs.activeHerald !== null || gs.pendingHeraldEntitle !== null
        ? '1'
        : '0';
    const heraldSig = gs.activeHerald ? JSON.stringify(gs.activeHerald) : 'none';
    const pendingSig = gs.pendingHeraldEntitle
      ? `${gs.pendingHeraldEntitle.parries}:${Math.round(gs.pendingHeraldEntitle.durationSec)}`
      : 'none';
    return `${getLocale()}:${visible}:${heraldSig}:${pendingSig}`;
  }

  private formatPantheonRecordsText(): string {
    const gs = this.options.gameState;
    const timeStr =
      typeof gs.bestBossRushTimeSec === 'number'
        ? t('gnose.pantheon.timeSec', { sec: formatFixed(gs.bestBossRushTimeSec, 1) })
        : t('gnose.pantheon.noTime');
    return t('gnose.pantheon.records', {
      time: timeStr,
      parries: formatNumber(gs.bestBossRushParries),
    });
  }

  private updatePantheonLiveUI(): void {
    const gs = this.options.gameState;
    if (this.pantheonDetailEl && gs.activeHerald) {
      this.setText(this.pantheonDetailEl, formatActiveHeraldDetail(gs.activeHerald, gs));
    }
    if (this.pantheonRecordsEl) {
      this.setText(this.pantheonRecordsEl, this.formatPantheonRecordsText());
    }
    if (this.pantheonRushBtnEl) {
      const disabled = !gs.canStartBossRush() || this.bossBattleModal.isOpen();
      if (this.pantheonRushBtnEl.disabled !== disabled) {
        this.pantheonRushBtnEl.disabled = disabled;
      }
    }
    if (this.pantheonConsecrateBtnEl) {
      const disabled = !gs.pendingHeraldEntitle || this.bossBattleModal.isOpen();
      if (this.pantheonConsecrateBtnEl.disabled !== disabled) {
        this.pantheonConsecrateBtnEl.disabled = disabled;
      }
    }
  }

  public updateUI(): void {
    const gs = this.options.gameState;
    const toGet = gs.getGnoseToGet();

    if (this.gnoseToGetEl) {
      this.setText(this.gnoseToGetEl, formatNumber(toGet));
    }

    if (this.gnoseReqHintEl) {
      this.setText(this.gnoseReqHintEl, ascensionHint(gs.faithPoints, gs.getGnoseGainExponent()));
    }

    if (this.btnGnoseResetEl) {
      if (this.btnGnoseResetEl.disabled !== (toGet <= 0)) this.btnGnoseResetEl.disabled = toGet <= 0;
    }

    if (this.gnoseAvailableValEl) {
      this.setText(this.gnoseAvailableValEl, formatNumber(gs.gnosePoints));
    }
    if (this.gnoseBalanceValEl) {
      this.setText(this.gnoseBalanceValEl, formatNumber(gs.totalGnoseEarned));
    }
    const multiplier = gs.getTotalGnosePassiveMultiplier();
    const nextMultiplier = toGet > 0
      ? calculateTotalGnoseMultiplier(gs.totalGnoseEarned + toGet)
      : multiplier;
    const curMultText = `×${formatNumber(multiplier)}`;
    const nextMultText = `×${formatNumber(nextMultiplier)}`;
    if (this.gnosePassiveMultValEl) {
      this.setText(
        this.gnosePassiveMultValEl,
        toGet > 0 && nextMultText !== curMultText ? `${curMultText} → ${nextMultText}` : curMultText
      );
    }
    if (this.gnoseProductionHintEl) {
      const baseHint = t('gnose.productionHint.base', {
        mult: curMultText,
        pct: formatNumber((multiplier - 1) * 100),
      });
      const firstRunTip = gs.totalGnoseEarned === 0
        ? t('gnose.productionHint.firstRun')
        : '';
      this.setText(this.gnoseProductionHintEl, baseHint + firstRunTip);
    }

    if (this.confirmToggleEl) {
      if (this.confirmToggleEl.checked !== (gs.confirmGnoseReset)) this.confirmToggleEl.checked = gs.confirmGnoseReset;
    }
    if (this.skipProcessionToggleEl) {
      if (this.skipProcessionToggleEl.checked !== gs.skipBossProcession) {
        this.skipProcessionToggleEl.checked = gs.skipBossProcession;
      }
    }

    // Re-render curse banner, Pantheon bar, and purify actions whenever curse/herald/pending/locale changes
    const curseSig = `${getLocale()}:${gs.getBossCurseStacks()}:${gs.bossCurseBossId ?? ''}`;
    const pantheonSig = this.getPantheonSig();
    if (
      this.treeContainerEl &&
      (curseSig !== this.lastRenderedCurseSig || pantheonSig !== this.lastRenderedPantheonSig)
    ) {
      this.renderTree();
    }

    this.updatePantheonLiveUI();
    this.updateNodeStates();
  }

  public updateNodeStates(): void {
    const gs = this.options.gameState;
    const gnosePoints = gs.gnosePoints;
    const tierUnlocked1 = gs.isGnoseTierUnlocked(1);
    const tierUnlocked2 = gs.isGnoseTierUnlocked(2);
    const tierUnlocked3 = gs.isGnoseTierUnlocked(3);
    const tierUnlocked4 = gs.isGnoseTierUnlocked(4);

    for (let i = 0; i < GNOSE_UPGRADES.length; i++) {
      const upg = GNOSE_UPGRADES[i];
      const isTierUnlocked = upg.tier === 1 ? tierUnlocked1
        : upg.tier === 2 ? tierUnlocked2
        : upg.tier === 3 ? tierUnlocked3
        : tierUnlocked4;
      // Covered grids stay static until the victory callback rebuilds the tier.
      if (!isTierUnlocked) continue;
      const nodeEl = this.nodeEls.get(upg.id);
      if (!nodeEl) continue;

      const isUnlocked = gs.hasGnoseUpgrade(upg.id);
      const canAfford = gnosePoints >= upg.cost;
      const shouldDisable = isUnlocked || !canAfford;
      if (nodeEl.disabled !== shouldDisable) nodeEl.disabled = shouldDisable;

      const stateClass = isUnlocked
        ? 'gnose-node-unlocked'
        : canAfford
          ? 'gnose-node-available'
          : 'gnose-node-unaffordable';
      if (!nodeEl.classList.contains(stateClass)) {
        nodeEl.classList.remove(
          'gnose-node-unlocked',
          'gnose-node-locked-prereq',
          'gnose-node-available',
          'gnose-node-unaffordable'
        );
        nodeEl.classList.add(stateClass);
      }
    }

    // Dynamically update Guardian Boss challenge buttons & Endgame Boss bar as resources change
    for (let i = 0; i < this.sealRefs.length; i++) {
      const { boss, btn, pillEl, reqEl, readinessEl } = this.sealRefs[i];
      const canChallenge = gs.canChallengeBoss(boss.id);
      if (btn.disabled !== !canChallenge) btn.disabled = !canChallenge;
      if (btn.classList.contains('ready') !== canChallenge) btn.classList.toggle('ready', canChallenge);
      if (btn.classList.contains('locked') === canChallenge) btn.classList.toggle('locked', !canChallenge);

      const breakdown = canChallenge ? gs.getBossCombatBreakdown(boss.id) : null;
      const tierState = breakdown ? bossReadinessTier(breakdown) : '';
      const nextReadinessClass = tierState ? `readiness-${tierState}` : '';
      for (const cls of ['readiness-blocked', 'readiness-hard', 'readiness-ready']) {
        const shouldHave = cls === nextReadinessClass;
        if (btn.classList.contains(cls) !== shouldHave) btn.classList.toggle(cls, shouldHave);
      }
      if (tierState) {
        if (btn.dataset.readiness !== tierState) btn.dataset.readiness = tierState;
        if (readinessEl && readinessEl.dataset.readiness !== tierState) readinessEl.dataset.readiness = tierState;
      } else {
        if (btn.dataset.readiness) delete btn.dataset.readiness;
        if (readinessEl && readinessEl.dataset.readiness) delete readinessEl.dataset.readiness;
      }

      if (pillEl) {
        const badgeText = breakdown ? bossReadinessBadgeText(breakdown) : '';
        this.setText(pillEl, badgeText);
        if (pillEl.hidden !== !badgeText) pillEl.hidden = !badgeText;
      }

      this.setText(reqEl, guardianRequirement(boss.unlocksTier, canChallenge, this.previousTierOwned(boss.unlocksTier)));
      this.setText(readinessEl, breakdown ? readinessLine(breakdown, boss.id) : '');
    }
  }

  private setText(element: Element | null, text: string): void {
    setText(element, text);
  }

  public setHudVisibility(unlocked: boolean): void {
    setHudSectionVisibility(this.hudDividerEl, this.hudItemEl, unlocked);
  }
}
