import { t } from '../i18n/index.js';
import type { MechanicUnlock } from '../types.js';

export const initialUnlocks: MechanicUnlock[] = [
  {
    id: 'unlock_incarnation',
    name: 'Selo da Encarnação',
    desc: 'Rompe o selo que impede você de ter um corpo. Acende o Fervor (+1/s) e abre a Encarnação Sagrada.',
    lore: 'Uma Mente não arde sem um corpo. Rompido o primeiro selo, você desce ao altar e acende a chama do culto.',
    symbol: '',
    cost: 200,
    costCurrency: 'faith',
    unlocked: false,
    tabId: 'tab-incarnation',
    tabName: 'Encarnação'
  },
  {
    id: 'unlock_fervor_upgrades',
    name: 'Selo do Fervor',
    desc: 'Libera os Ritos de Fervor: gaste Fervor em melhorias do ciclo atual para cliques, fiéis e produção sem perder o bônus do pico de Fervor.',
    lore: 'Atrás deste selo está o fogo que seus fiéis alimentam. Quanto mais ele arde, mais você se lembra do que já foi.',
    symbol: '',
    cost: 5000,
    costCurrency: 'faith',
    unlocked: false,
    tabId: 'tab-fervor',
    tabName: 'Fervor',
    prerequisiteId: 'unlock_incarnation'
  },
  {
    id: 'unlock_relics',
    name: 'Selo das Relíquias',
    desc: 'Libera a Transmutação: converta sua Fé atual em Fragmentos (mantendo Fiéis, Fervor e Ritos) para restaurar Relíquias Divinas.',
    lore: 'Enquanto você dormia, deuses nasceram e morreram esquecidos. Este selo guarda o que restou deles.',
    symbol: '',
    cost: 25e9,
    costCurrency: 'faith',
    unlocked: false,
    tabId: 'tab-relics',
    tabName: 'Relíquias Divinas',
    prerequisiteId: 'unlock_fervor_upgrades'
  },
  {
    id: 'unlock_gnose',
    name: 'Selo da Gnose',
    desc: 'Libera a Ascensão Gnóstica (abrir este selo não gasta sua Fé): dissolva o culto terreno a partir de 1e15 (1.000T) de Fé para colher Gnose e abrir a Árvore Hermética permanente.',
    lore: 'Acima da matéria e das relíquias dos deuses caídos repousa o Nous puro. Quem dissolve o próprio templo renasce na geometria eterna da Esfera.',
    symbol: '',
    cost: 1e15,
    costCurrency: 'faith',
    unlocked: false,
    tabId: 'tab-gnose',
    tabName: 'Gnose',
    prerequisiteId: 'unlock_relics'
  }
];

const UNLOCK_KEY_MAP = {
  unlock_incarnation: {
    name: 'core.unlocks.unlock_incarnation.name',
    desc: 'core.unlocks.unlock_incarnation.desc',
    lore: 'core.unlocks.unlock_incarnation.lore',
    tabName: 'core.unlocks.unlock_incarnation.tabName',
  },
  unlock_fervor_upgrades: {
    name: 'core.unlocks.unlock_fervor_upgrades.name',
    desc: 'core.unlocks.unlock_fervor_upgrades.desc',
    lore: 'core.unlocks.unlock_fervor_upgrades.lore',
    tabName: 'core.unlocks.unlock_fervor_upgrades.tabName',
  },
  unlock_relics: {
    name: 'core.unlocks.unlock_relics.name',
    desc: 'core.unlocks.unlock_relics.desc',
    lore: 'core.unlocks.unlock_relics.lore',
    tabName: 'core.unlocks.unlock_relics.tabName',
  },
  unlock_gnose: {
    name: 'core.unlocks.unlock_gnose.name',
    desc: 'core.unlocks.unlock_gnose.desc',
    lore: 'core.unlocks.unlock_gnose.lore',
    tabName: 'core.unlocks.unlock_gnose.tabName',
  },
} as const;

type UnlockId = keyof typeof UNLOCK_KEY_MAP;

function isKnownUnlockId(id: string): id is UnlockId {
  return Object.prototype.hasOwnProperty.call(UNLOCK_KEY_MAP, id);
}

export function getUnlockName(id: string): string {
  if (isKnownUnlockId(id)) return t(UNLOCK_KEY_MAP[id].name);
  return initialUnlocks.find((u) => u.id === id)?.name ?? id;
}

export function getUnlockDesc(id: string): string {
  if (isKnownUnlockId(id)) return t(UNLOCK_KEY_MAP[id].desc);
  return initialUnlocks.find((u) => u.id === id)?.desc ?? '';
}

export function getUnlockLore(id: string): string {
  if (isKnownUnlockId(id)) return t(UNLOCK_KEY_MAP[id].lore);
  return initialUnlocks.find((u) => u.id === id)?.lore ?? '';
}

export function getUnlockTabName(id: string): string {
  if (isKnownUnlockId(id)) return t(UNLOCK_KEY_MAP[id].tabName);
  return initialUnlocks.find((u) => u.id === id)?.tabName ?? '';
}

