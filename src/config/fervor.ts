import { t } from '../i18n/index.js';
import type { FervorUpgrade } from '../types.js';

export const BASE_FERVOR_RATE = 1.0;

export const initialFervorUpgrades: FervorUpgrade[] = [
  {
    id: 'fu_prod',
    name: 'Produção de Fervor',
    desc: 'Intensifica a chama interior do culto, gerando mais Fervor por segundo.',
    lore: '<strong>Rito: Alimentar a Chama.</strong> Seus fiéis lançam preces ao fogo dia e noite, e o Fervor sobe mais rápido.',
    icon: '',
    baseCost: 50,
    costMultiplier: 1.8,
    level: 0
  },
  {
    id: 'fu_effect',
    name: 'Efeito do Fervor',
    desc: 'Amplifica o bônus místico que todo o Fervor acumulado concede à geração de Fé.',
    lore: '<strong>Rito: Brasa Reveladora.</strong> Diante da brasa certa, até a dúvida vira combustível: cada ponto de Fervor fortalece mais a sua Fé.',
    icon: '',
    baseCost: 100,
    costMultiplier: 2.0,
    level: 0
  },
  {
    id: 'fu_click',
    name: 'Fé por Clique',
    desc: 'Multiplica a Fé obtida a cada clique na Esfera.',
    lore: '<strong>Rito: Pulso em Brasa.</strong> Sua vontade arde, e cada pulso seu queima mais fundo nas mentes mortais.',
    icon: '',
    baseCost: 100,
    costMultiplier: 1.4,
    level: 0
  },
  {
    id: 'fu_followers',
    name: 'Fé/s por Fiéis',
    desc: 'Acende o fervor nos corações dos Fiéis Devotos, multiplicando sua devoção passiva.',
    lore: '<strong>Rito: Coro das Tochas.</strong> Uma voz é uma prece; mil vozes ao redor do fogo são um único pensamento. Quanto mais fiéis, mais cada um rende.',
    icon: '',
    baseCost: 500,
    costMultiplier: 1.5,
    level: 0
  },
  {
    id: 'fu_synergy',
    name: 'Fervor/s por Fé',
    desc: 'Converte a densidade de Fé acumulada em combustível puro para a chama do Fervor.',
    lore: '<strong>Rito: Óleo da Devoção.</strong> A Fé guardada não é desperdício: derramada no fogo, faz o Fervor subir.',
    icon: '',
    baseCost: 500,
    costMultiplier: 2.5,
    level: 0
  },
  {
    id: 'fu_relics',
    name: 'Ganho de Fragmentos',
    desc: 'Multiplica os Fragmentos obtidos a cada Transmutação.',
    lore: '<strong>Rito: Cinzas da Fênix.</strong> Das cinzas, a Transmutação aprende a render mais Fragmentos a cada vez.',
    icon: '',
    baseCost: 20000000,
    costMultiplier: 5.0,
    level: 0
  }
];

const FERVOR_KEY_MAP = {
  fu_prod: {
    name: 'core.fervor.fu_prod.name',
    desc: 'core.fervor.fu_prod.desc',
    lore: 'core.fervor.fu_prod.lore',
  },
  fu_effect: {
    name: 'core.fervor.fu_effect.name',
    desc: 'core.fervor.fu_effect.desc',
    lore: 'core.fervor.fu_effect.lore',
  },
  fu_click: {
    name: 'core.fervor.fu_click.name',
    desc: 'core.fervor.fu_click.desc',
    lore: 'core.fervor.fu_click.lore',
  },
  fu_followers: {
    name: 'core.fervor.fu_followers.name',
    desc: 'core.fervor.fu_followers.desc',
    lore: 'core.fervor.fu_followers.lore',
  },
  fu_synergy: {
    name: 'core.fervor.fu_synergy.name',
    desc: 'core.fervor.fu_synergy.desc',
    lore: 'core.fervor.fu_synergy.lore',
  },
  fu_relics: {
    name: 'core.fervor.fu_relics.name',
    desc: 'core.fervor.fu_relics.desc',
    lore: 'core.fervor.fu_relics.lore',
  },
} as const;

type FervorUpgradeId = keyof typeof FERVOR_KEY_MAP;

function isKnownFervorUpgradeId(id: string): id is FervorUpgradeId {
  return Object.prototype.hasOwnProperty.call(FERVOR_KEY_MAP, id);
}

export function getFervorUpgradeName(id: string): string {
  if (isKnownFervorUpgradeId(id)) return t(FERVOR_KEY_MAP[id].name);
  return initialFervorUpgrades.find((u) => u.id === id)?.name ?? id;
}

export function getFervorUpgradeDesc(id: string): string {
  if (isKnownFervorUpgradeId(id)) return t(FERVOR_KEY_MAP[id].desc);
  return initialFervorUpgrades.find((u) => u.id === id)?.desc ?? '';
}

export function getFervorUpgradeLore(id: string): string {
  if (isKnownFervorUpgradeId(id)) return t(FERVOR_KEY_MAP[id].lore);
  return initialFervorUpgrades.find((u) => u.id === id)?.lore ?? '';
}

export { getFervorUpgradeMultiplier } from '../systems/calculations.js';
