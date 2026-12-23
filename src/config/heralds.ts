import type { ActiveHeraldState, ChaosHeraldRoll, HeraldCurrency, HeraldId } from '../types.js';

export const HERALD_CURRENCIES: readonly HeraldCurrency[] = [
  'faith',
  'followers',
  'fervor',
  'relics',
  'gnose',
] as const;

export const HERALD_IDS: readonly HeraldId[] = [
  'anubis',
  'hades',
  'odin',
  'chaos',
  'demiurge',
] as const;

export const HERALD_BALANCE = {
  /** Integrity restored after defeating each intermediate boss (1..4) in Boss Rush. */
  bossRushHealPerStage: 25,
  anubis: {
    activeClickMult: 250,
    activeBonusCritChance: 0.25,
    activePassivePenaltyMult: 0.1,
    passiveProductionMult: 35,
  },
  odin: {
    parryWeight: 0.35,
    cycleMiracleWeight: 0.5,
    totalMiracleLogWeight: 0.1,
  },
  hades: {
    drainFractionPerSec: 0.02,
    minAliveFollowers: 1,
    sacrificeWeight: 0.12,
    sacrificeExponent: 0.85,
  },
  chaos: {
    doubleCurrencyChance: 0.01,
    minMult: 1.5,
    maxMult: 500,
    skewExponent: 4.5,
  },
  demiurge: {
    buffedResourceMult: 120,
    buffedGnoseMult: 4.5,
  },
} as const;

export interface HeraldDefinition {
  id: HeraldId;
  bossId: string;
  symbol: string;
}

export const HERALD_DEFINITIONS: readonly HeraldDefinition[] = [
  { id: 'anubis', bossId: 'boss_anubis', symbol: 'scales' },
  { id: 'hades', bossId: 'boss_cronos', symbol: 'crown' },
  { id: 'odin', bossId: 'boss_odin', symbol: 'eye' },
  { id: 'chaos', bossId: 'boss_tiamat', symbol: 'ouroboros' },
  { id: 'demiurge', bossId: 'boss_demiurge', symbol: 'orb' },
] as const;

export function isHeraldCurrency(value: unknown): value is HeraldCurrency {
  return typeof value === 'string' && (HERALD_CURRENCIES as readonly string[]).includes(value);
}

export function isHeraldId(value: unknown): value is HeraldId {
  return typeof value === 'string' && (HERALD_IDS as readonly string[]).includes(value);
}

export function isValidActiveHeraldState(value: unknown): value is ActiveHeraldState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  switch (v.id) {
    case 'anubis':
      return v.stance === 'active' || v.stance === 'passive';
    case 'hades':
      return true;
    case 'odin':
      return typeof v.lockedParries === 'number' && Number.isInteger(v.lockedParries) && v.lockedParries >= 0;
    case 'chaos': {
      if (!Array.isArray(v.rolls) || v.rolls.length < 1 || v.rolls.length > 2) return false;
      const seen = new Set<string>();
      for (const roll of v.rolls) {
        if (!roll || typeof roll !== 'object') return false;
        const r = roll as Record<string, unknown>;
        if (!isHeraldCurrency(r.currency)) return false;
        if (seen.has(r.currency)) return false;
        seen.add(r.currency);
        if (typeof r.mult !== 'number' || !Number.isFinite(r.mult) || r.mult < 1) return false;
      }
      return true;
    }
    case 'demiurge':
      return isHeraldCurrency(v.drained) && isHeraldCurrency(v.buffed) && v.drained !== v.buffed;
    default:
      return false;
  }
}

export function rollChaosSingleMultiplier(random: () => number = Math.random): number {
  const u = Math.max(0, Math.min(0.999999999999, random()));
  const { minMult, maxMult, skewExponent } = HERALD_BALANCE.chaos;
  const raw = minMult + (maxMult - minMult) * Math.pow(u, skewExponent);
  return Number(raw.toFixed(2));
}

export function rollChaosHeraldBuffs(random: () => number = Math.random): ChaosHeraldRoll[] {
  const count = random() < HERALD_BALANCE.chaos.doubleCurrencyChance ? 2 : 1;
  const pool: HeraldCurrency[] = [...HERALD_CURRENCIES];
  const rolls: ChaosHeraldRoll[] = [];
  for (let i = 0; i < count && pool.length > 0; i++) {
    const idx = Math.min(pool.length - 1, Math.floor(Math.max(0, random()) * pool.length));
    const [currency] = pool.splice(idx, 1);
    rolls.push({
      currency,
      mult: rollChaosSingleMultiplier(random),
    });
  }
  return rolls;
}

export function calculateOdinHeraldMultiplier(
  lockedParries: number,
  miraclesThisRun: number,
  totalMiracles: number
): number {
  const p = Math.max(0, lockedParries);
  const mCycle = Math.max(0, miraclesThisRun);
  const mTotal = Math.max(mCycle, totalMiracles);
  const { parryWeight, cycleMiracleWeight, totalMiracleLogWeight } = HERALD_BALANCE.odin;
  const parryFactor = 1 + parryWeight * p;
  const miracleFactor =
    1 + cycleMiracleWeight * Math.sqrt(mCycle) + totalMiracleLogWeight * Math.log1p(mTotal);
  return parryFactor * miracleFactor;
}

export function calculateHadesHeraldMultiplier(sacrificedThisRun: number): number {
  const s = Math.max(0, sacrificedThisRun);
  if (s <= 0) return 1;
  const { sacrificeWeight, sacrificeExponent } = HERALD_BALANCE.hades;
  return Math.pow(1 + sacrificeWeight * s, sacrificeExponent);
}
