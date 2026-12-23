import { t } from '../i18n/index.js';
import { formatNumber } from '../systems/numberFormat.js';
import type { RelicUpgrade } from '../types.js';

/** Relíquias Ilimitadas removes the purchase cap for these relics; Cripta Eterna preserves a fraction of their levels. */
export const ETERNAL_RELIC_COST_GROWTH = 1.15;
export const ETERNAL_RELIC_FIXED_LEVELS = 20;
export const ETERNAL_RELIC_IDS: readonly string[] = ['relic_cornucopia', 'relic_torch'];

export const initialRelicUpgrades: RelicUpgrade[] = [
  {
    id: 'relic_cornucopia',
    name: 'Cornucópia de Amalteia',
    desc: 'O chifre sagrado transborda provisões divinas perpétuas, abençoando cada segundo de devoção.',
    lore: 'O chifre que amamentou Zeus. Zeus morreu quando os homens pararam de pensar nele; o chifre, não. Ainda transborda, agora para você.',
    icon: '',
    cost: 200,
    level: 0,
    maxLevel: 20,
    effectText: (level) => t('core.relics.relic_cornucopia.effect', { pct: formatNumber(level * 20) })
  },
  {
    id: 'relic_torch',
    name: 'Tocha de Prometeu',
    desc: 'O fogo sagrado roubado dos deuses celestes incendeia a alma dos devotos com vigor renovado.',
    lore: 'Prometeu roubou o fogo dos deuses que tomaram o seu lugar. Agora ele volta para quem o acendeu primeiro: você.',
    icon: '',
    cost: 500,
    level: 0,
    maxLevel: 20,
    effectText: (level) => t('core.relics.relic_torch.effect', { pct: formatNumber(level * 20) })
  },
  {
    id: 'relic_phoenix',
    name: 'Pena Solar de Fênix',
    desc: 'Multiplica o Fervor/s por 1,5× e revela o Rito de Fervor "Ganho de Fragmentos", que multiplica os Fragmentos obtidos em cada Transmutação.',
    lore: 'A cada renascimento solar, a ave mitológica deixa para trás relíquias purificadas em chamas eternas.',
    icon: '',
    cost: 750,
    level: 0,
    maxLevel: 1,
    effectText: (level) =>
      t(level >= 1 ? 'core.relics.relic_phoenix.effectOwned' : 'core.relics.relic_phoenix.effectUnowned')
  },
  {
    id: 'relic_caduceus',
    name: 'Cajado de Hermes',
    desc: 'O cajado entalhado com serpentes sagradas reúne e conduz o rebanho com extrema suavidade.',
    lore: 'O mensageiro divino usava seu báculo para apaziguar disputas e congregar multidões sem esforço.',
    icon: '',
    cost: 1500,
    level: 0,
    maxLevel: 5,
    effectText: (level) => t('core.relics.relic_caduceus.effect', { pct: level * 5 })
  },
  {
    id: 'relic_draupnir',
    name: 'Anel Divino de Draupnir',
    desc: 'A cada segundo, rende 5% dos Fragmentos que uma Transmutação daria agora, sem gastar Fé.',
    lore: 'Odin foi esquecido, mas seu anel continua pingando ouro. Um pensamento que se multiplica sozinho: você reconhece o próprio jeito.',
    icon: '',
    cost: 2000,
    level: 0,
    maxLevel: 1,
    effectText: (level) =>
      t(level >= 1 ? 'core.relics.relic_draupnir.effectOwned' : 'core.relics.relic_draupnir.effectUnowned')
  },
  {
    id: 'relic_ark',
    name: 'Arca da Aliança Cósmica',
    desc: 'O maior saldo de Fragmentos alcançado neste ciclo multiplica sua Fé/s.',
    lore: 'Revestida em ouro sagrado e querubins celestiais, a arca manifesta o poder direto da Esfera no templo.',
    icon: '',
    cost: 15000,
    level: 0,
    maxLevel: 4,
    effectText: (level, relicPoints = 0) => {
      const mult = level > 0 ? Math.pow(Math.log10(Math.max(0, relicPoints) + 1) + 1, level * 1.2) : 1.0;
      return t('core.relics.relic_ark.effect', { mult: formatNumber(mult) });
    }
  }
];

const RELIC_KEY_MAP = {
  relic_cornucopia: {
    name: 'core.relics.relic_cornucopia.name',
    desc: 'core.relics.relic_cornucopia.desc',
    lore: 'core.relics.relic_cornucopia.lore',
  },
  relic_torch: {
    name: 'core.relics.relic_torch.name',
    desc: 'core.relics.relic_torch.desc',
    lore: 'core.relics.relic_torch.lore',
  },
  relic_phoenix: {
    name: 'core.relics.relic_phoenix.name',
    desc: 'core.relics.relic_phoenix.desc',
    lore: 'core.relics.relic_phoenix.lore',
  },
  relic_caduceus: {
    name: 'core.relics.relic_caduceus.name',
    desc: 'core.relics.relic_caduceus.desc',
    lore: 'core.relics.relic_caduceus.lore',
  },
  relic_draupnir: {
    name: 'core.relics.relic_draupnir.name',
    desc: 'core.relics.relic_draupnir.desc',
    lore: 'core.relics.relic_draupnir.lore',
  },
  relic_ark: {
    name: 'core.relics.relic_ark.name',
    desc: 'core.relics.relic_ark.desc',
    lore: 'core.relics.relic_ark.lore',
  },
} as const;

type RelicId = keyof typeof RELIC_KEY_MAP;

function isKnownRelicId(id: string): id is RelicId {
  return Object.prototype.hasOwnProperty.call(RELIC_KEY_MAP, id);
}

export function getRelicName(id: string): string {
  if (isKnownRelicId(id)) return t(RELIC_KEY_MAP[id].name);
  return initialRelicUpgrades.find((r) => r.id === id)?.name ?? id;
}

export function getRelicDesc(id: string): string {
  if (isKnownRelicId(id)) return t(RELIC_KEY_MAP[id].desc);
  return initialRelicUpgrades.find((r) => r.id === id)?.desc ?? '';
}

export function getRelicLore(id: string): string {
  if (isKnownRelicId(id)) return t(RELIC_KEY_MAP[id].lore);
  return initialRelicUpgrades.find((r) => r.id === id)?.lore ?? '';
}

