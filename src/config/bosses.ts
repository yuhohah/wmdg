import type { GnoseBoss } from '../types.js';
import { t } from '../i18n/index.js';

/** Duration (in seconds) of legacy production curse timer (kept for save compatibility) */
export const BOSS_CURSE_DURATION_SEC = 20;

/** Legacy production multiplier while bossCurseTimerSec > 0 */
export const BOSS_CURSE_MULTIPLIER = 0.75;

/** Stacking Boss Curse applied on defeat starting from Hades (removed by defeating the previous boss) */
export const BOSS_CURSE_MAX_STACKS = 5;
export const BOSS_CURSE_DAMAGE_TAKEN_REDUCTION_PER_STACK = 0.1;
export const BOSS_CURSE_MAX_DAMAGE_TAKEN_REDUCTION = 0.5;
export const BOSS_CURSE_EXTRA_DAMAGE_PER_STACK = 0.6;
export const BOSS_CURSE_MAX_EXTRA_DAMAGE = 3.0;
export const BOSS_CURSE_ATTACK_SPEED_PER_STACK = 0.05;
export const BOSS_CURSE_WINDOW_TIGHTEN_PER_STACK = 0.025;

/** Maximum Altar Integrity percentage */
export const BOSS_MAX_ALTAR_INTEGRITY = 100;

/** Combat caps apply after combining resource power with raw production. */
export const BOSS_MAX_PASSIVE_HP_PER_SEC = 0.018;
export const BOSS_MAX_CLICK_HP_FRACTION = 0.0045;
export const BOSS_MAX_RIFT_HP_FRACTION = 0.085;

/** Special boss attack damage multipliers relative to a normal unparried strike (altarDamageOnMiss). */
export const BOSS_SPECIAL_MISS_MULT = 1.75;
export const BOSS_ANUBIS_WRONG_SCALE_MULT = 2.0;
export const BOSS_HADES_CHAIN_2_MISS_MULT = 1.05;
export const BOSS_HADES_CHAIN_3_MISS_MULT = 0.85;
export const BOSS_CHAOS_SEAL_MISS_MULT = 0.85;

/** Readiness depends only on lifetime Gnose, relative to each Guardian. */
export const BOSS_DAMAGE_READINESS_THRESHOLD = 0.6;
export const BOSS_DEFENSE_READINESS_THRESHOLD = 0.8;

export const GNOSE_BOSSES: GnoseBoss[] = [
  {
    id: 'boss_anubis',
    name: 'Anúbis',
    title: 'O Pesador de Almas',
    mythology: 'Mitologia Egípcia',
    symbol: 'scales',
    unlocksTier: 1,
    maxHp: 1e18,
    riftDamagePercent: 0.04,
    riftIntervalSec: 3.6,
    riftWindowSec: 2.2,
    altarDamageOnMiss: 32,
    altarPressurePerSec: 0.08,
    readinessGnose: 4,
    rewardName: 'Balança de Maat',
    rewardDesc: 'Rompe o Selo do Tier I da Gnose e concede +50% (1,5×) de Fé/s e Fervor/s permanentes.',
    lore: 'No Salão das Duas Verdades, o chacal ancestral ergue a balança dourada para pesar o coração do seu culto contra a Pluma do Cosmos.',
    faithFervorMult: 1.5
  },
  {
    // Keep the legacy save key so previous victories and rewards remain valid.
    id: 'boss_cronos',
    name: 'Hades',
    title: 'O Senhor do Submundo',
    mythology: 'Mitologia Grega',
    symbol: 'crown',
    unlocksTier: 2,
    maxHp: 5e28,
    riftDamagePercent: 0.038,
    riftIntervalSec: 3.3,
    riftWindowSec: 2.0,
    altarDamageOnMiss: 36,
    altarPressurePerSec: 0.95,
    readinessGnose: 30,
    rewardName: 'Bidente do Submundo',
    rewardDesc: 'Rompe o Selo do Tier II da Gnose e concede +50% (1,5×) de Fé/s e Fervor/s permanentes.',
    lore: 'Do trono nas profundezas do Submundo, Hades ergue seu bidente para aprisionar as almas do culto e impedir que a luz da Esfera atravesse os portões dos mortos.',
    faithFervorMult: 1.5
  },
  {
    id: 'boss_odin',
    name: 'Odin',
    title: 'O Pai de Todos da Árvore Cósmica',
    mythology: 'Mitologia Nórdica',
    symbol: 'eye',
    unlocksTier: 3,
    maxHp: 1e38,
    riftDamagePercent: 0.036,
    riftIntervalSec: 3.0,
    riftWindowSec: 1.8,
    altarDamageOnMiss: 40,
    altarPressurePerSec: 1.25,
    readinessGnose: 450,
    rewardName: 'Runas de Yggdrasil',
    rewardDesc: 'Rompe o Selo do Tier III da Gnose e concede +50% (1,5×) de Fé/s e Fervor/s permanentes.',
    lore: 'Pendurado nos ramos do Freixo do Mundo, o deus caolho brande Gungnir para impedir que a Esfera tome para si os segredos da sabedoria cósmica e do poder supremo do culto.',
    faithFervorMult: 1.5
  },
  {
    // Keep the legacy save key so previous victories and rewards remain valid.
    id: 'boss_tiamat',
    name: 'Caos Primordial',
    title: 'O Vazio Antes da Criação',
    mythology: 'Cosmogonia Primordial',
    symbol: 'ouroboros',
    unlocksTier: 4,
    maxHp: 1e42,
    riftDamagePercent: 0.035,
    riftIntervalSec: 2.7,
    riftWindowSec: 1.65,
    altarDamageOnMiss: 46,
    altarPressurePerSec: 1.65,
    readinessGnose: 25000,
    rewardName: 'Selo da Criação (Apoteose)',
    rewardDesc: 'Rompe o Selo do Tier IV da Gnose, concede o título Crepúsculo dos Deuses e multiplica toda a Fé e Fervor por 10×.',
    lore: 'Antes dos deuses, das órbitas e da própria matéria, havia apenas o Caos. O vazio primordial desperta para dissolver a criação. Toda a força reunida pelo culto será posta à prova para que a Esfera imponha ordem ao infinito.',
    faithFervorMult: 10.0
  }
];

/** Final invader shares combat rules without adding a fifth Gnose tier. */
export const DEMIURGE_BOSS: GnoseBoss = {
  ...GNOSE_BOSSES[3], id: 'boss_demiurge', name: 'Demiurgo', title: 'O Falso Criador',
  mythology: 'Cosmogonia Gnóstica', symbol: 'eye', maxHp: 2e42, readinessGnose: 500000,
  rewardName: 'Libertação da Criação', rewardDesc: 'Encerra a invasão do Demiurgo e liberta o culto.',
  lore: 'Yaldabaoth abandona os recursos e marcha até a Esfera para reivindicar a criação.',
  faithFervorMult: 1,
};
export const COMBAT_BOSSES = [...GNOSE_BOSSES, DEMIURGE_BOSS];

const BOSS_KEY_MAP = {
  boss_anubis: {
    name: 'gnose.boss.boss_anubis.name',
    title: 'gnose.boss.boss_anubis.title',
    mythology: 'gnose.boss.boss_anubis.mythology',
    rewardName: 'gnose.boss.boss_anubis.rewardName',
    rewardDesc: 'gnose.boss.boss_anubis.rewardDesc',
    lore: 'gnose.boss.boss_anubis.lore',
  },
  boss_cronos: {
    name: 'gnose.boss.boss_cronos.name',
    title: 'gnose.boss.boss_cronos.title',
    mythology: 'gnose.boss.boss_cronos.mythology',
    rewardName: 'gnose.boss.boss_cronos.rewardName',
    rewardDesc: 'gnose.boss.boss_cronos.rewardDesc',
    lore: 'gnose.boss.boss_cronos.lore',
  },
  boss_odin: {
    name: 'gnose.boss.boss_odin.name',
    title: 'gnose.boss.boss_odin.title',
    mythology: 'gnose.boss.boss_odin.mythology',
    rewardName: 'gnose.boss.boss_odin.rewardName',
    rewardDesc: 'gnose.boss.boss_odin.rewardDesc',
    lore: 'gnose.boss.boss_odin.lore',
  },
  boss_tiamat: {
    name: 'gnose.boss.boss_tiamat.name',
    title: 'gnose.boss.boss_tiamat.title',
    mythology: 'gnose.boss.boss_tiamat.mythology',
    rewardName: 'gnose.boss.boss_tiamat.rewardName',
    rewardDesc: 'gnose.boss.boss_tiamat.rewardDesc',
    lore: 'gnose.boss.boss_tiamat.lore',
  },
  boss_demiurge: {
    name: 'gnose.boss.boss_demiurge.name',
    title: 'gnose.boss.boss_demiurge.title',
    mythology: 'gnose.boss.boss_demiurge.mythology',
    rewardName: 'gnose.boss.boss_demiurge.rewardName',
    rewardDesc: 'gnose.boss.boss_demiurge.rewardDesc',
    lore: 'gnose.boss.boss_demiurge.lore',
  },
} as const;

type KnownBossId = keyof typeof BOSS_KEY_MAP;

function isKnownBossId(id: string): id is KnownBossId {
  return Object.prototype.hasOwnProperty.call(BOSS_KEY_MAP, id);
}

export function getBossName(id: string): string {
  if (isKnownBossId(id)) return t(BOSS_KEY_MAP[id].name);
  return COMBAT_BOSSES.find((b) => b.id === id)?.name ?? id;
}

export function getBossTitle(id: string): string {
  if (isKnownBossId(id)) return t(BOSS_KEY_MAP[id].title);
  return COMBAT_BOSSES.find((b) => b.id === id)?.title ?? '';
}

export function getBossMythology(id: string): string {
  if (isKnownBossId(id)) return t(BOSS_KEY_MAP[id].mythology);
  return COMBAT_BOSSES.find((b) => b.id === id)?.mythology ?? '';
}

export function getBossRewardName(id: string): string {
  if (isKnownBossId(id)) return t(BOSS_KEY_MAP[id].rewardName);
  return COMBAT_BOSSES.find((b) => b.id === id)?.rewardName ?? '';
}

export function getBossRewardDesc(id: string): string {
  if (isKnownBossId(id)) return t(BOSS_KEY_MAP[id].rewardDesc);
  return COMBAT_BOSSES.find((b) => b.id === id)?.rewardDesc ?? '';
}

export function getBossLore(id: string): string {
  if (isKnownBossId(id)) return t(BOSS_KEY_MAP[id].lore);
  return COMBAT_BOSSES.find((b) => b.id === id)?.lore ?? '';
}
