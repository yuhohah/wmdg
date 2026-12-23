import { ETERNAL_RELIC_IDS, ETERNAL_RELIC_COST_GROWTH, ETERNAL_RELIC_FIXED_LEVELS } from '../config/relics.js';
import type { GameStateManager } from '../core/GameState.js';
import { GNOSE_UPGRADES, GNOSE_FORMULAS, PROGRESSION_BALANCE, getGnosePassiveFormula } from '../config/gnose.js';
import {
  INCARNATION_STAGES,
  BLESSING_SECONDS_PER_PRESS,
  BLESSING_MAX_SECONDS,
  getIncarnationStageName,
} from '../config/incarnation.js';
import { t } from '../i18n/index.js';
import {
  calculateExtraRelicsPerSecond,
  calculateFaithForNextGnose,
  calculateIncarnationFollowerMultiplier,
  calculateMaxAffordableFollowers,
  calculateTotalGnoseMultiplier,
  formatNumber,
} from './calculations.js';
import { getRelicUpgradeBulkCost, getRelicUpgradeCost } from './relicCosts.js';

export interface PurchaseFormulas { cost: string; bonus: string }

// Keep coefficients readable without changing the underlying purchase calculations.
const coefficient = (value: number) => formatNumber(value, 12);

function followerBonusFormula(game: GameStateManager, bulk: boolean): string {
  // Only the follower Rito and Gnose synergy depend on N. Collect the other live
  // production multipliers into one coefficient, without changing game state.
  const count = game.getTotalFollowersCount();
  const sampleCount = Math.max(1, count);
  const sampleProduction = count > 0 ? game.getFaithPerSecond() : game.getFollowerPurchaseFaithGain(1);
  const ritual = game.fervorUpgrades.find(upg => upg.id === 'fu_followers')!;
  const ritualEffect = game.getFervorUpgradeEffect(ritual, sampleCount);
  const synergyEffect = game.getGnoseFollowersSynergyMultiplier(sampleCount);
  const constant = sampleProduction / (sampleCount * ritualEffect * synergyEffect);

  const hasHarmonic = game.hasGnoseUpgrade('gn_followers_cubic');
  const hasCongregation = game.hasGnoseUpgrade('gn_followers_syn');
  const hasSynergy = hasHarmonic || hasCongregation || game.hasGnoseUpgrade('gn_init_faith');
  const exponent = hasCongregation ? PROGRESSION_BALANCE.congregationExponent : PROGRESSION_BALANCE.earlySynergyExponent;
  const synergyScale = hasCongregation ? 1 : PROGRESSION_BALANCE.earlySynergyScale;
  const synergyFormula = hasHarmonic
    ? harmonicFormula('N')
    : `1 + ${synergyScale === 1 ? '' : `${coefficient(synergyScale)} × `}N^${coefficient(exponent)}`;

  const follower = game.followers[0];
  const scale = game.getDevoteeBaseMultiplier();
  const discount = game.getDevoteeCostDiscount();
  const sacrificed = follower?.id === 'f_devotee' ? game.sacrificedFollowersThisRun : 0;
  const bulkCount = bulk && follower
    ? Math.max(1, calculateMaxAffordableFollowers(follower, game.faithPoints, discount, scale, sacrificed).count)
    : 1;
  const deltaGain = game.getFollowerPurchaseFaithGain(bulk ? bulkCount : 1);

  const lines = [
    t('prog.formula.follower.header'),
    t('prog.formula.follower.fixed', { mult: formatNumber(constant) }),
    ritual.level > 0
      ? t('prog.formula.follower.ritualActive', {
          level: formatNumber(ritual.level),
          mult: formatNumber(ritualEffect),
        })
      : t('prog.formula.follower.ritualZero'),
    hasSynergy
      ? t('prog.formula.follower.synergyActive', {
          formula: synergyFormula,
          mult: formatNumber(synergyEffect),
        })
      : t('prog.formula.follower.synergyNone'),
    t('prog.formula.follower.delta', {
      step: bulk ? 'n' : '1',
      gain: formatNumber(deltaGain),
    }),
  ];
  return lines.join('\n');
}

function harmonicFormula(count: string): string {
  return `1 + √${count} × (1 + ${GNOSE_FORMULAS.harmonicBonus} × ${count}/(${count} + ${GNOSE_FORMULAS.harmonicHalfSaturation}))`;
}

function getOpusFormula(): string {
  return t('prog.formula.opus', { bonus: coefficient(GNOSE_FORMULAS.arkBonusPerLevel) });
}

function getGnoseNodeBonusText(id: string): string | undefined {
  switch (id) {
    case 'gn_init_faith':
      return t('prog.formula.gnose.gn_init_faith', {
        scale: coefficient(PROGRESSION_BALANCE.earlySynergyScale),
      });
    case 'gn_memoria_selos':
      return t('prog.formula.gnose.gn_memoria_selos');
    case 'gn_init_fervor':
      return t('prog.formula.gnose.gn_init_fervor', {
        base: coefficient(GNOSE_FORMULAS.fervorProductionBase),
        step: coefficient(GNOSE_FORMULAS.fervorRitualCostStep),
      });
    case 'gn_relic_gain':
      return t('prog.formula.gnose.gn_relic_gain', {
        mult: coefficient(GNOSE_FORMULAS.relicDirectMultiplier),
        base: coefficient(GNOSE_FORMULAS.relicProductionBase),
        step: coefficient(GNOSE_FORMULAS.relicCostStep),
      });
    case 'gn_automation':
      return t('prog.formula.gnose.gn_automation');
    case 'gn_unlimited_relics':
      return t('prog.formula.gnose.gn_unlimited_relics', {
        fixed: ETERNAL_RELIC_FIXED_LEVELS,
        growth: coefficient(ETERNAL_RELIC_COST_GROWTH),
        offset: ETERNAL_RELIC_FIXED_LEVELS - 1,
      });
    case 'gn_ritual_relic_automation':
      return t('prog.formula.gnose.gn_ritual_relic_automation');
    case 'gn_followers_syn':
      return t('prog.formula.gnose.gn_followers_syn', {
        exp: coefficient(PROGRESSION_BALANCE.congregationExponent),
        earlyScale: coefficient(PROGRESSION_BALANCE.earlySynergyScale),
      });
    case 'gn_bencao_eterna':
      return t('prog.formula.gnose.gn_bencao_eterna');
    case 'gn_keep_relics':
      return t('prog.formula.gnose.gn_keep_relics');
    case 'gn_eternal_memory':
      return t('prog.formula.gnose.gn_eternal_memory', {
        retention: coefficient(GNOSE_FORMULAS.opusRetention),
      });
    case 'gn_followers_economy':
      return t('prog.formula.gnose.gn_followers_economy', {
        factor: coefficient(GNOSE_FORMULAS.followerCostFactor),
      });
    case 'gn_followers_cubic':
      return t('prog.formula.gnose.gn_followers_cubic', {
        formula: harmonicFormula('N'),
      });
    case 'gn_gnose_mult':
      return t('prog.formula.gnose.gn_gnose_mult', {
        exp: coefficient(PROGRESSION_BALANCE.enlightenedExponent),
      });
    case 'gn_omniscience':
      return t('prog.formula.gnose.gn_omniscience', {
        fraction: coefficient(GNOSE_FORMULAS.autoTransmutationFraction),
      });
    case 'gn_apotheosis':
      return t('prog.formula.gnose.gn_apotheosis', {
        factor: coefficient(GNOSE_FORMULAS.ritualCostFactor),
      });
    case 'gn_empyrean_fire':
      return t('prog.formula.gnose.gn_empyrean_fire', {
        bonus: coefficient(GNOSE_FORMULAS.empyreanBonusPerStage),
      });
    case 'gn_perfect_opus':
      return t('prog.formula.gnose.gn_perfect_opus', {
        formula: getOpusFormula(),
      });
    default:
      return undefined;
  }
}

/** Returns only mathematical purchase information, using the live economy's coefficients. */
export function getPurchaseFormulas(game: GameStateManager, id: string, bulk = false): PurchaseFormulas | null {
  const follower = game.followers.find(item => item.id === id);
  if (follower) {
    const isDevotee = follower.id === 'f_devotee';
    const N = game.getTotalFollowersCount();
    const S = isDevotee ? game.sacrificedFollowersThisRun : 0;
    const effectiveN = isDevotee ? game.getEffectiveFollowerCostCount(0) : follower.count;
    const scale = isDevotee ? game.getDevoteeBaseMultiplier() : follower.costMultiplier;
    const discount = isDevotee ? game.getDevoteeCostDiscount() : 1;
    const followersHeraldMult = isDevotee ? game.getHeraldMultiplierForCurrency('followers') : 1;
    const expLabel = S > 0 ? '(N + S)' : 'N';
    const heraldFactorSuffix = followersHeraldMult > 1 ? ` [÷${formatNumber(followersHeraldMult)}]` : '';
    const single = discount < 1
      ? `max(1, ⌊⌊${formatNumber(follower.baseCost)} × (${coefficient(scale)})^${expLabel}⌋ × ${coefficient(discount)}⌋)${heraldFactorSuffix}`
      : `max(1, ⌊${formatNumber(follower.baseCost)} × (${coefficient(scale)})^${expLabel}⌋)`;
    const nextCost = game.getItemCost(follower);
    const countDisplay = S > 0
      ? `${formatNumber(N)} + ${formatNumber(S)} = ${formatNumber(effectiveN)}`
      : formatNumber(N);
    if (bulk) {
      const { count: maxCount, totalCost } = calculateMaxAffordableFollowers(
        follower,
        game.faithPoints,
        discount,
        scale,
        S
      );
      return {
        cost: [
          t('prog.formula.follower.bulkRule'),
          t('prog.formula.follower.bulkUnit', { single }),
          t('prog.formula.follower.bulkCurrent', {
            n: countDisplay,
            max: formatNumber(maxCount),
            total: formatNumber(totalCost),
          }),
        ].join('\n'),
        bonus: followerBonusFormula(game, true),
      };
    }
    const discountPart = discount < 1
      ? `${t('prog.formula.follower.singleDiscount', { discount: coefficient(discount) })}${heraldFactorSuffix}`
      : '';
    return {
      cost: [
        t('prog.formula.follower.singleRule', { single }),
        t('prog.formula.follower.singleCurrent', {
          n: countDisplay,
          scale: coefficient(scale),
          discountPart,
          cost: formatNumber(nextCost),
        }),
      ].join('\n'),
      bonus: followerBonusFormula(game, false),
    };
  }

  const ritual = game.fervorUpgrades.find(upg => upg.id === id);
  if (ritual) {
    const L = ritual.level;
    const maxAffordable = bulk ? game.getMaxFervorUpgradeCount(ritual) : 0;
    const step = bulk ? Math.max(1, maxAffordable) : 1;
    const nextL = L + step;
    const followersCount = game.getTotalFollowersCount();
    const currentEff = game.getFervorUpgradeEffect(ritual, followersCount, L);
    const nextEff = game.getFervorUpgradeEffect(ritual, followersCount, nextL);
    const fervorBase = game.hasGnoseUpgrade('gn_init_fervor') ? GNOSE_FORMULAS.fervorProductionBase : 2;
    const relicBase = game.hasGnoseUpgrade('gn_relic_gain') ? GNOSE_FORMULAS.relicProductionBase : 3;
    const scale = game.getFervorUpgradeCostMultiplier(ritual);
    const single = t('prog.formula.fervor.singleExpr', {
      base: formatNumber(game.getFervorUpgradeCostBase(ritual)),
      scale: coefficient(scale),
    });
    const totalCost = game.getFervorUpgradeBulkCost(ritual, step);

    const transition = t('prog.formula.fervor.transition', {
      cur: formatNumber(L),
      next: formatNumber(nextL),
      curEff: formatNumber(currentEff),
      nextEff: formatNumber(nextEff),
    });
    const direct = game.hasGnoseUpgrade('gn_relic_gain')
      ? ` × ${coefficient(GNOSE_FORMULAS.relicDirectMultiplier)}`
      : '';

    let bonusText = '';
    if (id === 'fu_prod') {
      bonusText = t('prog.formula.fervor.fu_prod', { base: coefficient(fervorBase), transition });
    } else if (id === 'fu_effect') {
      bonusText = t('prog.formula.fervor.fu_effect', { transition });
    } else if (id === 'fu_click') {
      bonusText = t('prog.formula.fervor.fu_click', { transition });
    } else if (id === 'fu_followers') {
      bonusText = t('prog.formula.fervor.fu_followers', {
        followers: formatNumber(followersCount),
        transition,
      });
    } else if (id === 'fu_synergy') {
      bonusText = t('prog.formula.fervor.fu_synergy', {
        faith: formatNumber(Math.floor(game.faithPoints)),
        transition,
      });
    } else if (id === 'fu_relics') {
      bonusText = t('prog.formula.fervor.fu_relics', {
        base: coefficient(relicBase),
        direct,
        transition,
      });
    }

    return {
      cost: bulk
        ? [
            t('prog.formula.fervor.bulkRule'),
            t('prog.formula.fervor.bulkUnit', { single }),
            t('prog.formula.fervor.bulkCurrent', {
              level: formatNumber(L),
              count: formatNumber(maxAffordable),
              cost: formatNumber(totalCost),
            }),
          ].join('\n')
        : [
            t('prog.formula.fervor.singleRule', { single }),
            t('prog.formula.fervor.singleCurrent', {
              level: formatNumber(L),
              next: formatNumber(L + 1),
              scale: coefficient(scale),
              cost: formatNumber(totalCost),
            }),
          ].join('\n'),
      bonus: bonusText,
    };
  }

  const relic = game.relicUpgrades.find(upg => upg.id === id);
  if (relic) {
    const L = relic.level;
    const maxLevel = game.getRelicMaxLevel(relic);
    const cap = Number.isFinite(maxLevel) ? String(maxLevel) : '∞';
    const isMax = L >= maxLevel;
    const availCount = game.getMaxRelicUpgradeCount(relic);
    const step = bulk ? Math.max(1, availCount) : 1;
    const nextL = isMax ? L : Math.min(maxLevel, L + step);
    const isEternal = ETERNAL_RELIC_IDS.includes(relic.id);
    const single = isEternal
      ? t('prog.formula.relic.eternalSingle', {
          cost: formatNumber(relic.cost),
          growth: coefficient(ETERNAL_RELIC_COST_GROWTH),
          offset: ETERNAL_RELIC_FIXED_LEVELS - 1,
        })
      : formatNumber(relic.cost);
    const costNow = isMax ? 0 : (bulk ? getRelicUpgradeBulkCost(relic, step) : getRelicUpgradeCost(relic));

    const gnoseFollowerDisc = game.hasGnoseUpgrade('gn_init_faith') ? GNOSE_FORMULAS.followerCostStep : 0;
    const scaleAt = (lvl: number) => Math.max(1.05, 1.10 - 0.005 * lvl - gnoseFollowerDisc);
    const peakRelics = Math.max(game.relicPoints, game.relicPeakThisRun);
    const draupnirRate = 0.05 * game.getRelicsToGet();

    const nextPart = isMax ? '' : ` → ${formatNumber(nextL)}`;
    let bonusText = '';
    if (id === 'relic_cornucopia') {
      bonusText = t('prog.formula.relic.cornucopia', {
        cur: formatNumber(L),
        nextPart,
        curMult: formatNumber(1 + 0.2 * L),
        nextMultPart: isMax ? '' : ` → ×${formatNumber(1 + 0.2 * nextL)}`,
      });
    } else if (id === 'relic_torch') {
      bonusText = t('prog.formula.relic.torch', {
        cur: formatNumber(L),
        nextPart,
        curMult: formatNumber(1 + 0.2 * L),
        nextMultPart: isMax ? '' : ` → ×${formatNumber(1 + 0.2 * nextL)}`,
      });
    } else if (id === 'relic_phoenix') {
      bonusText = t('prog.formula.relic.phoenix');
    } else if (id === 'relic_caduceus') {
      bonusText = t('prog.formula.relic.caduceus', {
        cur: L,
        nextPart: isMax ? '' : ` → ${nextL}`,
        curScale: coefficient(scaleAt(L)),
        nextScalePart: isMax ? '' : ` → ${coefficient(scaleAt(nextL))}`,
      });
    } else if (id === 'relic_draupnir') {
      bonusText = t('prog.formula.relic.draupnir', { rate: formatNumber(draupnirRate) });
    } else if (id === 'relic_ark') {
      bonusText = t('prog.formula.relic.ark', {
        opus: game.hasGnoseUpgrade('gn_perfect_opus') ? ` × ${getOpusFormula()}` : '',
        peak: formatNumber(Math.floor(peakRelics)),
        cur: L,
        nextPart: isMax ? '' : ` → ${nextL}`,
        curMult: formatNumber(game.getArkFaithMultiplier(L)),
        nextMultPart: isMax ? '' : ` → ×${formatNumber(game.getArkFaithMultiplier(nextL))}`,
      });
    }

    return {
      cost: bulk
        ? [
            t('prog.formula.relic.bulkRule', { cap }),
            t('prog.formula.relic.bulkUnit', { single }),
            isMax
              ? t('prog.formula.relic.maxed', { level: formatNumber(L), cap })
              : t('prog.formula.relic.bulkCurrent', {
                  level: formatNumber(L),
                  count: formatNumber(availCount),
                  cost: formatNumber(costNow),
                }),
          ].join('\n')
        : [
            t('prog.formula.relic.singleRule', { single, cap }),
            isMax
              ? t('prog.formula.relic.maxed', { level: formatNumber(L), cap })
              : t('prog.formula.relic.singleCurrent', {
                  level: formatNumber(L),
                  next: formatNumber(L + 1),
                  cap,
                  cost: formatNumber(costNow),
                }),
          ].join('\n'),
      bonus: bonusText,
    };
  }

  const gnose = GNOSE_UPGRADES.find(upg => upg.id === id);
  if (gnose) {
    const owned = game.hasGnoseUpgrade(gnose.id);
    const productionMultiplier = game.getTotalGnosePassiveMultiplier();
    const productionPercent = (productionMultiplier - 1) * 100;
    const nodeBonus = getGnoseNodeBonusText(id);
    const bonusLines = [
      t('prog.formula.gnoseNode.bonusCurrent', {
        mult: formatNumber(productionMultiplier),
        pct: formatNumber(productionPercent),
      }),
      t('prog.formula.gnoseNode.bonusFormula', {
        formula: getGnosePassiveFormula(),
        total: formatNumber(game.totalGnoseEarned),
      }),
      t('prog.formula.gnoseNode.bonusNote'),
    ];
    if (nodeBonus) bonusLines.push(nodeBonus);
    return {
      cost: t('prog.formula.gnoseNode.cost', {
        cost: formatNumber(gnose.cost),
        owned: owned ? t('prog.formula.gnoseNode.ownedSuffix') : '',
      }),
      bonus: bonusLines.join('\n'),
    };
  }

  const seal = game.unlocks.find(upg => upg.id === id);
  if (seal) {
    const exp = coefficient(game.getGnoseGainExponent());
    let bonusText = '';
    if (id === 'unlock_incarnation') {
      bonusText = t('prog.formula.seal.unlock_incarnation');
    } else if (id === 'unlock_fervor_upgrades') {
      bonusText = t('prog.formula.seal.unlock_fervor_upgrades');
    } else if (id === 'unlock_relics') {
      bonusText = t('prog.formula.seal.unlock_relics');
    } else if (id === 'unlock_gnose') {
      bonusText = t('prog.formula.seal.unlock_gnose', {
        exp,
        formula: getGnosePassiveFormula(),
      });
    }
    return {
      cost: seal.id === 'unlock_gnose'
        ? t('prog.formula.seal.gnoseCost')
        : t('prog.formula.seal.standardCost', {
            cost: formatNumber(seal.cost),
            currency: seal.costCurrency === 'faith' ? t('resource.faith') : t('resource.fervor'),
          }),
      bonus: bonusText,
    };
  }

  if (id === 'incarnation') {
    const next = INCARNATION_STAGES.find(stage => stage.stage === game.incarnationStage + 1);
    if (!next) return null;
    const peakFervor = Math.max(game.fervorPoints, game.fervorPeakThisRun);
    const curMult = game.getEffectiveIncarnationFollowerMultiplier();
    const nextMult = calculateIncarnationFollowerMultiplier(peakFervor, next.stage);
    return {
      cost: t('prog.formula.incarnation.cost', {
        stage: next.stage,
        name: getIncarnationStageName(next.stage),
        cost: formatNumber(game.getIncarnationStageCost(next)),
      }),
      bonus: [
        t('prog.formula.incarnation.bonusFervor', {
          cur: formatNumber(game.getIncarnationStageMultiplier()),
          next: formatNumber(game.getIncarnationStageMultiplier(next.stage)),
        }),
        t('prog.formula.incarnation.bonusFormula'),
        t('prog.formula.incarnation.bonusPeak', {
          peak: formatNumber(Math.floor(peakFervor)),
          cur: formatNumber(curMult),
          next: formatNumber(nextMult),
        }),
      ].join('\n'),
    };
  }

  if (id === 'transmute_relics') {
    const faith = Math.floor(game.faithPoints);
    const relicMult = game.getRelicsBonusMultiplier();
    const toGet = game.getRelicsToGet();
    const bestAfter = Math.max(game.bestRelicsToGet, toGet);
    const passiveBase = calculateExtraRelicsPerSecond(bestAfter);
    return {
      cost: t('prog.formula.transmute.cost', { faith: formatNumber(faith) }),
      bonus: [
        t('prog.formula.transmute.formula'),
        t('prog.formula.transmute.current', {
          faith: formatNumber(faith),
          mult: formatNumber(relicMult),
          gain: formatNumber(toGet),
        }),
        t('prog.formula.transmute.passive', { passive: formatNumber(passiveBase) }),
      ].join('\n'),
    };
  }

  if (id === 'gnose_reset') {
    const exp = game.getGnoseGainExponent();
    const toGet = game.getGnoseToGet();
    const nextFaith = calculateFaithForNextGnose(game.faithPoints, exp);
    const curPassive = game.getTotalGnosePassiveMultiplier();
    const nextPassive = calculateTotalGnoseMultiplier(game.totalGnoseEarned + toGet);
    return {
      cost: [
        t('prog.formula.ascension.costMain', { faith: formatNumber(Math.floor(game.faithPoints)) }),
        t('prog.formula.ascension.costNext', {
          next: formatNumber(toGet + 1),
          faith: formatNumber(nextFaith),
        }),
      ].join('\n'),
      bonus: [
        t('prog.formula.ascension.gain', {
          exp: coefficient(exp),
          gain: formatNumber(toGet),
        }),
        t('prog.formula.ascension.passive', { formula: getGnosePassiveFormula() }),
        t('prog.formula.ascension.preview', {
          cur: formatNumber(curPassive),
          next: formatNumber(nextPassive),
        }),
      ].join('\n'),
    };
  }

  if (id === 'blessing') {
    const eternal = game.hasGnoseUpgrade('gn_bencao_eterna') && game.isIncarnationUnlocked();
    return {
      cost: eternal
        ? t('prog.formula.blessing.costEternal', { max: BLESSING_MAX_SECONDS })
        : t('prog.formula.blessing.costManual', {
            perPress: BLESSING_SECONDS_PER_PRESS,
            max: BLESSING_MAX_SECONDS,
          }),
      bonus: t('prog.formula.blessing.bonus', {
        current: Math.ceil(game.incarnationBoostTimer),
        max: BLESSING_MAX_SECONDS,
      }),
    };
  }

  return null;
}
