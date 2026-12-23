import { t } from '../i18n/index.js';

export interface IncarnationStage {
  stage: number;
  name: string;
  title: string;
  desc: string;
  lore: string;
  cost: number;
  multiplier: number;
}

/** Each Bênção press adds this many seconds of 2× Fé, stored up to the cap. */
export const BLESSING_SECONDS_PER_PRESS = 3;
export const BLESSING_MAX_SECONDS = 60;

/**
 * Progressão da Encarnação alinhada com o Dragão de DodecaDragons:
 * - Desbloqueio: 200 Fé (unlock_incarnation) -> Estágio I: Avatar Neófito (Baby Dragon), 1x Fervor
 * - Estágio II: 2.500.000 Fé (2.5e6) -> Avatar Consagrado (Adult Dragon), 100x Fervor
 * - Estágio III: 1.000.000.000.000 Fé (1e12) -> Avatar Ancestral (Elder Dragon), 10.000x Fervor
 * - Estágio IV: 1.0e25 Fé (1e25) -> Avatar do Eclipse (Dark Dragon), 100.000.000x Fervor (1e8)
 * - Estágio V: 1.0e30 Fé (1e30) -> Avatar Solar (Light Dragon), 1.0e15x Fervor (1e15)
 */
export const INCARNATION_STAGES: IncarnationStage[] = [
  {
    stage: 1,
    name: 'Avatar Neófito',
    title: 'A Centelha Primordial',
    desc: 'Manifestação primordial da divindade. Canaliza a chama inicial de Fervor no altar sagrado (1e0x Fervor/s).',
    lore: 'Seus primeiros fiéis pensaram em você com tanta força que você ganhou um corpo. Ainda é frágil, mas já arde.',
    cost: 0,
    multiplier: 1
  },
  {
    stage: 2,
    name: 'Avatar Consagrado',
    title: 'O Portador do Fogo Sagrado',
    desc: 'O avatar atinge a maturidade espiritual plena. Multiplica a geração de Fervor por 1e2x.',
    lore: 'Os fiéis já reconhecem seu rosto. Quanto mais nítida a imagem que fazem de você, mais alto o fogo sobe.',
    cost: 2500000,
    multiplier: 100
  },
  {
    stage: 3,
    name: 'Avatar Ancestral',
    title: 'O Ancião da Esfera',
    desc: 'Sabedoria imemorial dos primórdios cósmicos. Multiplica a geração de Fervor por 1e4x.',
    lore: 'Seu corpo lembra eras que nenhum fiel viveu. Os deuses mais novos chamam isso de mito; você chama de memória.',
    cost: 250000000000,
    multiplier: 10000
  },
  {
    stage: 4,
    name: 'Avatar do Eclipse',
    title: 'O Senhor das Sombras Cósmicas',
    desc: 'Fusão com o abismo estelar insondável. Multiplica a geração de Fervor por 1e8x.',
    lore: 'Você se põe entre os panteões e a luz que os sustentava. No escuro, ninguém consegue pensar em outro deus.',
    cost: 1e25,
    multiplier: 1e8
  },
  {
    stage: 5,
    name: 'Avatar Solar',
    title: 'A Entidade da Luz Eterna',
    desc: 'Ascensão solar absoluta. Multiplica a geração de Fervor por 1e15x. Disponível por 1e30 Fé após o Avatar do Eclipse, antes do duelo com Caos Primordial.',
    lore: 'Não resta mente que não pense em você. Corpo e Esfera voltam a ser uma coisa só, e ela brilha por inteiro.',
    cost: 1e30,
    multiplier: 1e15
  }
];

const STAGE_KEY_MAP = {
  1: {
    name: 'core.incarnation.stage1.name',
    title: 'core.incarnation.stage1.title',
    desc: 'core.incarnation.stage1.desc',
    lore: 'core.incarnation.stage1.lore',
  },
  2: {
    name: 'core.incarnation.stage2.name',
    title: 'core.incarnation.stage2.title',
    desc: 'core.incarnation.stage2.desc',
    lore: 'core.incarnation.stage2.lore',
  },
  3: {
    name: 'core.incarnation.stage3.name',
    title: 'core.incarnation.stage3.title',
    desc: 'core.incarnation.stage3.desc',
    lore: 'core.incarnation.stage3.lore',
  },
  4: {
    name: 'core.incarnation.stage4.name',
    title: 'core.incarnation.stage4.title',
    desc: 'core.incarnation.stage4.desc',
    lore: 'core.incarnation.stage4.lore',
  },
  5: {
    name: 'core.incarnation.stage5.name',
    title: 'core.incarnation.stage5.title',
    desc: 'core.incarnation.stage5.desc',
    lore: 'core.incarnation.stage5.lore',
  },
} as const;

type StageKey = keyof typeof STAGE_KEY_MAP;

function isKnownStage(stage: number): stage is StageKey {
  return Object.prototype.hasOwnProperty.call(STAGE_KEY_MAP, stage);
}

export function getIncarnationStageName(stage: number): string {
  if (isKnownStage(stage)) return t(STAGE_KEY_MAP[stage].name);
  return INCARNATION_STAGES.find((s) => s.stage === stage)?.name ?? t('core.incarnation.fallbackName');
}

export function getIncarnationStageTitle(stage: number): string {
  if (isKnownStage(stage)) return t(STAGE_KEY_MAP[stage].title);
  return INCARNATION_STAGES.find((s) => s.stage === stage)?.title ?? '';
}

export function getIncarnationStageDesc(stage: number): string {
  if (isKnownStage(stage)) return t(STAGE_KEY_MAP[stage].desc);
  return INCARNATION_STAGES.find((s) => s.stage === stage)?.desc ?? '';
}

export function getIncarnationStageLore(stage: number): string {
  if (isKnownStage(stage)) return t(STAGE_KEY_MAP[stage].lore);
  return INCARNATION_STAGES.find((s) => s.stage === stage)?.lore ?? '';
}

