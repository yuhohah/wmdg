import { newDemiurge, demiurgeProductionMultiplier } from '../systems/demiurge.js';
import { getRelicUpgradeCost, getRelicUpgradeBulkCost, getMaxAffordableRelicLevels } from '../systems/relicCosts.js';
import type {
  BuyableItem,
  FervorUpgrade,
  Achievement,
  MechanicUnlock,
  RelicUpgrade,
  GameState as GameStateSnapshot,
  GnoseUpgrade,
  GnoseBoss,
  ActiveBossBattle,
  ActiveHeraldState,
  BossCombatBreakdown,
  HeraldCurrency,
  PendingHeraldEntitle,
} from '../types.js';
import { initialFollowers } from '../config/followers.js';
import { initialFervorUpgrades, BASE_FERVOR_RATE } from '../config/fervor.js';
import { initialAchievements, SPHERE_CRITICAL } from '../config/achievements.js';
import { initialUnlocks } from '../config/unlocks.js';
import { initialRelicUpgrades, ETERNAL_RELIC_IDS } from '../config/relics.js';
import { INCARNATION_STAGES, BLESSING_MAX_SECONDS, type IncarnationStage } from '../config/incarnation.js';
import { PROGRESSION_BALANCE, GNOSE_UPGRADES, GNOSE_SEAL_UPGRADES, GNOSE_FORMULAS } from '../config/gnose.js';
import { GNOSE_BOSSES } from '../config/bosses.js';
import {
  HERALD_BALANCE,
  calculateHadesHeraldMultiplier,
  calculateOdinHeraldMultiplier,
  isValidActiveHeraldState,
} from '../config/heralds.js';
import {
  calculateMiracleReward,
  calculateItemCost,
  calculateFervorUpgradeCost,
  getFervorUpgradeMultiplier,
  calculateCostDiscountMultiplier,
  calculateMaxAffordableFollowers,
  calculateIncarnationFollowerMultiplier,
  calculateFervorFaithBonus,
  calculateFervorRate,
  calculateFaithPerClick,
  calculateFaithPerSecond,
  calculateRelicsToGet,
  calculateExtraRelicsPerSecond,
  calculateRelicFaithMultiplier,
  calculateGnoseToGet,
  calculateTotalGnoseMultiplier,
  calculateGnoseFollowersSynergyMultiplier,
  getAchievementBuffTotals
} from '../systems/calculations.js';
import {
  applySaveDataToState,
  buildSaveDataFromState,
  type SaveData,
} from '../systems/saveSystem.js';
import {
  beginBossCombat,
  calculateBossCombatBreakdown,
  canChallengeBoss,
  checkAndApplyBossPhaseTransitions,
  clickBossMiracle,
  clickBossRift,
  completeBossBattle,
  defeatBossForTesting,
  getBossBestTimeSec,
  getBossCurseCleanseBoss,
  getBossCurseModifiers,
  getBossCurseMultiplier,
  getBossCurseStacks,
  getBossForTier,
  getBossPhase,
  getBossRewardsMultiplier,
  isBossDefeated,
  isGnoseTierUnlocked,
  retreatBossBattle,
  spawnBossMiracle,
  spawnBossRift,
  startBossBattle,
  startBossRush,
  tickBossBattle,
  type BossCurseModifiers,
  type BossRiftClickResult,
} from '../systems/bossCombat.js';

export class GameStateManager {
  // Numeric Resources & Stats
  public faithPoints: number = 0;
  public totalFaithAccumulated: number = 0;
  public totalClicks: number = 0;
  public gameStartedAtMs: number = 0;
  public fervorPoints: number = 0;
  public fervorPeakThisRun = 0;
  public relicPeakThisRun = 0;
  public totalFervorGenerated: number = 0;
  public totalRelicsGenerated: number = 0;

  // Progression Data Arrays
  public followers: BuyableItem[] = initialFollowers.map((item) => ({ ...item }));
  public fervorUpgrades: FervorUpgrade[] = initialFervorUpgrades.map((u) => ({ ...u }));
  public achievements: Achievement[] = initialAchievements.map((a) => ({ ...a }));
  public unlocks: MechanicUnlock[] = initialUnlocks.map((u) => ({ ...u }));
  public relicUpgrades: RelicUpgrade[] = initialRelicUpgrades.map((r) => ({ ...r }));

  // Incarnation State
  public demiurge = newDemiurge();
  public campaignEnding: 'pending' | 'completed' | 'freeplay' = 'pending';
  public incarnationStage: number = 1;
  public incarnationBoostTimer: number = 0;

  // Relics (Prestige) State
  public relicPoints: number = 0;
  public bestRelicsToGet: number = 0;
  public relicConvertCooldown: number = 0;

  // Gnose (True Prestige) & Guardians Boss State
  public gnosePoints: number = 0;
  public totalGnoseEarned: number = 0;
  public gnoseResets: number = 0;
  public unlockedGnoseUpgrades: Set<string> = new Set();
  public defeatedBosses: Set<string> = new Set();
  public maxCurseDefeatedBosses: Set<string> = new Set();
  public bestBossTimesSec: Record<string, number> = {};
  public bossCurseTimerSec: number = 0;
  public bossCurseStacks: number = 0;
  public bossCurseBossId: string | null = null;
  public activeBossBattle: ActiveBossBattle | null = null;
  public riftIdCounter: number = 0;
  public miracleIdCounter: number = 0;

  // Post-Demiurge Infinite Mode: Boss Rush & Cult Heralds
  public activeHerald: ActiveHeraldState | null = null;
  public pendingHeraldEntitle: PendingHeraldEntitle | null = null;
  public bestBossRushTimeSec: number | null = null;
  public bestBossRushParries: number = 0;
  public miraclesCollectedThisRun: number = 0;
  public totalMiraclesCollected: number = 0;
  public sacrificedFollowersThisRun: number = 0;
  public hadesDrainAccumulatorSec: number = 0;

  public confirmGnoseReset: boolean = true;
  public skipBossProcession: boolean = false;
  public autoFollowersEnabled: boolean = true;
  public autoFervorEnabled: boolean = true;
  public autoIncarnationEnabled: boolean = true;
  public autoRelicsEnabled: boolean = true;
  public gnoseAutoAccumulatorSec: number = 0;
  public sphereAutoAccumulatorSec: number = 0;
  private lastSphereAutoclick: { fpc: number; isCrit: boolean } | null = null;
  public autoRelicUpgradesEnabled: boolean = true;

  // Onboarding & Intro Sequence
  public hasSeenIntro: boolean = false;
  public seenCardTutorials: Set<string> = new Set();
  public nerdsEnabled: boolean = false;
  public hideGuidance: boolean = false;
  public showHotkeys: boolean = true;
  public hapticsEnabled: boolean = true;
  public targetFps: 30 | 60 = 30;
  public convertMaxUnlocked: boolean = false;
  public bulkFervorEnabled: boolean = false;
  public bulkRelicsEnabled: boolean = false;

  // Optional callback when Boss Rush advances from one Guardian stage to the next
  public onBossRushStageAdvance?: (info: {
    prevBoss: GnoseBoss;
    nextBoss: GnoseBoss;
    nextIndex: number;
    totalStages: number;
    healed: number;
    parriesSoFar: number;
  }) => void;

  // Optional callback when an active boss battle concludes during tick or click
  public onBossBattleFinished?: (result: {
    boss: GnoseBoss;
    victory: boolean;
    firstClear?: boolean;
    isBestTime?: boolean;
    isRematch?: boolean;
    isPractice?: boolean;
    durationSec?: number;
    cultReadiness?: number;
    cursePurified?: boolean;
    curseStacks?: number;
    isBossRush?: boolean;
    rushParries?: number;
    rushDurationSec?: number;
    rushStagesCleared?: number;
  }) => void;

  constructor() {
    this.resetToDefaults();
  }

  public resetToDefaults(): void {
    this.demiurge = newDemiurge();
    this.campaignEnding = 'pending';
    this.faithPoints = 0;
    this.totalFaithAccumulated = 0;
    this.totalClicks = 0;
    this.gameStartedAtMs = 0;
    this.fervorPoints = 0;
    this.fervorPeakThisRun = 0;
    this.relicPeakThisRun = 0;
    this.totalFervorGenerated = 0;
    this.totalRelicsGenerated = 0;
    this.incarnationStage = 1;
    this.incarnationBoostTimer = 0;
    this.relicPoints = 0;
    this.bestRelicsToGet = 0;
    this.relicConvertCooldown = 0;
    this.hasSeenIntro = false;
    this.seenCardTutorials.clear();
    this.nerdsEnabled = false;
    this.hideGuidance = false;
    this.showHotkeys = true;
    this.hapticsEnabled = true;
    this.targetFps = 30;
    this.convertMaxUnlocked = false;
    this.bulkFervorEnabled = false;
    this.bulkRelicsEnabled = false;

    this.gnosePoints = 0;
    this.totalGnoseEarned = 0;
    this.gnoseResets = 0;
    this.unlockedGnoseUpgrades.clear();
    this.defeatedBosses.clear();
    this.maxCurseDefeatedBosses.clear();
    this.bestBossTimesSec = {};
    this.bossCurseTimerSec = 0;
    this.bossCurseStacks = 0;
    this.bossCurseBossId = null;
    this.activeBossBattle = null;
    this.riftIdCounter = 0;
    this.miracleIdCounter = 0;

    this.activeHerald = null;
    this.pendingHeraldEntitle = null;
    this.bestBossRushTimeSec = null;
    this.bestBossRushParries = 0;
    this.miraclesCollectedThisRun = 0;
    this.totalMiraclesCollected = 0;
    this.sacrificedFollowersThisRun = 0;
    this.hadesDrainAccumulatorSec = 0;

    this.confirmGnoseReset = true;
    this.skipBossProcession = false;
    this.autoFollowersEnabled = true;
    this.autoFervorEnabled = true;
    this.autoIncarnationEnabled = true;
    this.autoRelicsEnabled = true;
    this.gnoseAutoAccumulatorSec = 0;
    this.sphereAutoAccumulatorSec = 0;
    this.lastSphereAutoclick = null;
    this.autoRelicUpgradesEnabled = true;

    this.followers = initialFollowers.map((item) => ({ ...item }));
    this.fervorUpgrades = initialFervorUpgrades.map((u) => ({ ...u }));
    this.achievements = initialAchievements.map((a) => ({ ...a }));
    this.unlocks = initialUnlocks.map((u) => ({ ...u }));
    this.relicUpgrades = initialRelicUpgrades.map((r) => ({ ...r }));
  }

  // --- Snapshot for external checks / achievements ---
  public getSnapshot(): GameStateSnapshot {
    return {
      faith: this.faithPoints,
      totalFaith: this.totalFaithAccumulated,
      clicks: this.totalClicks,
      followers: this.getTotalFollowersCount(),
      fps: this.getFaithPerSecond(),
      fervor: this.fervorPoints,
      relics: this.relicPoints,
      totalRelics: this.bestRelicsToGet,
      gnosePoints: this.gnosePoints,
      totalGnoseEarned: this.totalGnoseEarned,
      gnoseResets: this.gnoseResets,
      gnoseUpgradeIds: [...this.unlockedGnoseUpgrades],
      defeatedBossesCount: this.defeatedBosses.size,
      defeatedBossIds: [...this.defeatedBosses],
      maxCurseDefeatedBossIds: [...this.maxCurseDefeatedBosses],
      bossCurseStacks: this.getBossCurseStacks(),
      tiamatDefeated: this.defeatedBosses.has('boss_tiamat')
    };
  }

  // --- Multipliers & Rates ---
  public getTotalFollowersCount(): number {
    let total = 0;
    for (let i = 0; i < this.followers.length; i++) {
      total += this.followers[i].count;
    }
    return total;
  }

  private isSealUnlockedById(id: string, expectedIndex: number): boolean {
    const fast = this.unlocks[expectedIndex];
    if (fast && fast.id === id) return fast.unlocked;
    for (let i = 0; i < this.unlocks.length; i++) {
      if (this.unlocks[i].id === id) return this.unlocks[i].unlocked;
    }
    return false;
  }

  public isIncarnationUnlocked(): boolean {
    return this.isSealUnlockedById('unlock_incarnation', 0);
  }

  public isFervorUpgradesUnlocked(): boolean {
    return this.isSealUnlockedById('unlock_fervor_upgrades', 1);
  }

  public isRelicsUnlocked(): boolean {
    return this.isSealUnlockedById('unlock_relics', 2);
  }

  public isGnoseUnlocked(): boolean {
    return (
      this.isSealUnlockedById('unlock_gnose', 3) ||
      this.gnoseResets > 0 ||
      this.totalGnoseEarned > 0
    );
  }

  public hasGnoseUpgrade(upgradeId: string): boolean {
    return this.unlockedGnoseUpgrades.has(upgradeId);
  }

  // --- Gnose Boss & Tier Gate Logic ---
  public isBossDefeated(bossId: string): boolean {
    return isBossDefeated(this, bossId);
  }

  public getBossBestTimeSec(bossId: string): number | undefined {
    return getBossBestTimeSec(this, bossId);
  }

  public getBossForTier(tier: 1 | 2 | 3 | 4): GnoseBoss | undefined {
    return getBossForTier(tier);
  }

  public isGnoseTierUnlocked(tier: 1 | 2 | 3 | 4): boolean {
    return isGnoseTierUnlocked(this, tier);
  }

  public canChallengeBoss(bossId: string, options?: { isRematch?: boolean }): boolean {
    return canChallengeBoss(this, bossId, options);
  }

  public getBossRewardsMultiplier(): number {
    return getBossRewardsMultiplier(this);
  }

  public getBossCurseMultiplier(): number {
    return getBossCurseMultiplier(this);
  }

  public getBossCurseStacks(): number {
    return getBossCurseStacks(this);
  }

  public getBossCurseCleanseBoss(): GnoseBoss | undefined {
    return getBossCurseCleanseBoss(this);
  }

  public getBossCurseModifiers(bossId: string): BossCurseModifiers {
    return getBossCurseModifiers(this, bossId);
  }

  public getBossCombatBreakdown(bossId?: string): BossCombatBreakdown {
    return calculateBossCombatBreakdown(this, bossId);
  }

  public startBossBattle(
    bossId: string,
    options?: { awaitProcession?: boolean; isRematch?: boolean; isPractice?: boolean }
  ): boolean {
    return startBossBattle(this, bossId, options);
  }

  public canStartBossRush(): boolean {
    return this.isCampaignComplete() && !this.activeBossBattle;
  }

  public startBossRush(options?: { awaitProcession?: boolean }): boolean {
    return startBossRush(this, options);
  }

  public enthroneHerald(choice: ActiveHeraldState, options?: { forceDev?: boolean }): boolean {
    if (!isValidActiveHeraldState(choice)) return false;
    if (this.pendingHeraldEntitle === null && options?.forceDev !== true) return false;

    if (choice.id === 'odin') {
      const lockedParries =
        this.pendingHeraldEntitle !== null && !options?.forceDev
          ? this.pendingHeraldEntitle.parries
          : choice.lockedParries;
      this.activeHerald = { id: 'odin', lockedParries };
    } else if (choice.id === 'chaos') {
      this.activeHerald = {
        id: 'chaos',
        rolls: choice.rolls.map((r) => ({ currency: r.currency, mult: r.mult })),
      };
    } else {
      this.activeHerald = { ...choice };
    }

    this.pendingHeraldEntitle = null;
    this.hadesDrainAccumulatorSec = 0;
    return true;
  }

  public clearActiveHerald(): void {
    this.activeHerald = null;
    this.hadesDrainAccumulatorSec = 0;
  }

  public dismissPendingHeraldEntitle(): void {
    this.pendingHeraldEntitle = null;
  }

  public recordMiracleCollected(): void {
    this.miraclesCollectedThisRun += 1;
    this.totalMiraclesCollected += 1;
  }

  public isManualClickBlockedByHerald(): boolean {
    return this.activeHerald?.id === 'anubis' && this.activeHerald.stance === 'passive';
  }

  public isAutoClickPausedByHerald(): boolean {
    return this.activeHerald?.id === 'anubis' && this.activeHerald.stance === 'active';
  }

  public isFollowerRecruitmentBlockedByHerald(): boolean {
    return this.activeHerald?.id === 'demiurge' && this.activeHerald.drained === 'followers';
  }

  public getEffectiveFollowerCostCount(index: number = 0): number {
    return (this.followers[index]?.count ?? 0) + this.sacrificedFollowersThisRun;
  }

  public getHeraldClickMultiplier(): number {
    const herald = this.activeHerald;
    if (!herald) return 1;
    switch (herald.id) {
      case 'anubis':
        return herald.stance === 'active' ? HERALD_BALANCE.anubis.activeClickMult : 1;
      case 'odin':
        return calculateOdinHeraldMultiplier(
          herald.lockedParries,
          this.miraclesCollectedThisRun,
          this.totalMiraclesCollected
        );
      case 'hades':
        return 1;
      case 'chaos': {
        const found = herald.rolls.find((r) => r.currency === 'faith');
        return found ? found.mult : 1;
      }
      case 'demiurge':
        if (herald.drained === 'faith') return 0;
        if (herald.buffed === 'faith') return HERALD_BALANCE.demiurge.buffedResourceMult;
        return 1;
    }
  }

  public getHeraldMultiplierForCurrency(currency: HeraldCurrency): number {
    const herald = this.activeHerald;
    if (!herald) return 1;
    switch (herald.id) {
      case 'anubis':
        if (herald.stance === 'active') {
          return currency === 'faith' ? HERALD_BALANCE.anubis.activePassivePenaltyMult : 1;
        }
        return currency === 'faith' || currency === 'fervor' || currency === 'relics'
          ? HERALD_BALANCE.anubis.passiveProductionMult
          : 1;
      case 'odin':
        return currency === 'faith' || currency === 'fervor' || currency === 'relics'
          ? calculateOdinHeraldMultiplier(
              herald.lockedParries,
              this.miraclesCollectedThisRun,
              this.totalMiraclesCollected
            )
          : 1;
      case 'hades':
        return currency === 'faith' || currency === 'fervor' || currency === 'relics'
          ? calculateHadesHeraldMultiplier(this.sacrificedFollowersThisRun)
          : 1;
      case 'chaos': {
        const found = herald.rolls.find((r) => r.currency === currency);
        return found ? found.mult : 1;
      }
      case 'demiurge':
        if (currency === herald.drained) return 0;
        if (currency === herald.buffed) {
          return currency === 'gnose'
            ? HERALD_BALANCE.demiurge.buffedGnoseMult
            : HERALD_BALANCE.demiurge.buffedResourceMult;
        }
        return 1;
    }
  }

  public beginBossCombat(): void {
    beginBossCombat(this);
  }

  public getBossPhase(): 1 | 2 | 3 {
    return getBossPhase(this);
  }

  private hasUnlockedAchievementBuff(buffType: Achievement['buffType']): boolean {
    for (let i = 0; i < this.achievements.length; i++) {
      const ach = this.achievements[i];
      if (!ach.unlocked) continue;
      if (ach.buffType === buffType) return true;
      if (ach.extraBuffs?.some((b) => b.type === buffType)) return true;
    }
    return false;
  }

  public areMiraclesUnlocked(): boolean {
    return this.hasUnlockedAchievementBuff('miracles_unlock');
  }

  public areMiraclesAutoCollected(): boolean {
    return this.hasUnlockedAchievementBuff('miracles_auto');
  }

  public getMiracleMultiplier(): number {
    return 1 + getAchievementBuffTotals(this.achievements).miracleMult;
  }

  public getMiracleReward(): number {
    return calculateMiracleReward(
      this.faithPoints,
      this.getFaithPerClick(),
      this.getFaithPerSecond(),
      this.getMiracleMultiplier()
    );
  }

  public spawnBossMiracle(preferredSlot?: number): void {
    spawnBossMiracle(this, preferredSlot);
  }

  public clickBossMiracle(): { healed: number; triggered: boolean; integrityAfter: number } {
    return clickBossMiracle(this);
  }

  public spawnBossRift(options?: { forceSpecial?: boolean; forceStandard?: boolean }): void {
    spawnBossRift(this, options);
  }

  public clickBossRift(
    riftId: string,
    pointerPosition?: number,
    displayedRemainingSec?: number
  ): BossRiftClickResult {
    return clickBossRift(this, riftId, pointerPosition, displayedRemainingSec);
  }

  public retreatBossBattle(): void {
    retreatBossBattle(this);
  }

  /** Test panel shortcut: grant a Guardian victory without campaign requirements. */
  public defeatBossForTesting(bossId: string): boolean {
    return defeatBossForTesting(this, bossId);
  }

  public isConvertMaxUnlocked(): boolean {
    return this.convertMaxUnlocked || this.hasGnoseUpgrade('gn_automation') || this.getTotalFollowersCount() >= 25 || this.hasGnoseUpgrade('gn_memoria_selos');
  }

  public getGnoseGainExponent(): number {
    return this.hasGnoseUpgrade('gn_gnose_mult') ? PROGRESSION_BALANCE.enlightenedExponent : PROGRESSION_BALANCE.ascensionExponent;
  }

  public getGnoseToGet(): number {
    if (!this.isGnoseUnlocked()) {
      return 0;
    }
    const gnoseHeraldMult = this.getHeraldMultiplierForCurrency('gnose');
    if (gnoseHeraldMult <= 0) return 0;
    return Math.floor(calculateGnoseToGet(this.faithPoints, this.getGnoseGainExponent()) * gnoseHeraldMult);
  }

  public getTotalGnosePassiveMultiplier(): number {
    return calculateTotalGnoseMultiplier(this.totalGnoseEarned);
  }

  /** Smooth cycle growth between permanent milestones; no lifetime resource history. */
  public getFervorResonanceMultiplier(): number {
    const exponent = PROGRESSION_BALANCE.fervorResonanceExponent;
    return (1 + Math.max(this.fervorPoints, this.fervorPeakThisRun) / PROGRESSION_BALANCE.fervorResonanceScale) ** exponent;
  }

  public getGnoseFollowersSynergyMultiplier(followersCount: number = this.getTotalFollowersCount()): number {
    const congregation = this.hasGnoseUpgrade('gn_followers_syn');
    if (this.hasGnoseUpgrade('gn_followers_cubic')) {
      const count = Math.max(0, followersCount);
      const { harmonicBonus, harmonicHalfSaturation } = GNOSE_FORMULAS;
      return 1 + Math.sqrt(count) * (1 + harmonicBonus * count / (count + harmonicHalfSaturation));
    }
    return calculateGnoseFollowersSynergyMultiplier(
      followersCount,
      congregation || this.hasGnoseUpgrade('gn_init_faith'),
      congregation ? PROGRESSION_BALANCE.congregationExponent : PROGRESSION_BALANCE.earlySynergyExponent,
      congregation ? 1 : PROGRESSION_BALANCE.earlySynergyScale
    );
  }

  public getIncarnationStageCost(stageObj: IncarnationStage): number {
    if (stageObj.stage === 5) return PROGRESSION_BALANCE.solarCost;
    return stageObj.cost;
  }

  public getEffectiveIncarnationFollowerMultiplier(): number {
    return calculateIncarnationFollowerMultiplier(Math.max(this.fervorPoints, this.fervorPeakThisRun), this.incarnationStage);
  }

  public isPhoenixRelicUnlocked(): boolean {
    const fast = this.relicUpgrades[2];
    if (fast && fast.id === 'relic_phoenix') return fast.level >= 1;
    return (this.relicUpgrades.find((r) => r.id === 'relic_phoenix')?.level ?? 0) >= 1;
  }

  public getMaxIncarnationBoost(): number {
    return BLESSING_MAX_SECONDS;
  }

  /** Manual purchases, automation and UI use the same effective exponential cost. */
  public getFervorUpgradeCost(upg: FervorUpgrade, level = upg.level): number {
    return calculateFervorUpgradeCost(
      upg, this.getFervorUpgradeCostMultiplier(upg), level, this.getFervorUpgradeCostBase(upg)
    );
  }

  public getFervorUpgradeCostBase(upg: FervorUpgrade): number {
    return upg.baseCost * (this.hasGnoseUpgrade('gn_apotheosis') ? GNOSE_FORMULAS.ritualCostFactor : 1);
  }

  public getFervorUpgradeBulkCost(upg: FervorUpgrade, count: number): number {
    if (count <= 0) return 0;
    let total = 0;
    for (let i = 0; i < count; i++) {
      total += this.getFervorUpgradeCost(upg, upg.level + i);
    }
    return total;
  }

  public getFervorUpgradeCostMultiplier(upg: FervorUpgrade): number {
    let scale = upg.costMultiplier;
    if (upg.id === 'fu_prod' && this.hasGnoseUpgrade('gn_init_fervor')) scale -= GNOSE_FORMULAS.fervorRitualCostStep;
    if (upg.id === 'fu_relics' && this.hasGnoseUpgrade('gn_relic_gain')) scale -= GNOSE_FORMULAS.relicCostStep;
    return Math.max(1.01, scale);
  }

  public getFervorUpgradeEffect(upg: FervorUpgrade, followersCount = this.getTotalFollowersCount(), level = upg.level): number {
    const productionBase = this.hasGnoseUpgrade('gn_init_fervor') ? GNOSE_FORMULAS.fervorProductionBase : 2;
    const relicBase = this.hasGnoseUpgrade('gn_relic_gain') ? GNOSE_FORMULAS.relicProductionBase : 3;
    return getFervorUpgradeMultiplier(upg, followersCount, this.faithPoints, productionBase, relicBase, level);
  }

  public getAutoRelicsFraction(): number {
    return this.hasGnoseUpgrade('gn_omniscience') && this.autoRelicsEnabled ? GNOSE_FORMULAS.autoTransmutationFraction : 0;
  }

  public getRelicsBonusMultiplier(): number {
    const fast = this.fervorUpgrades[5];
    const fuRelics = fast && fast.id === 'fu_relics' ? fast : this.fervorUpgrades.find((u) => u.id === 'fu_relics');
    let mult = 1.0;
    if (fuRelics && fuRelics.level > 0) {
      mult = this.getFervorUpgradeEffect(fuRelics);
    }
    if (this.hasGnoseUpgrade('gn_relic_gain')) {
      mult *= GNOSE_FORMULAS.relicDirectMultiplier;
    }
    return mult;
  }

  public getRelicsToGet(): number {
    const relicHeraldMult = this.getHeraldMultiplierForCurrency('relics');
    if (relicHeraldMult <= 0) return 0;
    const base = calculateRelicsToGet(this.faithPoints, this.getRelicsBonusMultiplier());
    return Math.floor(base * relicHeraldMult);
  }

  public getIncarnationStageMultiplier(stage = this.incarnationStage): number {
    const fast = INCARNATION_STAGES[stage - 1];
    const definition = fast?.stage === stage ? fast : INCARNATION_STAGES.find(s => s.stage === stage);
    if (!definition) return 1;
    const empyrean = this.hasGnoseUpgrade('gn_empyrean_fire') ? 1 + GNOSE_FORMULAS.empyreanBonusPerStage * (stage - 1) : 1;
    return definition.multiplier * empyrean;
  }

  public getArkFaithMultiplier(level = this.relicUpgrades[5].level): number {
    const peak = Math.max(this.relicPoints, this.relicPeakThisRun);
    const opus = this.hasGnoseUpgrade('gn_perfect_opus') ? 1 + GNOSE_FORMULAS.arkBonusPerLevel * level : 1;
    return calculateRelicFaithMultiplier(peak, level) * opus;
  }

  public getDevoteeBaseMultiplier(): number {
    const caduceusLevel = this.relicUpgrades[3]?.level || 0;
    return Math.max(1.05, 1.10 - caduceusLevel * 0.005
      - (this.hasGnoseUpgrade('gn_init_faith') ? GNOSE_FORMULAS.followerCostStep : 0));
  }

  public getDevoteeCostDiscount(): number {
    const gnoseFactor = this.hasGnoseUpgrade('gn_followers_economy') ? GNOSE_FORMULAS.followerCostFactor : 1;
    const followersHeraldMult = this.getHeraldMultiplierForCurrency('followers');
    const heraldFactor = followersHeraldMult > 1 ? 1 / followersHeraldMult : 1;
    return calculateCostDiscountMultiplier(this.achievements) * gnoseFactor * heraldFactor;
  }

  public getItemCost(item: BuyableItem): number {
    const discount = item.id === 'f_devotee' ? this.getDevoteeCostDiscount() : 1;
    const customMult = item.id === 'f_devotee' ? this.getDevoteeBaseMultiplier() : undefined;
    const sacrificed = item.id === 'f_devotee' ? this.sacrificedFollowersThisRun : 0;
    return calculateItemCost(item, discount, customMult, sacrificed);
  }

  public getFaithPerClick(): number {
    const achBuffs = getAchievementBuffTotals(this.achievements);
    const clickBuff = 1 + achBuffs.fpcMult;
    let globalBuff = 1 + achBuffs.globalMult;
    globalBuff *= this.getTotalGnosePassiveMultiplier();
    globalBuff *= this.getGnoseFollowersSynergyMultiplier();
    globalBuff *= this.getBossRewardsMultiplier();

    const fervorClickMult = this.getFervorUpgradeEffect(this.fervorUpgrades[2]);
    const fervorEffectMult = this.getFervorUpgradeEffect(this.fervorUpgrades[1]);
    const fervorFaithBonus = calculateFervorFaithBonus(Math.max(this.fervorPoints, this.fervorPeakThisRun), fervorEffectMult) * this.getFervorResonanceMultiplier();

    const base = 1 + achBuffs.fpcBase;
    const fps = achBuffs.fpcFpsPct > 0 ? this.getFaithPerSecond() : 0;
    return (
      calculateFaithPerClick(
        clickBuff,
        globalBuff,
        fervorClickMult,
        fervorFaithBonus,
        base,
        fps,
        achBuffs.fpcFpsPct
      ) * this.getHeraldClickMultiplier()
    );
  }

  public getFaithPerSecond(): number {
    return this.getFaithPerSecondForFollowers(this.followers);
  }

  /** Immediate passive gain, including synergies that change with the purchased count. */
  public getFollowerPurchaseFaithGain(count: number, index: number = 0): number {
    if (count <= 0 || !this.followers[index]) return 0;
    return (
      this.getFaithPerSecondForFollowers(this.followers, index, count) -
      this.getFaithPerSecondForFollowers(this.followers)
    );
  }

  private getFaithPerSecondForFollowers(
    followers: BuyableItem[],
    extraIndex: number = -1,
    extraCount: number = 0
  ): number {
    let followersCount = 0;
    for (let i = 0; i < followers.length; i++) {
      followersCount += i === extraIndex ? followers[i].count + extraCount : followers[i].count;
    }
    const fervorFollowersMult = this.getFervorUpgradeEffect(this.fervorUpgrades[3], followersCount);
    const incFollowerMult = this.getEffectiveIncarnationFollowerMultiplier();
    const achBuffs = getAchievementBuffTotals(this.achievements);
    const passiveBuff = 1 + achBuffs.fpsMult;
    let globalBuff = 1 + achBuffs.globalMult;
    globalBuff *= this.getTotalGnosePassiveMultiplier();
    globalBuff *= this.getGnoseFollowersSynergyMultiplier(followersCount);
    globalBuff *= this.getBossRewardsMultiplier();
    globalBuff *= this.getBossCurseMultiplier();

    const fervorEffectMult = this.getFervorUpgradeEffect(this.fervorUpgrades[1]);
    const fervorFaithBonus = calculateFervorFaithBonus(Math.max(this.fervorPoints, this.fervorPeakThisRun), fervorEffectMult) * this.getFervorResonanceMultiplier();

    const cornucopiaMult = 1 + (this.relicUpgrades[0].level * 0.20);
    const arkMult = this.getArkFaithMultiplier();
    const relicFaithMult = cornucopiaMult * arkMult;
    const isBoostActive =
      this.incarnationBoostTimer > 0 || (this.hasGnoseUpgrade('gn_bencao_eterna') && this.isIncarnationUnlocked());
    const incarnationBoostMult = isBoostActive ? 2.0 : 1.0;

    const faithHeraldMult = this.getHeraldMultiplierForCurrency('faith');
    const followersHeraldMult = this.getHeraldMultiplierForCurrency('followers');

    return (
      calculateFaithPerSecond(
        followers,
        fervorFollowersMult,
        incFollowerMult,
        passiveBuff,
        globalBuff,
        fervorFaithBonus,
        relicFaithMult,
        incarnationBoostMult,
        extraIndex,
        extraCount
      ) *
      demiurgeProductionMultiplier(this, 0) *
      faithHeraldMult *
      followersHeraldMult
    );
  }

  public getFervorRatePerSecond(): number {
    if (!this.isIncarnationUnlocked()) {
      return 0;
    }

    let prodMult = this.getFervorUpgradeEffect(this.fervorUpgrades[0]);
    const fastTorch = this.relicUpgrades[1];
    const torchLevel = fastTorch && fastTorch.id === 'relic_torch'
      ? fastTorch.level
      : (this.relicUpgrades.find((r) => r.id === 'relic_torch')?.level ?? 0);
    const torchMult = 1 + (torchLevel * 0.20);
    prodMult *= torchMult;
    prodMult *= this.getIncarnationStageMultiplier();
    prodMult *= this.getTotalGnosePassiveMultiplier();
    prodMult *= this.getBossRewardsMultiplier();
    prodMult *= this.getBossCurseMultiplier();

    let synergyMult = this.getFervorUpgradeEffect(this.fervorUpgrades[4]);
    if (this.isPhoenixRelicUnlocked()) {
      synergyMult *= 1.5;
    }

    return (
      calculateFervorRate(BASE_FERVOR_RATE, prodMult, synergyMult) *
      demiurgeProductionMultiplier(this, 2) *
      this.getHeraldMultiplierForCurrency('fervor')
    );
  }

  public getRelicsRatePerSecond(): number {
    if (!this.isRelicsUnlocked()) {
      return 0;
    }
    const relicHeraldMult = this.getHeraldMultiplierForCurrency('relics');
    if (relicHeraldMult <= 0) {
      return 0;
    }

    const extraPerSec = calculateExtraRelicsPerSecond(this.bestRelicsToGet);
    let autoGen = 0;
    const toGet = this.getRelicsToGet();
    if (this.relicUpgrades[4]?.level >= 1) {
      autoGen += toGet * 0.05;
    }
    const autoFraction = this.getAutoRelicsFraction();
    if (autoFraction > 0) autoGen += toGet * autoFraction;
    return (Math.max(1.0, extraPerSec) * relicHeraldMult + autoGen) * demiurgeProductionMultiplier(this, 3);
  }

  /** Production history survives spending and Ascension, and also includes offline gains. */
  public addFervor(amount: number): void {
    this.fervorPoints += amount;
    this.totalFervorGenerated += amount;
    this.fervorPeakThisRun = Math.max(this.fervorPeakThisRun, this.fervorPoints);
  }

  public addRelics(amount: number): void {
    this.relicPoints += amount;
    this.totalRelicsGenerated += amount;
    this.relicPeakThisRun = Math.max(this.relicPeakThisRun, this.relicPoints);
  }

  public getLastSphereAutoclick(): Readonly<{ fpc: number; isCrit: boolean }> | null {
    return this.lastSphereAutoclick;
  }

  public getSphereAutoclickRate(): number {
    return getAchievementBuffTotals(this.achievements).sphereAutoclick;
  }

  public getSphereAutoclickProgress(): number | null {
    if (this.isAutoClickPausedByHerald()) return null;
    return this.getSphereAutoclickRate() > 0 ? this.sphereAutoAccumulatorSec : null;
  }

  // --- Game Loop Tick Logic ---
  public tick(
    deltaSec: number,
    random: () => number = Math.random
  ): {
    faithGained: number;
    fervorGained: number;
    relicGained: number;
    autoClickFaithGained: number;
    autoClickBossDamage: number;
  } {
    if (!Number.isFinite(deltaSec) || deltaSec < 0) throw new RangeError('Intervalo de simulação inválido.');
    if (this.demiurge.phase === 'lost') return { faithGained: 0, fervorGained: 0, relicGained: 0, autoClickFaithGained: 0, autoClickBossDamage: 0 };
    let faithGained = 0;
    let fervorGained = 0;
    let relicGained = 0;
    let autoClickFaithGained = 0;
    let autoClickBossDamage = 0;
    // All systems share the same substeps, including buffs, combat and automation.
    let remaining = deltaSec;
    while (remaining > 1e-8) {
      const step = Math.min(0.1, remaining);
      const result = this.advanceTick(step, random);
      faithGained += result.faithGained;
      fervorGained += result.fervorGained;
      relicGained += result.relicGained;
      autoClickFaithGained += result.autoClickFaithGained;
      autoClickBossDamage += result.autoClickBossDamage;
      remaining -= step;
    }
    return { faithGained, fervorGained, relicGained, autoClickFaithGained, autoClickBossDamage };
  }

  private readonly tickResult = {
    faithGained: 0,
    fervorGained: 0,
    relicGained: 0,
    autoClickFaithGained: 0,
    autoClickBossDamage: 0
  };

  private advanceTick(
    deltaSec: number,
    random: () => number = Math.random
  ): {
    faithGained: number;
    fervorGained: number;
    relicGained: number;
    autoClickFaithGained: number;
    autoClickBossDamage: number;
  } {
    if (this.bossCurseTimerSec > 0) {
      this.bossCurseTimerSec = Math.max(0, this.bossCurseTimerSec - deltaSec);
    }

    if (this.hasGnoseUpgrade('gn_bencao_eterna') && this.isIncarnationUnlocked()) {
      this.incarnationBoostTimer = this.getMaxIncarnationBoost();
    }

    const fps = this.getFaithPerSecond();
    let faithGained = 0;
    if (fps > 0) {
      faithGained = fps * deltaSec;
      this.faithPoints += faithGained;
      this.totalFaithAccumulated += faithGained;
    }

    const fervorRate = this.getFervorRatePerSecond();
    const fervorGained = fervorRate * deltaSec;
    this.addFervor(fervorGained);

    if (this.relicConvertCooldown > 0) {
      this.relicConvertCooldown = Math.max(0, this.relicConvertCooldown - deltaSec);
    }

    const relicRate = this.getRelicsRatePerSecond();
    let relicGained = 0;
    if (relicRate > 0) {
      relicGained = relicRate * deltaSec;
      this.addRelics(relicGained);
    }

    if (this.incarnationBoostTimer > 0 && !this.hasGnoseUpgrade('gn_bencao_eterna')) {
      this.incarnationBoostTimer = Math.max(0, this.incarnationBoostTimer - deltaSec);
    }

    // Active Boss Battle tick (no countdown timer; Altar Integrity vs Boss HP)
    if (this.activeBossBattle) {
      tickBossBattle(this, deltaSec);
    }

    let autoClickFaithGained = 0;
    let autoClickBossDamage = 0;
    // Automatic Sphere clicks pause during boss battles since the Sphere neither generates Faith nor damages bosses.
    const autoClickRate = this.getSphereAutoclickRate();
    if (autoClickRate > 0 && !this.activeBossBattle && !this.isAutoClickPausedByHerald()) {
      this.sphereAutoAccumulatorSec += deltaSec * autoClickRate;
      while (this.sphereAutoAccumulatorSec + 1e-8 >= 1) {
        this.sphereAutoAccumulatorSec = Math.max(0, this.sphereAutoAccumulatorSec - 1);
        const result = this.addClick(random, 'auto');
        autoClickFaithGained += result.fpc;
        this.lastSphereAutoclick = { fpc: result.fpc, isCrit: result.isCrit };
        faithGained += result.fpc;
      }
    }

    // Hades Herald drains followers once per second outside active boss battles.
    if (this.activeHerald?.id === 'hades' && !this.activeBossBattle) {
      this.hadesDrainAccumulatorSec += deltaSec;
      while (this.hadesDrainAccumulatorSec + 1e-8 >= 1.0) {
        this.hadesDrainAccumulatorSec = Math.max(0, this.hadesDrainAccumulatorSec - 1.0);
        const live = this.followers[0]?.count ?? 0;
        if (live > HERALD_BALANCE.hades.minAliveFollowers) {
          const rawDrain = Math.max(1, Math.floor(live * HERALD_BALANCE.hades.drainFractionPerSec));
          const actualDrain = Math.min(rawDrain, live - HERALD_BALANCE.hades.minAliveFollowers);
          if (actualDrain > 0) {
            this.followers[0].count -= actualDrain;
            this.sacrificedFollowersThisRun += actualDrain;
          }
        }
      }
    }

    // Gnose autobuyers run once per second.
    this.gnoseAutoAccumulatorSec += deltaSec;
    if (this.gnoseAutoAccumulatorSec + 1e-8 >= 1.0) {
      this.gnoseAutoAccumulatorSec = Math.max(0, this.gnoseAutoAccumulatorSec - 1.0);
      this.runGnoseAutomation();
    }

    this.tickResult.faithGained = faithGained;
    this.tickResult.fervorGained = fervorGained;
    this.tickResult.relicGained = relicGained;
    this.tickResult.autoClickFaithGained = autoClickFaithGained;
    this.tickResult.autoClickBossDamage = autoClickBossDamage;
    return this.tickResult;
  }

  public canAccessIncarnationStage(stage: number): boolean {
    return INCARNATION_STAGES.some(incarnation => incarnation.stage === stage);
  }

  private ritualInvestmentScore(
    upg: FervorUpgrade,
    followersCount = this.getTotalFollowersCount(),
    cost = this.getFervorUpgradeCost(upg)
  ): number {
    const before = this.getFervorUpgradeEffect(upg, followersCount, upg.level);
    const after = this.getFervorUpgradeEffect(upg, followersCount, upg.level + 1);
    const weight = upg.id === 'fu_click' ? 0.15 : 1;
    return weight * Math.max(0, after / before - 1) / cost;
  }

  private relicInvestmentScore(
    relic: RelicUpgrade,
    beforeFps = this.getFaithPerSecond(),
    beforeFervor = this.getFervorRatePerSecond(),
    beforeRelics = this.getRelicsRatePerSecond(),
    scale = this.getDevoteeBaseMultiplier(),
    followersCount = this.getTotalFollowersCount()
  ): number {
    relic.level++;
    const afterFps = this.getFaithPerSecond();
    const afterFervor = this.getFervorRatePerSecond();
    const afterRelics = this.getRelicsRatePerSecond();
    const costGain = Math.max(0, scale - this.getDevoteeBaseMultiplier()) * followersCount;
    relic.level--;
    const gainSum =
      Math.max(0, afterFps - beforeFps) / Math.max(1, beforeFps) +
      Math.max(0, afterFervor - beforeFervor) / Math.max(1, beforeFervor) +
      Math.max(0, afterRelics - beforeRelics) / Math.max(1, beforeRelics);
    return (gainSum + costGain) / this.getRelicUpgradeCost(relic);
  }

  public runGnoseAutomation(): void {
    // Pay for eligible seals before any competing follower purchase in this cycle.
    if (this.hasGnoseUpgrade('gn_automation')) {
      for (let i = 0; i < this.unlocks.length; i++) {
        const seal = this.unlocks[i];
        if (!seal.unlocked && (!seal.prerequisiteId || this.unlocks.some(u => u.id === seal.prerequisiteId && u.unlocked))) {
          this.buyUnlock(seal);
        }
      }
    }
    if (this.hasGnoseUpgrade('gn_bencao_eterna') && this.autoIncarnationEnabled && this.isIncarnationUnlocked()) {
      while (this.upgradeIncarnation()) {
        // Evolve through every affordable eligible Avatar stage before spending Faith on followers.
      }
    }
    if (this.hasGnoseUpgrade('gn_automation') && this.autoFollowersEnabled) {
      this.recruitMaxFollowers(0);
    }

    if (this.hasGnoseUpgrade('gn_ritual_relic_automation') && this.autoFervorEnabled && this.isFervorUpgradesUnlocked()) {
      let boughtMask = 0;
      let reserved = 0;
      for (let i = 0; i < this.unlocks.length; i++) {
        const u = this.unlocks[i];
        if (!u.unlocked && u.costCurrency === 'fervor') {
          reserved = u.cost;
          break;
        }
      }
      const phoenixUnlocked = this.isPhoenixRelicUnlocked();
      const bulk = this.bulkFervorEnabled && this.hasGnoseUpgrade('gn_memoria_selos');
      const followersCount = this.getTotalFollowersCount();
      for (let step = 0; step < this.fervorUpgrades.length; step++) {
        const budget = this.fervorPoints - reserved;
        let bestIdx = -1;
        let bestScore = 0;
        for (let i = 0; i < this.fervorUpgrades.length; i++) {
          if ((boughtMask & (1 << i)) !== 0) continue;
          const u = this.fervorUpgrades[i];
          if (u.id === 'fu_relics' && !phoenixUnlocked) continue;
          const cost = this.getFervorUpgradeCost(u);
          if (cost > budget) continue;
          const score = this.ritualInvestmentScore(u, followersCount, cost);
          if (score > bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
        if (bestIdx < 0) break;
        const upg = this.fervorUpgrades[bestIdx];
        const count = bulk ? this.getMaxFervorUpgradeCount(upg, budget) : 1;
        for (let level = 0; level < count; level++) this.buyFervorUpgrade(upg);
        boughtMask |= 1 << bestIdx;
      }
    }

    if (this.hasGnoseUpgrade('gn_ritual_relic_automation') && this.autoRelicUpgradesEnabled && this.isRelicsUnlocked()) {
      // Save for the first Phoenix before buying repeated minor upgrades.
      const fastPhoenix = this.relicUpgrades[2];
      const phoenix = fastPhoenix && fastPhoenix.id === 'relic_phoenix'
        ? fastPhoenix
        : this.relicUpgrades.find(r => r.id === 'relic_phoenix')!;
      if (phoenix.level === 0) {
        if (this.relicPoints >= phoenix.cost) this.buyRelicUpgrade(phoenix);
        else return;
      }
      let boughtMask = 0;
      const bulk = this.bulkRelicsEnabled && this.hasGnoseUpgrade('gn_memoria_selos');
      const followersCount = this.getTotalFollowersCount();
      // Each relic receives one purchase per cycle, using the same quantity as its card.
      for (let step = 0; step < this.relicUpgrades.length; step++) {
        const beforeFps = this.getFaithPerSecond();
        const beforeFervor = this.getFervorRatePerSecond();
        const beforeRelics = this.getRelicsRatePerSecond();
        const scale = this.getDevoteeBaseMultiplier();
        let bestIdx = -1;
        let bestScore = -Infinity;
        for (let i = 0; i < this.relicUpgrades.length; i++) {
          if ((boughtMask & (1 << i)) !== 0) continue;
          const r = this.relicUpgrades[i];
          if (r.level >= this.getRelicMaxLevel(r) || r.level >= Number.MAX_SAFE_INTEGER) continue;
          if (this.getRelicUpgradeCost(r) > this.relicPoints) continue;
          const score = this.relicInvestmentScore(r, beforeFps, beforeFervor, beforeRelics, scale, followersCount);
          if (score > bestScore) {
            bestScore = score;
            bestIdx = i;
          }
        }
        if (bestIdx < 0) break;
        const relic = this.relicUpgrades[bestIdx];
        if (bulk) this.buyMaxRelicUpgrade(relic);
        else this.buyRelicUpgrade(relic);
        boughtMask |= 1 << bestIdx;
      }
    }
  }

  // --- Click & Actions ---
  public getSphereCriticalChance(): number {
    const milestones = SPHERE_CRITICAL.chanceMilestones;
    let passed = 0;
    for (let i = 0; i < milestones.length; i++) {
      if (this.totalClicks >= milestones[i]) passed++;
    }
    const anubisBonus =
      this.activeHerald?.id === 'anubis' && this.activeHerald.stance === 'active'
        ? HERALD_BALANCE.anubis.activeBonusCritChance
        : 0;
    const chance = passed * SPHERE_CRITICAL.chancePerMilestone
      + getAchievementBuffTotals(this.achievements).nonClickCritChance
      + anubisBonus;
    return Math.min(1, chance);
  }

  public addClick(
    random: () => number = Math.random,
    source: 'manual' | 'auto' = 'manual'
  ): { fpc: number; bossClickDamage: number; isCrit: boolean; bossIsCrit: boolean } {
    if (
      this.demiurge.phase === 'lost' ||
      this.activeBossBattle ||
      (source === 'manual' && this.isManualClickBlockedByHerald())
    ) {
      return { fpc: 0, bossClickDamage: 0, isCrit: false, bossIsCrit: false };
    }
    let fpc = this.getFaithPerClick();
    // The completed lifetime click milestones apply starting with the next click.
    const isCrit = random() < this.getSphereCriticalChance();
    if (isCrit) {
      fpc *= SPHERE_CRITICAL.multiplier;
    }

    this.faithPoints += fpc;
    this.totalFaithAccumulated += fpc;
    this.totalClicks += 1;

    return { fpc, bossClickDamage: 0, isCrit, bossIsCrit: false };
  }

  public attackBossClick(random: () => number = Math.random): { bossClickDamage: number; bossIsCrit: boolean } {
    if (
      this.demiurge.phase === 'lost' ||
      !this.activeBossBattle ||
      this.activeBossBattle.combatStarted === false
    ) {
      return { bossClickDamage: 0, bossIsCrit: false };
    }

    const battle = this.activeBossBattle;
    const isCrit = random() < this.getSphereCriticalChance();
    const bossIsCrit = isCrit && (
      this.totalClicks >= SPHERE_CRITICAL.bossUnlockClicks ||
      getAchievementBuffTotals(this.achievements).hasBossCrit
    );

    const breakdown = this.getBossCombatBreakdown(battle.bossId);
    const bossClickDamage = breakdown.clickDamage * (bossIsCrit ? SPHERE_CRITICAL.multiplier : 1);
    battle.bossHp = Math.max(0, battle.bossHp - bossClickDamage);
    battle.phase = this.getBossPhase();
    if (battle.bossHp <= 0) {
      completeBossBattle(this, true);
    } else {
      checkAndApplyBossPhaseTransitions(this);
    }

    return { bossClickDamage, bossIsCrit };
  }

  public addIncarnationBoost(seconds: number): void {
    const maxCap = this.getMaxIncarnationBoost();
    this.incarnationBoostTimer = Math.min(maxCap, this.incarnationBoostTimer + seconds);
  }

  public buyOneFollower(index: number = 0): boolean {
    if (this.isFollowerRecruitmentBlockedByHerald()) return false;
    const item = this.followers[index];
    if (!item) return false;
    const cost = this.getItemCost(item);
    if (this.faithPoints >= cost) {
      this.faithPoints -= cost;
      item.count += 1;
      return true;
    }
    return false;
  }

  public buyMaxFollowers(index: number = 0): { count: number; totalCost: number; success: boolean } {
    const item = this.followers[index];
    if (!item || !this.isConvertMaxUnlocked()) {
      return { count: 0, totalCost: 0, success: false };
    }

    return this.recruitMaxFollowers(index);
  }

  private recruitMaxFollowers(index: number): { count: number; totalCost: number; success: boolean } {
    if (this.isFollowerRecruitmentBlockedByHerald()) {
      return { count: 0, totalCost: 0, success: false };
    }
    const item = this.followers[index];
    if (!item) return { count: 0, totalCost: 0, success: false };
    const discount = this.getDevoteeCostDiscount();
    const mult = this.getDevoteeBaseMultiplier();
    const sacrificed = item.id === 'f_devotee' ? this.sacrificedFollowersThisRun : 0;
    const { count, totalCost } = calculateMaxAffordableFollowers(
      item,
      this.faithPoints,
      discount,
      mult,
      sacrificed
    );

    if (count > 0 && this.faithPoints >= totalCost) {
      this.faithPoints -= totalCost;
      item.count += count;
      return { count, totalCost, success: true };
    }
    return { count: 0, totalCost: 0, success: false };
  }

  public upgradeIncarnation(): boolean {
    const nextStage = INCARNATION_STAGES.find((s) => s.stage === this.incarnationStage + 1);
    if (!nextStage || !this.isIncarnationUnlocked() || !this.canAccessIncarnationStage(nextStage.stage)) return false;
    const cost = this.getIncarnationStageCost(nextStage);
    if (this.faithPoints >= cost) {
      this.faithPoints -= cost;
      this.incarnationStage += 1;
      return true;
    }
    return false;
  }

  public buyFervorUpgrade(upg: FervorUpgrade): boolean {
    if (upg.id === 'fu_relics' && !this.isPhoenixRelicUnlocked()) {
      return false;
    }
    const cost = this.getFervorUpgradeCost(upg);
    if (this.fervorPoints >= cost) {
      this.fervorPeakThisRun = Math.max(this.fervorPeakThisRun, this.fervorPoints);
      this.fervorPoints -= cost;
      upg.level += 1;
      return true;
    }
    return false;
  }

  public getMaxFervorUpgradeCount(upg: FervorUpgrade, balance = this.fervorPoints): number {
    if (!this.hasGnoseUpgrade('gn_memoria_selos') || (upg.id === 'fu_relics' && !this.isPhoenixRelicUnlocked())) return 0;
    let remaining = balance;
    let count = 0;
    while (count < 100) {
      const cost = this.getFervorUpgradeCost(upg, upg.level + count);
      if (!Number.isFinite(cost) || remaining < cost) break;
      remaining -= cost;
      count++;
    }
    return count;
  }

  public buyMaxFervorUpgrade(upg: FervorUpgrade): number {
    const count = this.getMaxFervorUpgradeCount(upg);
    if (count <= 0) return 0;
    let levels = 0;
    while (levels < count) {
      const cost = this.getFervorUpgradeCost(upg);
      if (this.fervorPoints < cost) break;
      this.fervorPeakThisRun = Math.max(this.fervorPeakThisRun, this.fervorPoints);
      this.fervorPoints -= cost;
      upg.level += 1;
      levels++;
    }
    return levels;
  }

  public buyUnlock(unlock: MechanicUnlock): boolean {
    if (unlock.unlocked || (unlock.prerequisiteId && !this.unlocks.some(u => u.id === unlock.prerequisiteId && u.unlocked))) return false;
    const pool = unlock.costCurrency === 'fervor' ? this.fervorPoints : this.faithPoints;
    if (pool >= unlock.cost) {
      if (unlock.costCurrency === 'fervor') {
        this.fervorPoints -= unlock.cost;
      } else if (unlock.id !== 'unlock_gnose') {
        this.faithPoints -= unlock.cost;
      }
      unlock.unlocked = true;
      return true;
    }
    return false;
  }

  public convertFaithToRelics(): { gained: number; success: boolean } {
    const toGet = this.getRelicsToGet();
    if (!this.isRelicsUnlocked() || this.relicConvertCooldown > 0 || toGet <= 0) {
      return { gained: 0, success: false };
    }

    this.addRelics(toGet);
    if (toGet > this.bestRelicsToGet) {
      this.bestRelicsToGet = toGet;
    }
    this.faithPoints = 0;
    this.relicConvertCooldown = 3;
    return { gained: toGet, success: true };
  }

  public getRelicUpgradeCost(relic: RelicUpgrade): number {
    return getRelicUpgradeCost(relic);
  }

  public getEternalRelicRetention(): number {
    if (!this.hasGnoseUpgrade('gn_keep_relics')) return 0;
    return this.hasGnoseUpgrade('gn_eternal_memory') ? GNOSE_FORMULAS.opusRetention : 0.5;
  }

  public getRelicMaxLevel(relic: RelicUpgrade): number {
    return this.hasGnoseUpgrade('gn_unlimited_relics') && ETERNAL_RELIC_IDS.includes(relic.id)
      ? Infinity : relic.maxLevel;
  }

  public buyRelicUpgrade(relic: RelicUpgrade): boolean {
    if (relic.level >= Number.MAX_SAFE_INTEGER || relic.level >= this.getRelicMaxLevel(relic) || this.relicPoints < this.getRelicUpgradeCost(relic)) {
      return false;
    }
    this.restoreRelicLevels(relic, 1);
    return true;
  }

  public getMaxRelicUpgradeCount(relic: RelicUpgrade): number {
    if (!this.hasGnoseUpgrade('gn_memoria_selos')) return 0;
    return this.getAffordableRelicUpgradeCount(relic);
  }

  private getAffordableRelicUpgradeCount(relic: RelicUpgrade): number {
    return getMaxAffordableRelicLevels(relic, this.relicPoints, this.getRelicMaxLevel(relic));
  }

  public buyMaxRelicUpgrade(relic: RelicUpgrade): number {
    const count = this.getMaxRelicUpgradeCount(relic);
    if (count === 0) return 0;
    this.restoreRelicLevels(relic, count);
    return count;
  }

  private restoreRelicLevels(relic: RelicUpgrade, count: number): void {
    this.relicPeakThisRun = Math.max(this.relicPeakThisRun, this.relicPoints);
    this.relicPoints = Math.max(0, this.relicPoints - getRelicUpgradeBulkCost(relic, count));
    relic.level += count;
  }

  // --- Gnose (True Prestige) Actions ---
  public canBuyGnoseUpgrade(upg: GnoseUpgrade): boolean {
    if (this.unlockedGnoseUpgrades.has(upg.id)) return false;
    if (!this.isGnoseTierUnlocked(upg.tier)) return false;
    if (this.gnosePoints < upg.cost) return false;
    return true;
  }

  public buyGnoseUpgrade(upgradeId: string): boolean {
    const upg = GNOSE_UPGRADES.find((u) => u.id === upgradeId);
    if (!upg || !this.canBuyGnoseUpgrade(upg)) {
      return false;
    }
    this.gnosePoints -= upg.cost;
    this.unlockedGnoseUpgrades.add(upg.id);

    if (upg.id === 'gn_init_faith') {
      const credited = Math.max(0, 1000 - this.faithPoints);
      this.faithPoints += credited;
      this.totalFaithAccumulated += credited;
    } else if (GNOSE_SEAL_UPGRADES[upg.id]) {
      const seal = this.unlocks.find(u => u.id === GNOSE_SEAL_UPGRADES[upg.id]);
      if (seal) seal.unlocked = true;
    } else if (upg.id === 'gn_bencao_eterna' && this.isIncarnationUnlocked()) {
      this.incarnationBoostTimer = this.getMaxIncarnationBoost();
    }

    return true;
  }

  public performGnoseReset(): { gained: number; success: boolean } {
    const toGet = this.getGnoseToGet();
    if (this.activeBossBattle || !this.isGnoseUnlocked() || toGet <= 0) {
      return { gained: 0, success: false };
    }

    this.gnosePoints += toGet;
    this.totalGnoseEarned += toGet;
    this.gnoseResets += 1;

    // Reset Fé (starts at 1000 if gn_init_faith is unlocked)
    this.faithPoints = this.hasGnoseUpgrade('gn_init_faith') ? 1000 : 0;

    // Preserve recruitment access before clearing this ascension's followers.
    this.convertMaxUnlocked = this.isConvertMaxUnlocked();

    // Reset Followers
    this.followers.forEach((f) => {
      f.count = 0;
    });
    this.miraclesCollectedThisRun = 0;
    this.sacrificedFollowersThisRun = 0;
    this.hadesDrainAccumulatorSec = 0;

    // Reset Fervor & Ritos de Fervor
    this.fervorPoints = 0;
    this.fervorPeakThisRun = 0;
    this.relicPeakThisRun = 0;
    this.fervorUpgrades.forEach((u) => {
      u.level = 0;
    });

    // Reset Encarnação
    this.incarnationStage = 1;
    this.incarnationBoostTimer =
      this.hasGnoseUpgrade('gn_bencao_eterna') && this.hasGnoseUpgrade('gn_memoria_selos')
        ? this.getMaxIncarnationBoost()
        : 0;

    // Reset Fragmentos & Relíquias (unless Cripta Eterna is unlocked)
    this.relicPoints = 0;
    this.bestRelicsToGet = 0;
    this.relicConvertCooldown = 0;
    const keepRelics = this.hasGnoseUpgrade('gn_keep_relics');
    const retention = this.getEternalRelicRetention();
    this.relicUpgrades.forEach((relic) => {
      if (!keepRelics) relic.level = 0;
      else if (ETERNAL_RELIC_IDS.includes(relic.id)) relic.level = Math.floor(relic.level * retention);
    });

    // Only Memória Hermética preserves Encarnação; automated seals must be paid again.
    const permanentSelos = new Set(Object.entries(GNOSE_SEAL_UPGRADES)
      .filter(([upgrade]) => this.hasGnoseUpgrade(upgrade)).map(([, seal]) => seal));
    this.unlocks.forEach((u) => {
      if (u.id === 'unlock_incarnation' || u.id === 'unlock_fervor_upgrades' || u.id === 'unlock_relics') {
        u.unlocked = permanentSelos.has(u.id);
      } else if (u.id === 'unlock_gnose') {
        u.unlocked = true;
      }
    });

    // Note: defeatedBosses are permanently kept across Gnose resets!
    return { gained: toGet, success: true };
  }

  private readonly achSnapshot: GameStateSnapshot = {
    faith: 0,
    totalFaith: 0,
    clicks: 0,
    followers: 0,
    fps: 0,
    fervor: 0,
    relics: 0,
    totalRelics: 0,
    gnosePoints: 0,
    totalGnoseEarned: 0,
    gnoseResets: 0,
    gnoseUpgradeIds: [],
    defeatedBossesCount: 0,
    defeatedBossIds: [],
    maxCurseDefeatedBossIds: [],
    bossCurseStacks: 0,
    tiamatDefeated: false
  };
  private readonly emptyAchievements: Achievement[] = [];

  public checkAchievements(): Achievement[] {
    let hasLocked = false;
    for (let i = 0; i < this.achievements.length; i++) {
      const ach = this.achievements[i];
      if (!ach.unlocked) {
        hasLocked = true;
        break;
      }
    }
    if (!hasLocked) {
      this.emptyAchievements.length = 0;
      return this.emptyAchievements;
    }

    // Refresh every field: achievement conditions must not depend on ID naming.
    // Reuse the snapshot and its arrays to avoid per-tick allocation.
    const snap = this.achSnapshot;
    snap.faith = this.faithPoints;
    snap.totalFaith = this.totalFaithAccumulated;
    snap.clicks = this.totalClicks;
    snap.followers = this.getTotalFollowersCount();
    snap.fps = this.getFaithPerSecond();
    snap.fervor = this.fervorPoints;
    snap.relics = this.relicPoints;
    snap.totalRelics = this.bestRelicsToGet;
    snap.gnosePoints = this.gnosePoints;
    snap.totalGnoseEarned = this.totalGnoseEarned;
    snap.gnoseResets = this.gnoseResets;
    snap.defeatedBossesCount = this.defeatedBosses.size;
    snap.bossCurseStacks = this.getBossCurseStacks();
    snap.tiamatDefeated = this.defeatedBosses.has('boss_tiamat');

    const gnoseArr = snap.gnoseUpgradeIds!;
    gnoseArr.length = 0;
    for (const id of this.unlockedGnoseUpgrades) gnoseArr.push(id);
    const bossArr = snap.defeatedBossIds!;
    bossArr.length = 0;
    for (const id of this.defeatedBosses) bossArr.push(id);
    const cursedBossArr = snap.maxCurseDefeatedBossIds!;
    cursedBossArr.length = 0;
    for (const id of this.maxCurseDefeatedBosses) cursedBossArr.push(id);

    let newlyUnlocked: Achievement[] | null = null;
    for (let i = 0; i < this.achievements.length; i++) {
      const ach = this.achievements[i];
      if (!ach.unlocked && ach.check(snap)) {
        ach.unlocked = true;
        if (!newlyUnlocked) newlyUnlocked = [];
        newlyUnlocked.push(ach);
      }
    }
    if (!newlyUnlocked) {
      this.emptyAchievements.length = 0;
      return this.emptyAchievements;
    }
    return newlyUnlocked;
  }

  // --- Serialization & Persistence ---
  public startGameClock(nowMs = Date.now()): void {
    if (this.gameStartedAtMs === 0 && Number.isFinite(nowMs) && nowMs > 0) this.gameStartedAtMs = nowMs;
  }

  public getTotalPlayTimeSeconds(nowMs = Date.now()): number {
    if (this.gameStartedAtMs === 0 || !Number.isFinite(nowMs)) return 0;
    return Math.max(0, Math.floor((nowMs - this.gameStartedAtMs) / 1000));
  }

  public isCampaignComplete(): boolean {
    const finalBoss = GNOSE_BOSSES.find(boss => boss.unlocksTier === 4);
    return this.demiurge.phase === 'defeated'
      && this.isBossDefeated('boss_demiurge')
      && !!finalBoss && this.isBossDefeated(finalBoss.id)
      && GNOSE_UPGRADES.every(upgrade => this.hasGnoseUpgrade(upgrade.id));
  }

  public buildSaveData(): SaveData {
    return buildSaveDataFromState(this);
  }

  public applySaveData(save: SaveData): void {
    applySaveDataToState(this, save);
    this.lastSphereAutoclick = null;
  }
}
