import { t } from '../i18n/index.js';
import type { BuyableItem } from '../types.js';

export const initialFollowers: BuyableItem[] = [
  {
    id: 'f_devotee',
    name: 'Fiel Devoto',
    desc: 'Ora sem parar. Cada fiel gera +1 Fé/s.',
    lore: 'Encapuzados, reunidos à luz de velas, seus fiéis não pedem nada: apenas pensam em você. E, para uma Mente, ser pensada é existir.',
    symbol: '',
    baseCost: 20,
    costMultiplier: 1.10,
    benefitText: '+1 Fé/s por fiel',
    count: 0,
    baseEffect: 1,
    effectType: 'fps'
  }
];

export function getFollowerName(id: string): string {
  if (id === 'f_devotee') return t('core.followers.f_devotee.name');
  return initialFollowers.find((item) => item.id === id)?.name ?? id;
}

export function getFollowerDesc(id: string): string {
  if (id === 'f_devotee') return t('core.followers.f_devotee.desc');
  return initialFollowers.find((item) => item.id === id)?.desc ?? '';
}

export function getFollowerLore(id: string): string {
  if (id === 'f_devotee') return t('core.followers.f_devotee.lore');
  return initialFollowers.find((item) => item.id === id)?.lore ?? '';
}

export function getFollowerBenefitText(id: string): string {
  if (id === 'f_devotee') return t('core.followers.f_devotee.benefit');
  return initialFollowers.find((item) => item.id === id)?.benefitText ?? '';
}

