export type EffectType = 'fps' | 'fpc';

export type BuffType =
  | 'miracles_unlock'
  | 'miracles_auto'
  | 'sphere_autoclick'
  | 'none'
  | 'fpc_base'
  | 'fpc_fps_pct'
  | 'miracle_mult'
  | 'critical_chance'
  | 'boss_critical'
  | 'fpc_mult'
  | 'fps_mult'
  | 'global_mult'
  | 'cost_discount';

export interface AchievementBuff {
  type: BuffType;
  val: number;
}

export interface BuyableItem {
  id: string;
  name: string;
  desc: string;
  lore: string;
  symbol: string;
  artUrl?: string;
  baseCost: number;
  costMultiplier: number;
  benefitText: string;
  count: number;
  baseEffect: number;
  effectType: EffectType;
}

export interface FervorUpgrade {
  id: string;
  name: string;
  desc: string;
  lore: string;
  icon: string;
  baseCost: number;
  costMultiplier: number;
  level: number;
}

export interface GameState {
  faith: number;
  totalFaith: number;
  clicks: number;
  followers: number;
  fps: number;
  fervor: number;
  relics?: number;
  totalRelics?: number;
  gnosePoints?: number;
  totalGnoseEarned?: number;
  gnoseResets?: number;
  gnoseUpgradeIds?: string[];
  defeatedBossesCount?: number;
  defeatedBossIds?: string[];
  maxCurseDefeatedBossIds?: string[];
  bossCurseStacks?: number;
  tiamatDefeated?: boolean;
}

export interface AchievementProgress {
  current: number;
  target: number;
  percent: number;
  label: string;
}

export interface Achievement {
  id: string;
  name: string;
  desc: string;
  lore: string;
  icon: string;
  unlocked: boolean;
  buffText: string;
  buffType: BuffType;
  buffVal: number;
  extraBuffs?: readonly AchievementBuff[];
  check: (state: GameState) => boolean;
  getProgress: (state: GameState) => AchievementProgress;
}

export interface MechanicUnlock {
  id: string;
  name: string;
  desc: string;
  lore: string;
  symbol: string;
  cost: number;
  costCurrency: 'faith' | 'fervor';
  unlocked: boolean;
  tabId?: string;
  tabName?: string;
  prerequisiteId?: string;
}

export interface RelicUpgrade {
  id: string;
  name: string;
  desc: string;
  lore: string;
  icon: string;
  cost: number;
  level: number;
  maxLevel: number;
  effectText: (level: number, relicPoints?: number, maxLevel?: number) => string;
}

// --- Gnose (True Prestige) & Mythological Guardians Types ---

export interface GnoseUpgrade {
  id: string;
  name: string;
  title: string;
  desc: string;
  lore: string;
  icon: string;
  tier: 1 | 2 | 3 | 4;
  cost: number;
  effectText: string;
}

export interface GnoseBoss {
  id: string;
  name: string;
  title: string;
  mythology: string;
  symbol: string;
  unlocksTier: 1 | 2 | 3 | 4;
  maxHp: number;
  riftDamagePercent: number;
  riftIntervalSec: number;
  riftWindowSec: number;
  altarDamageOnMiss: number;
  /** Ambient altar integrity erosion (% per second) before cult mitigation */
  altarPressurePerSec?: number;
  /** Lifetime Gnose at which readiness reaches 100%. */
  readinessGnose: number;
  rewardName: string;
  rewardDesc: string;
  lore: string;
  faithFervorMult: number;
}

export type BossRiftKind =
  | 'standard'
  | 'anubis_scales'
  | 'hades_chains'
  | 'odin_raven'
  | 'chaos_orbit'
  | 'demiurge_ritual';

export interface BossRift {
  id: string;
  xPercent: number;
  yPercent: number;
  remainingSec: number;
  maxSec: number;
  kind?: BossRiftKind;
  attackIndex?: 0 | 1;
  groupId?: string;
  slotIndex?: number;
  scaleValue?: number;
  scaleHigherSelected?: boolean;
  chainOrder?: number;
  chainTotal?: number;
}

export interface ActiveBossMiracle {
  id: string;
  followerSlot: number;
  remainingSec: number;
  maxSec: number;
}

export interface ActiveBossBattle {
  ritualOutcome?: { id: string; side: 'center' | 'moon' | 'sun'; percent: number; remainingSec: number };
  bossId: string;
  bossHp: number;
  bossMaxHp: number;
  altarIntegrity: number;
  maxAltarIntegrity: number;
  riftSpawnTimerSec: number;
  activeRifts: BossRift[];
  riftsShattered: number;
  riftsMissed: number;
  /** Whether the Boss combat has officially begun (false while the pre-battle circle ritual is forming) */
  combatStarted?: boolean;
  /** Current boss phase (1 = Vigília, 2 = Fúria Divina below 60% HP, 3 = Apocalipse below 25% HP) */
  phase?: 1 | 2 | 3;
  /** Consecutive rifts shattered without missing any */
  comboStreak?: number;
  /** Active miracle plea on one of the Faithful in the circle (1.5s window, heals +10% Integrity) */
  activeMiracle?: ActiveBossMiracle | null;
  /** Countdown until the next Faithful miracle spawns on the circle (~10..14s) */
  miracleSpawnTimerSec?: number;
  /** Highest phase shockwave already applied (prevents duplicate 15% / 30% hits) */
  highestPhaseShocked?: 1 | 2 | 3;
  /** True when replaying a previously subjugated Guardian via "Relembrar Duelo" */
  isRematch?: boolean;
  isPractice?: boolean;
  /** Elapsed combat duration in seconds (for recording Best Subjugation Time) */
  elapsedCombatSec?: number;
  /** Wave counter used to mix normal and special attacks in Phase II */
  attackWaveCounter?: number;
  /** Actual Sphere integrity damage taken on the most recent expired rift wave */
  lastMissDamage?: number;
  /** Whether the most recent expired rift wave included a special Guardian attack */
  lastMissWasSpecial?: boolean;
  /** True when fighting the continuous 5-Boss Pantheon Rush */
  isBossRush?: boolean;
  /** 0-based index in COMBAT_BOSSES during Boss Rush (0 = Anubis .. 4 = Demiurge) */
  rushIndex?: number;
  /** Accumulated combat seconds across previous Boss Rush stages */
  rushTotalElapsedSec?: number;
  /** Accumulated successful parries across the entire Boss Rush attempt */
  rushTotalParries?: number;
}

export type HeraldId = 'anubis' | 'hades' | 'odin' | 'chaos' | 'demiurge';
export type HeraldCurrency = 'faith' | 'followers' | 'fervor' | 'relics' | 'gnose';

export interface ChaosHeraldRoll {
  currency: HeraldCurrency;
  mult: number;
}

export type ActiveHeraldState =
  | { id: 'anubis'; stance: 'active' | 'passive' }
  | { id: 'hades' }
  | { id: 'odin'; lockedParries: number }
  | { id: 'chaos'; rolls: ChaosHeraldRoll[] }
  | { id: 'demiurge'; drained: HeraldCurrency; buffed: HeraldCurrency };

export interface PendingHeraldEntitle {
  parries: number;
  durationSec: number;
}

export interface BossCombatBreakdown {
  faithBonus: number;
  followersBonus: number;
  fervorBonus: number;
  relicsBonus: number;
  incarnationBonus: number;
  gnoseBonus: number;
  achievementsBonus: number;
  totalResourceMultiplier: number;
  /** Lifetime Gnose relative to the Guardian (0 to 2; Anubis starts at 0.6). */
  cultReadiness: number;
  /** All damage sources are blocked below the attack readiness threshold. */
  canDamageBoss: boolean;
  /** Below the defense threshold, any missed attack is lethal. */
  canWithstandBoss: boolean;
  /** Lifetime Gnose used by readiness, independent of spendable balance. */
  totalGnoseEarned: number;
  readinessGnose: number;
  passiveHpFractionPerSec: number;
  passiveDps: number;
  clickHpFraction: number;
  clickDamage: number;
  riftHpFraction: number;
  riftDamage: number;
  altarDamageOnMiss: number;
  altarHealOnRift: number;
  /** Continuous Altar Integrity drain per second after defense mitigation */
  altarPressurePerSec: number;
  /** Estimated passive time to defeat boss (seconds) */
  estimatedPassiveVictorySec: number;
  /** Estimated time until Altar breaks if no rifts are shattered (seconds) */
  estimatedAltarSurvivalSec: number;
  /** Active Boss Curse stacks affecting this boss (0 for Anúbis or when uncursed, 1..5 from Hades onward) */
  curseStacks?: number;
  /** Fraction of damage mitigated by the boss due to Curse (0 to 0.80) */
  curseDamageReduction?: number;
  /** Extra damage ratio dealt by the boss due to Curse (0 to 5.0, i.e. +0% to +500%) */
  curseExtraDamageRatio?: number;
}

export interface GnoseSaveData {
  automationAccumulatorSec?: number;
  sphereAutoAccumulatorSec?: number;
  gnosePoints: number;
  totalGnoseEarned: number;
  gnoseResets: number;
  unlockedUpgrades: string[];
  defeatedBosses?: string[];
  maxCurseDefeatedBosses?: string[];
  bestBossTimesSec?: Record<string, number>;
  bossCurseTimerSec?: number;
  bossCurseStacks?: number;
  bossCurseBossId?: string | null;
  confirmReset: boolean;
  skipBossProcession?: boolean;
  autoFollowersEnabled: boolean;
  autoFervorEnabled: boolean;
  autoIncarnationEnabled?: boolean;
  /** Passive transmutation unlocked by Olho do Infinito. */
  autoRelicsEnabled?: boolean;
  autoRelicUpgradesEnabled?: boolean;
  /** Legacy income budgets are accepted on import but no longer used. */
  autoFollowersBudget?: number;
  autoFervorBudget?: number;
  activeHerald?: ActiveHeraldState | null;
  pendingHeraldEntitle?: PendingHeraldEntitle | null;
  bestBossRushTimeSec?: number | null;
  bestBossRushParries?: number;
  hadesDrainAccumulatorSec?: number;
}
