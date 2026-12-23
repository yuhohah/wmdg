import type { GnoseUpgrade } from '../types.js';
import { getLocale, t } from '../i18n/index.js';

/** Minimum Fé required to perform a Gnose Prestige Reset (1 Quatrilhão / 1e15, matching DodecaDragons Magic) */
export const GNOSE_MIN_FAITH_REQ = 1e15;

export const GNOSE_TIER_LABELS: Record<1 | 2 | 3 | 4, string> = {
  1: 'I. DESPERTAR & AUTOMAÇÃO',
  2: 'II. PERSISTÊNCIA & ECONOMIA',
  3: 'III. PODER DO CULTO',
  4: 'IV. APOTEOSE'
};

export const GNOSE_SEAL_UPGRADES: Readonly<Record<string, string>> = {
  gn_memoria_selos: 'unlock_incarnation',
};
export const GNOSE_FORMULAS = {
  followerCostStep: 0.01,
  followerCostFactor: 0.4,
  fervorProductionBase: 2.18,
  fervorRitualCostStep: 0.05,
  ritualCostFactor: 0.8,
  relicDirectMultiplier: 2.5,
  relicProductionBase: 3.1,
  relicCostStep: 0.1,
  harmonicBonus: 2,
  harmonicHalfSaturation: 500,
  opusRetention: 0.65,
  empyreanBonusPerStage: 0.15,
  arkBonusPerLevel: 0.25,
  autoTransmutationFraction: 0.1,
} as const;

/** Fixed campaign prices. Within each tier, cheaper nodes appear first.
 * Calibrated without generic production per node. Paired investments remain comparable;
 * the final node improves passive Transmutation. All paths stay purchasable. */
export const GNOSE_UPGRADES: GnoseUpgrade[] = [
  {
    id: 'gn_memoria_selos',
    name: 'Memória Hermética',
    title: 'Tábuas Inquebráveis',
    desc: 'Abre o Selo da Encarnação imediatamente e o mantém aberto após cada Ascensão (os estágios da Encarnação continuam reiniciando ao ascender). Também libera Converter Máximo nos Fiéis e a opção Compra máxima nos painéis de Ritos e Relíquias.',
    lore: 'O que foi gravado na Tábua de Esmeralda não pode ser selado novamente pelos séculos mortais.',
    icon: 'scroll',
    tier: 1,
    cost: 2,
    effectText: 'Mantém o Selo da Encarnação aberto ao ascender · libera Compra máxima em Fiéis, Ritos e Relíquias',
  },
  {
    id: 'gn_init_fervor',
    name: 'Chama Astral',
    title: 'Fogo Inextinguível',
    desc: 'Aprimora permanentemente o Rito "Produção de Fervor": cada nível multiplica o Fervor por 2,18× em vez de 2× (+9% acumulativo por nível, gerando ~2,5× mais Fervor no nível 50) e o preço sobe +75% por nível em vez de +80% (~76% mais barato no nível 50).',
    lore: 'O fogo que arde acima das esferas planetárias não precisa de lenha terrena para consumir o firmamento.',
    icon: 'fervor',
    tier: 1,
    cost: 4,
    effectText: 'Fortalece e barateia cada nível do Rito "Produção de Fervor" (~2,5× Fervor e −76% custo no nv. 50)',
  },
  {
    id: 'gn_automation',
    name: 'Culto e Ruptura Autônomos',
    title: 'Devoção e Abertura dos Selos',
    desc: 'A cada segundo, abre automaticamente os Selos fechados que você já puder pagar (o Selo da Gnose abre sem gastar Fé) e converte o máximo de Fiéis possível com a Fé restante. Você pode pausar a conversão automática no painel dos Fiéis.',
    lore: 'As mentes mortais caminham em sonhos até o pátio da catedral, e cada grilhão se rompe no instante em que a devoção alcança o seu preço.',
    icon: 'gear',
    tier: 1,
    cost: 6,
    effectText: 'Abre Selos e converte o máximo de Fiéis automaticamente a cada 1 s usando sua Fé',
  },
  {
    id: 'gn_relic_gain',
    name: 'Alquimia Astral',
    title: 'Matéria Transfigurada',
    desc: 'Multiplica imediatamente por 2,5× os Fragmentos obtidos em cada Transmutação (mesmo antes de restaurar a Fênix) e aprimora o Rito "Ganho de Fragmentos" (revelado pela Fênix): cada nível multiplica por 3,1× em vez de 3× e sobe de preço mais devagar (no nível 20, rende ~3× mais Fragmentos custando ~33% menos).',
    lore: 'O cadinho revela a essência que já repousava na matéria.',
    icon: 'gem',
    tier: 1,
    cost: 8,
    effectText: '2,5× Fragmentos na Transmutação · fortalece e barateia o Rito "Ganho de Fragmentos" (~3× no nv. 20)',
  },
  {
    id: 'gn_unlimited_relics',
    name: 'Relíquias Ilimitadas',
    title: 'Transbordo do Opus',
    desc: 'Remove o limite de nível 20 da Cornucópia de Amalteia e da Tocha de Prometeu. Os primeiros 20 níveis mantêm o preço fixo; a partir do 21º, cada novo nível custa +15% a mais que o anterior. As demais Relíquias mantêm seus limites (para manter níveis ao ascender, assimile Cripta Eterna).',
    lore: 'O chifre não seca e o fogo roubado não se apaga; bastava romper o selo que os continha.',
    icon: 'ouroboros',
    tier: 1,
    cost: 10,
    effectText: 'Remove o limite de nv. 20 de Cornucópia e Tocha (+15% de custo por nível após o 20º)',
  },
  {
    id: 'gn_init_faith',
    name: 'Emanação Primordial',
    title: 'Centelha do Nous',
    desc: 'Reduz a subida de preço dos Fiéis de +10% para +9% por compra (acumula com o Cajado de Hermes até o mínimo de +5%), faz o total de Fiéis aumentar toda a Fé (+25% com 100 Fiéis; +50% com 400) e garante 1.000 Fé logo após comprar ou ascender.',
    lore: 'Mesmo quando o templo retorna ao pó, a primeira centelha do Nous permanece acesa na memória da Esfera.',
    icon: 'star',
    tier: 2,
    cost: 20,
    effectText: 'Fiéis sobem +9% de preço por compra (antes +10%) · Fiéis aumentam toda a Fé (+25% com 100) · inicia com 1.000 Fé',
  },
  {
    id: 'gn_keep_relics',
    name: 'Cripta Eterna',
    title: 'Preservação do Opus Magnum',
    desc: 'Ao ascender, preserva 100% dos níveis das Relíquias com limite (Fênix, Cajado, Draupnir e Arca) e 50% dos níveis da Cornucópia de Amalteia e da Tocha de Prometeu (arredondados para baixo). Nota: o bônus da Arca volta a crescer assim que você obtiver Fragmentos no novo ciclo.',
    lore: 'As relíquias dos deuses esquecidos foram fundidas ao próprio núcleo da Esfera, tornando-se imunes à dissolução dos ciclos.',
    icon: 'urn',
    tier: 2,
    cost: 25,
    effectText: 'Ao ascender, mantém 50% dos níveis de Cornucópia e Tocha e 100% das demais Relíquias',
  },
  {
    id: 'gn_ritual_relic_automation',
    name: 'Liturgia e Oficina Autônomas',
    title: 'Ritos e Artífices sem Vigília',
    desc: 'A cada segundo, compra níveis de Ritos de Fervor e restaura Relíquias automaticamente. Segue a caixa Compra máxima de cada painel (desmarcada: 1 nível por vez; marcada: máximo possível), priorizando a Fênix e o melhor custo-benefício. Pode ser pausada em cada painel.',
    lore: 'Os cânticos mantêm a chama e as cinzas transmutadas encontram seu lugar nas obras dos antigos deuses, sem aguardar a mão da Esfera.',
    icon: 'gear',
    tier: 2,
    cost: 30,
    effectText: 'Compra Ritos e Relíquias automaticamente a cada 1 s · usa Compra máxima se ativa no painel',
  },
  {
    id: 'gn_bencao_eterna',
    name: 'Vigília Perpétua',
    title: 'Êxtase Sem Fim',
    desc: 'Mantém a Bênção da Encarnação sempre ativa (2× Fé/s sem precisar clicar para recarregar; não altera a Fé por clique) e evolui automaticamente para o próximo estágio da Encarnação a cada segundo quando houver Fé suficiente. Pode ser pausada no painel da Encarnação.',
    lore: 'Quando o Profeta contempla a Gnose, sua prece deixa de ser um sopro passageiro e se torna um estado eterno do ser.',
    icon: 'hourglass',
    tier: 2,
    cost: 48,
    effectText: 'Bênção permanente (2× Fé/s) · evolui estágios da Encarnação automaticamente a cada 1 s',
  },
  {
    id: 'gn_followers_syn',
    name: 'Congregação Esférica',
    title: 'Ressonância dos Devotos',
    desc: 'Substitui o bônus de Fé dos Fiéis da Emanação Primordial por uma sinergia muito mais forte sobre Fé por clique e Fé/s: com 100 Fiéis, salta de 1,25× para 11×; com 400 Fiéis, de 1,5× para 21×.',
    lore: 'Cada mente devota passa a refletir todas as outras como espelhos dispostos no interior de uma esfera perfeita.',
    icon: 'followers',
    tier: 2,
    cost: 150,
    effectText: 'Fiéis multiplicam toda a Fé (11× com 100 Fiéis · 21× com 400 · substitui bônus da Emanação Primordial)',
  },
  {
    id: 'gn_followers_economy',
    name: 'Convergência dos Fiéis',
    title: 'O Chamado Unificado',
    desc: 'Reduz em 60% o preço base de todos os Fiéis (compras individuais, em lote e automáticas). Como cada Fiel seguinte sobe de preço em 5% a 10%, esse desconto permite sustentar cerca de 10 a 19 Fiéis extras com a mesma Fé.',
    lore: 'Cada voz reunida torna o chamado seguinte mais fácil de ouvir.',
    icon: 'followers',
    tier: 3,
    cost: 750,
    effectText: '−60% no preço de compra dos Fiéis (~10 a 19 Fiéis extras com a mesma Fé)',
  },
  {
    id: 'gn_followers_cubic',
    name: 'Coro Harmônico',
    title: 'Geometria Sagrada',
    desc: 'Evolui a sinergia da Congregação Esférica sobre Fé por clique e Fé/s conforme o culto cresce: atinge 14,3× com 100 Fiéis, 45,7× com 500 Fiéis e chega perto de 3× o valor da Congregação Esférica em cultos ainda maiores.',
    lore: 'Três dimensões da mente, três oitavas do cântico: a devoção coletiva cresce a cada alma convertida.',
    icon: 'gem',
    tier: 3,
    cost: 1_200,
    effectText: 'Amplia a sinergia dos Fiéis em até 3× (14,3× com 100 Fiéis · 45,7× com 500 Fiéis)',
  },
  {
    id: 'gn_gnose_mult',
    name: 'Olho de Trismegisto',
    title: 'Tríplice Sabedoria',
    desc: 'Melhora a fórmula de ganho de Gnose ao ascender, rendendo cada vez mais em Ascensões grandes: uma Ascensão que daria 1.000 Gnose passa a render ~1.320 (+32%); 10.000 passa a ~14.500 (+45%); e 100.000 passa a ~158.000 (+58%).',
    lore: 'Três vezes grande é aquele que enxerga simultaneamente o abismo mortal, o fogo astral e a mente divina.',
    icon: 'eye',
    tier: 3,
    cost: 6_000,
    effectText: 'Aumenta a Gnose ganha em cada Ascensão (Ascensão de 1K → ~1,32K · 100K → ~158K)',
  },
  {
    id: 'gn_eternal_memory',
    name: 'Memória do Opus',
    title: 'Herança dos Artífices',
    desc: 'Aprimora a Cripta Eterna: aumenta de 50% para 65% a fração de níveis mantidos da Cornucópia de Amalteia e da Tocha de Prometeu em cada Ascensão (arredondados para baixo).',
    lore: 'O fogo dos artífices grava na matéria aquilo que nem os ciclos conseguem apagar.',
    icon: 'urn',
    tier: 3,
    cost: 9_000,
    effectText: 'Com Cripta Eterna: Cornucópia e Tocha mantêm 65% dos níveis ao ascender (antes 50%)',
  },
  {
    id: 'gn_apotheosis',
    name: 'Gnosis Suprema',
    title: 'A Circunferência Infinita',
    desc: 'Reduz permanentemente em 20% o custo em Fervor de todos os níveis dos Ritos de Fervor (acumula com a redução de escala de Chama Astral e Alquimia Astral).',
    lore: 'O centro está em toda parte; a circunferência, em lugar nenhum. A Esfera recorda sua plenitude anterior à criação.',
    icon: 'crown',
    tier: 4,
    cost: 75_000,
    effectText: '−20% no preço de todos os Ritos de Fervor',
  },
  {
    id: 'gn_empyrean_fire',
    name: 'Fogo Empíreo',
    title: 'A Chama do Firmamento',
    desc: 'Aumenta o Fervor/s em +15% para cada estágio da Encarnação acima do Neófito: +15% no Consagrado (2º), +30% no Ancestral (3º), +45% no Eclipse (4º) e +60% no Solar (5º).',
    lore: 'A chama já não consome o altar: ilumina o próprio firmamento.',
    icon: 'sun',
    tier: 4,
    cost: 95_000,
    effectText: '+15% de Fervor/s por estágio da Encarnação além do 1º (até +60% no 5º estágio)',
  },
  {
    id: 'gn_perfect_opus',
    name: 'Opus Perfeito',
    title: 'A Matéria Consumada',
    desc: 'Fortalece o multiplicador de Fé/s da Arca da Aliança Cósmica em +25% para cada nível restaurado da Arca, chegando a +100% (o dobro do multiplicador) no nível máximo (4/4).',
    lore: 'Nada se perde no último fogo: toda matéria encontra sua forma sagrada.',
    icon: 'gem',
    tier: 4,
    cost: 115_000,
    effectText: 'Aumenta o efeito da Arca da Aliança Cósmica em +25% por nível (até 2× no nv. 4)',
  },
  {
    id: 'gn_omniscience',
    name: 'Olho do Infinito',
    title: 'Visão Panóptica',
    desc: 'Libera a Auto-Transmutação (com opção de pausa nas Relíquias), gerando a cada segundo 10% dos Fragmentos que uma Transmutação renderia agora, sem consumir sua Fé. Somado ao Anel de Draupnir (+5%/s), chega a 15%/s.',
    lore: 'Aquele que tudo vê não apenas compreende o universo: ele se torna a própria mente que o concebe.',
    icon: 'orb',
    tier: 4,
    cost: 200_000,
    effectText: 'Auto-Transmutação: gera +10% da Transmutação/s sem gastar Fé (15%/s com Draupnir)',
  }
];

const GNOSE_TIER_KEY_MAP = {
  1: 'gnose.tier.1',
  2: 'gnose.tier.2',
  3: 'gnose.tier.3',
  4: 'gnose.tier.4',
} as const;

export function getGnoseTierLabel(tier: 1 | 2 | 3 | 4): string {
  return t(GNOSE_TIER_KEY_MAP[tier]);
}

const GNOSE_UPGRADE_KEY_MAP = {
  gn_memoria_selos: {
    name: 'gnose.node.gn_memoria_selos.name',
    title: 'gnose.node.gn_memoria_selos.title',
    desc: 'gnose.node.gn_memoria_selos.desc',
    lore: 'gnose.node.gn_memoria_selos.lore',
    effect: 'gnose.node.gn_memoria_selos.effect',
  },
  gn_init_fervor: {
    name: 'gnose.node.gn_init_fervor.name',
    title: 'gnose.node.gn_init_fervor.title',
    desc: 'gnose.node.gn_init_fervor.desc',
    lore: 'gnose.node.gn_init_fervor.lore',
    effect: 'gnose.node.gn_init_fervor.effect',
  },
  gn_automation: {
    name: 'gnose.node.gn_automation.name',
    title: 'gnose.node.gn_automation.title',
    desc: 'gnose.node.gn_automation.desc',
    lore: 'gnose.node.gn_automation.lore',
    effect: 'gnose.node.gn_automation.effect',
  },
  gn_relic_gain: {
    name: 'gnose.node.gn_relic_gain.name',
    title: 'gnose.node.gn_relic_gain.title',
    desc: 'gnose.node.gn_relic_gain.desc',
    lore: 'gnose.node.gn_relic_gain.lore',
    effect: 'gnose.node.gn_relic_gain.effect',
  },
  gn_unlimited_relics: {
    name: 'gnose.node.gn_unlimited_relics.name',
    title: 'gnose.node.gn_unlimited_relics.title',
    desc: 'gnose.node.gn_unlimited_relics.desc',
    lore: 'gnose.node.gn_unlimited_relics.lore',
    effect: 'gnose.node.gn_unlimited_relics.effect',
  },
  gn_init_faith: {
    name: 'gnose.node.gn_init_faith.name',
    title: 'gnose.node.gn_init_faith.title',
    desc: 'gnose.node.gn_init_faith.desc',
    lore: 'gnose.node.gn_init_faith.lore',
    effect: 'gnose.node.gn_init_faith.effect',
  },
  gn_keep_relics: {
    name: 'gnose.node.gn_keep_relics.name',
    title: 'gnose.node.gn_keep_relics.title',
    desc: 'gnose.node.gn_keep_relics.desc',
    lore: 'gnose.node.gn_keep_relics.lore',
    effect: 'gnose.node.gn_keep_relics.effect',
  },
  gn_ritual_relic_automation: {
    name: 'gnose.node.gn_ritual_relic_automation.name',
    title: 'gnose.node.gn_ritual_relic_automation.title',
    desc: 'gnose.node.gn_ritual_relic_automation.desc',
    lore: 'gnose.node.gn_ritual_relic_automation.lore',
    effect: 'gnose.node.gn_ritual_relic_automation.effect',
  },
  gn_bencao_eterna: {
    name: 'gnose.node.gn_bencao_eterna.name',
    title: 'gnose.node.gn_bencao_eterna.title',
    desc: 'gnose.node.gn_bencao_eterna.desc',
    lore: 'gnose.node.gn_bencao_eterna.lore',
    effect: 'gnose.node.gn_bencao_eterna.effect',
  },
  gn_followers_syn: {
    name: 'gnose.node.gn_followers_syn.name',
    title: 'gnose.node.gn_followers_syn.title',
    desc: 'gnose.node.gn_followers_syn.desc',
    lore: 'gnose.node.gn_followers_syn.lore',
    effect: 'gnose.node.gn_followers_syn.effect',
  },
  gn_followers_economy: {
    name: 'gnose.node.gn_followers_economy.name',
    title: 'gnose.node.gn_followers_economy.title',
    desc: 'gnose.node.gn_followers_economy.desc',
    lore: 'gnose.node.gn_followers_economy.lore',
    effect: 'gnose.node.gn_followers_economy.effect',
  },
  gn_followers_cubic: {
    name: 'gnose.node.gn_followers_cubic.name',
    title: 'gnose.node.gn_followers_cubic.title',
    desc: 'gnose.node.gn_followers_cubic.desc',
    lore: 'gnose.node.gn_followers_cubic.lore',
    effect: 'gnose.node.gn_followers_cubic.effect',
  },
  gn_gnose_mult: {
    name: 'gnose.node.gn_gnose_mult.name',
    title: 'gnose.node.gn_gnose_mult.title',
    desc: 'gnose.node.gn_gnose_mult.desc',
    lore: 'gnose.node.gn_gnose_mult.lore',
    effect: 'gnose.node.gn_gnose_mult.effect',
  },
  gn_eternal_memory: {
    name: 'gnose.node.gn_eternal_memory.name',
    title: 'gnose.node.gn_eternal_memory.title',
    desc: 'gnose.node.gn_eternal_memory.desc',
    lore: 'gnose.node.gn_eternal_memory.lore',
    effect: 'gnose.node.gn_eternal_memory.effect',
  },
  gn_apotheosis: {
    name: 'gnose.node.gn_apotheosis.name',
    title: 'gnose.node.gn_apotheosis.title',
    desc: 'gnose.node.gn_apotheosis.desc',
    lore: 'gnose.node.gn_apotheosis.lore',
    effect: 'gnose.node.gn_apotheosis.effect',
  },
  gn_empyrean_fire: {
    name: 'gnose.node.gn_empyrean_fire.name',
    title: 'gnose.node.gn_empyrean_fire.title',
    desc: 'gnose.node.gn_empyrean_fire.desc',
    lore: 'gnose.node.gn_empyrean_fire.lore',
    effect: 'gnose.node.gn_empyrean_fire.effect',
  },
  gn_perfect_opus: {
    name: 'gnose.node.gn_perfect_opus.name',
    title: 'gnose.node.gn_perfect_opus.title',
    desc: 'gnose.node.gn_perfect_opus.desc',
    lore: 'gnose.node.gn_perfect_opus.lore',
    effect: 'gnose.node.gn_perfect_opus.effect',
  },
  gn_omniscience: {
    name: 'gnose.node.gn_omniscience.name',
    title: 'gnose.node.gn_omniscience.title',
    desc: 'gnose.node.gn_omniscience.desc',
    lore: 'gnose.node.gn_omniscience.lore',
    effect: 'gnose.node.gn_omniscience.effect',
  },
} as const;

type KnownGnoseUpgradeId = keyof typeof GNOSE_UPGRADE_KEY_MAP;

function isKnownGnoseUpgradeId(id: string): id is KnownGnoseUpgradeId {
  return Object.prototype.hasOwnProperty.call(GNOSE_UPGRADE_KEY_MAP, id);
}

export function getGnoseUpgradeName(id: string): string {
  if (isKnownGnoseUpgradeId(id)) return t(GNOSE_UPGRADE_KEY_MAP[id].name);
  return GNOSE_UPGRADES.find((u) => u.id === id)?.name ?? id;
}

export function getGnoseUpgradeTitle(id: string): string {
  if (isKnownGnoseUpgradeId(id)) return t(GNOSE_UPGRADE_KEY_MAP[id].title);
  return GNOSE_UPGRADES.find((u) => u.id === id)?.title ?? '';
}

export function getGnoseUpgradeDesc(id: string): string {
  if (isKnownGnoseUpgradeId(id)) return t(GNOSE_UPGRADE_KEY_MAP[id].desc);
  return GNOSE_UPGRADES.find((u) => u.id === id)?.desc ?? '';
}

export function getGnoseUpgradeLore(id: string): string {
  if (isKnownGnoseUpgradeId(id)) return t(GNOSE_UPGRADE_KEY_MAP[id].lore);
  return GNOSE_UPGRADES.find((u) => u.id === id)?.lore ?? '';
}

export function getGnoseUpgradeEffectText(id: string): string {
  if (isKnownGnoseUpgradeId(id)) return t(GNOSE_UPGRADE_KEY_MAP[id].effect);
  return GNOSE_UPGRADES.find((u) => u.id === id)?.effectText ?? '';
}


/** Removed purchases use the historical price for the save revision or a known fallback. */
export const RETIRED_GNOSE_UPGRADES: ReadonlyArray<{ id: string; tier: number; cost?: number }> = [
  { id: 'gn_click_power', cost: 3, tier: 1 },
  { id: 'gn_dilatacao', cost: 3, tier: 1 },
  { id: 'gn_altar_resonance', cost: 118, tier: 2 },
  { id: 'gn_alchemical_mind', cost: 150, tier: 2 },
  { id: 'gn_synergy_boost', cost: 8450, tier: 3 },
  { id: 'gn_relic_resonance', cost: 9900, tier: 3 },
  { id: 'gn_relic_refinement', cost: 26_000, tier: 3 },
  { id: 'gn_fu1_boost', cost: 30_000, tier: 3 },
] as const;

export const LEGACY_GNOSE_AUTOMATIONS = [
  { id: 'gn_auto_followers', cost: 3 },
  { id: 'gn_auto_fervor', cost: 5 },
  { id: 'gn_auto_relics', cost: 8 },
] as const;

/** Separate seal purchases are merged and excess paid Gnose is refunded once. */
export const LEGACY_GNOSE_SEAL_AUTOMATIONS = [
  { id: 'gn_fervor_seal', cost: 4, tier: 1 },
  { id: 'gn_relics_seal', cost: 12, tier: 2 },
] as const;

/** Separate ritual and relic automations are merged in Tier 2. */
export const LEGACY_GNOSE_RITUAL_RELIC_AUTOMATIONS = [
  { id: 'gn_ritual_automation', cost: 9 },
  { id: 'gn_relic_automation', cost: 10 },
] as const;

/** Separate seal automation merged into Culto e Ruptura Autônomos (gn_automation). */
export const LEGACY_GNOSE_SEAL_AUTOMATION_DEFAULT_COST = 8;

/** Prices paid before progression revision 1; refund only the difference, never lifetime Gnose. */
export const PROGRESSION_OLD_PRICES: Readonly<Record<string, number>> = {
  gn_automation: 8, gn_ritual_automation: 15, gn_relic_automation: 20, gn_keep_relics: 78,
};

/** Current economy revision persisted in saves for one-time price refunds. */
export const PROGRESSION_REVISION = 11;

/** Prices before weakening and moving Chama Astral and Alquimia Astral to Tier 1. */
export const PROGRESSION_REVISION_8_PRICES: Readonly<Record<string, number>> = {
  gn_memoria_selos: 2,
  gn_automation: 6,
  gn_unlimited_relics: 10,
  gn_init_faith: 20,
  gn_keep_relics: 25,
  gn_ritual_relic_automation: 30,
  gn_bencao_eterna: 48,
  gn_init_fervor: 60,
  gn_relic_gain: 120,
  gn_followers_syn: 150,
  gn_followers_economy: 1200,
  gn_followers_cubic: 1500,
  gn_gnose_mult: 36000,
  gn_eternal_memory: 45000,
  gn_relic_refinement: 200000,
  gn_fu1_boost: 240000,
  gn_apotheosis: 600000,
  gn_empyrean_fire: 660000,
  gn_perfect_opus: 720000,
  gn_omniscience: 2200000,
};

/** Prices paid in revision 9, before the Tier III and IV changes. */
export const PROGRESSION_REVISION_9_PRICES: Readonly<Record<string, number>> = {
  ...PROGRESSION_REVISION_8_PRICES,
  gn_init_fervor: 4,
  gn_relic_gain: 8,
};

/** Prices paid before retiring Alquimia Hermética and Fogo Hermético. */
export const PROGRESSION_REVISION_10_PRICES: Readonly<Record<string, number>> = {
  ...PROGRESSION_REVISION_9_PRICES,
  gn_followers_economy: 750,
  gn_followers_cubic: 1_200,
  gn_gnose_mult: 6_000,
  gn_eternal_memory: 9_000,
  gn_relic_refinement: 26_000,
  gn_fu1_boost: 30_000,
  gn_apotheosis: 75_000,
  gn_empyrean_fire: 95_000,
  gn_perfect_opus: 115_000,
  gn_omniscience: 200_000,
};

/** Prices before merging Culto Autônomo and Ruptura Automática in Tier 1. */
export const PROGRESSION_REVISION_7_PRICES: Readonly<Record<string, number>> = {
  gn_memoria_selos: 2,
  gn_automation: 3,
  gn_seal_automation: 8,
  gn_unlimited_relics: 10,
  gn_init_faith: 20,
  gn_keep_relics: 25,
  gn_ritual_relic_automation: 30,
  gn_bencao_eterna: 48,
  gn_init_fervor: 60,
  gn_relic_gain: 120,
  gn_followers_syn: 150,
  gn_followers_economy: 1200,
  gn_followers_cubic: 1500,
  gn_gnose_mult: 36000,
  gn_eternal_memory: 45000,
  gn_relic_refinement: 200000,
  gn_fu1_boost: 240000,
  gn_apotheosis: 600000,
  gn_empyrean_fire: 660000,
  gn_perfect_opus: 720000,
  gn_omniscience: 2200000,
};

/** Prices before merging ritual/relic automations into Tier 2 and splitting unlimited relics into Tier 1. */
export const PROGRESSION_REVISION_6_PRICES: Readonly<Record<string, number>> = {
  gn_memoria_selos: 2,
  gn_automation: 3,
  gn_seal_automation: 8,
  gn_ritual_automation: 9,
  gn_relic_automation: 10,
  gn_init_faith: 20,
  gn_keep_relics: 25,
  gn_bencao_eterna: 48,
  gn_init_fervor: 60,
  gn_relic_gain: 120,
  gn_followers_syn: 150,
  gn_followers_economy: 1200,
  gn_followers_cubic: 1500,
  gn_gnose_mult: 36000,
  gn_eternal_memory: 45000,
  gn_relic_refinement: 200000,
  gn_fu1_boost: 240000,
  gn_apotheosis: 600000,
  gn_empyrean_fire: 660000,
  gn_perfect_opus: 720000,
  gn_omniscience: 2200000,
};

/** Prices before reordering tiers and pairing choices in 0.12.2. */
export const PROGRESSION_REVISION_5_PRICES: Readonly<Record<string, number>> = {
  gn_init_faith: 1,
  gn_memoria_selos: 2,
  gn_automation: 4,
  gn_init_fervor: 5,
  gn_seal_automation: 8,
  gn_relic_gain: 10,
  gn_ritual_automation: 20,
  gn_relic_automation: 25,
  gn_keep_relics: 48,
  gn_followers_syn: 60,
  gn_bencao_eterna: 120,
  gn_followers_economy: 150,
  gn_followers_cubic: 30_000,
  gn_gnose_mult: 36_000,
  gn_relic_refinement: 200_000,
  gn_fu1_boost: 240_000,
  gn_apotheosis: 300_000,
  gn_empyrean_fire: 600_000,
  gn_perfect_opus: 720_000,
  gn_omniscience: 2_200_000,
};

/** Prices before calibrating time and Ascensions per tier. */
export const PROGRESSION_REVISION_4_PRICES: Readonly<Record<string, number>> = {
  gn_init_faith: 1,
  gn_memoria_selos: 2,
  gn_automation: 4,
  gn_init_fervor: 5,
  gn_seal_automation: 8,
  gn_relic_gain: 10,
  gn_ritual_automation: 16,
  gn_relic_automation: 20,
  gn_keep_relics: 40,
  gn_followers_syn: 48,
  gn_bencao_eterna: 100,
  gn_followers_economy: 120,
  gn_followers_cubic: 240,
  gn_gnose_mult: 300,
  gn_relic_refinement: 800,
  gn_fu1_boost: 1_000,
  gn_omniscience: 2_400,
  gn_apotheosis: 6_000,
  gn_empyrean_fire: 1e12,
  gn_perfect_opus: 1.2e12,
};

/** Investment-path prices before removing generic production per node. */
export const PROGRESSION_REVISION_3_PRICES: Readonly<Record<string, number>> = {
  gn_init_faith: 1,
  gn_memoria_selos: 24,
  gn_automation: 300,
  gn_init_fervor: 360,
  gn_seal_automation: 4_000,
  gn_relic_gain: 4_800,
  gn_ritual_automation: 800_000,
  gn_relic_automation: 1_000_000,
  gn_keep_relics: 1e9,
  gn_followers_syn: 1.2e9,
  gn_bencao_eterna: 1e11,
  gn_followers_economy: 1.2e11,
  gn_followers_cubic: 1e13,
  gn_gnose_mult: 1.2e13,
  gn_relic_refinement: 8e16,
  gn_fu1_boost: 9.6e16,
  gn_omniscience: 2e20,
  gn_apotheosis: 1.7e22,
  gn_empyrean_fire: 1.2e28,
  gn_perfect_opus: 1.44e28,
};

/** Prices before the investment-path revision; refund reductions for existing saves. */
export const PROGRESSION_REVISION_2_PRICES: Readonly<Record<string, number>> = {
  gn_init_faith: 1,
  gn_memoria_selos: 24,
  gn_automation: 300,
  gn_seal_automation: 4_000,
  gn_init_fervor: 60_000,
  gn_relic_gain: 1e8,
  gn_ritual_automation: 800_000,
  gn_relic_automation: 1e7,
  gn_keep_relics: 1e9,
  gn_followers_syn: 1e10,
  gn_bencao_eterna: 1e11,
  gn_followers_economy: 1e12,
  gn_followers_cubic: 1e13,
  gn_gnose_mult: 1e14,
  gn_relic_refinement: 8e16,
  gn_fu1_boost: 2.8e18,
  gn_omniscience: 2e20,
  gn_apotheosis: 1.7e22,
  gn_empyrean_fire: 1.2e28,
  gn_perfect_opus: 9.8e31,
};
/** Revision 1 prices, used only to refund purchases from that revision. */
export const PROGRESSION_REVISION_1_PRICES: Readonly<Record<string, number>> = {
  gn_init_faith: 1,
  gn_memoria_selos: 57,
  gn_init_fervor: 290_000,
  gn_relic_gain: 3.4e8,
  gn_automation: 1_100,
  gn_seal_automation: 26_000,
  gn_ritual_automation: 3.5e6,
  gn_relic_automation: 3.5e7,
  gn_followers_syn: 1.9e10,
  gn_bencao_eterna: 2.9e11,
  gn_keep_relics: 2.5e9,
  gn_followers_economy: 2.3e12,
  gn_followers_cubic: 1.8e13,
  gn_gnose_mult: 1.5e14,
  gn_relic_refinement: 8.0e16,
  gn_fu1_boost: 2.8e18,
  gn_omniscience: 2.0e20,
  gn_apotheosis: 1.7e22,
  gn_empyrean_fire: 1.2e28,
  gn_perfect_opus: 9.8e31,
};

/** Campaign calibration coefficients, shared by game and simulation. */
export const PROGRESSION_BALANCE = {
  ascensionExponent: 0.25,
  enlightenedExponent: 0.26,
  earlySynergyScale: 0.025,
  earlySynergyExponent: 0.5,
  congregationExponent: 0.5,
  solarCost: 1e30,
  fervorResonanceScale: 1e18,
  fervorResonanceExponent: 0.1,
  gnoseProductionScale: 7_000,
  gnoseProductionExponent: 0.35,
  // Gentle early bonus; the campaign-scale contribution fades in gradually.
  gnoseProductionEarlyScale: 0.5,
  gnoseProductionRamp: 1_000,
};

/** Calibration targets for continuous active play; these are not timers or purchase locks. */
export const GNOSE_PACING = { minTierSec: 20 * 60, maxTierSec: 40 * 60, minAscensions: 4, maxAscensions: 12 } as const;
export function getGnosePassiveFormula(): string {
  const locale = getLocale();
  const label = t('formula.totalGnosis');
  return `1 + ${PROGRESSION_BALANCE.gnoseProductionEarlyScale.toLocaleString(locale)} × √${label} + ${PROGRESSION_BALANCE.gnoseProductionScale.toLocaleString(locale)} × ${label}^${PROGRESSION_BALANCE.gnoseProductionExponent.toLocaleString(locale)} × (${label} / (${label} + ${PROGRESSION_BALANCE.gnoseProductionRamp.toLocaleString(locale)}))²`;
}

/** @deprecated Use `getGnosePassiveFormula()` so the formula reflects runtime locale changes. */
export const GNOSE_PASSIVE_FORMULA = getGnosePassiveFormula();
