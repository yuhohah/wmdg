import type { ptBrCore } from '../pt-BR/core.js';

export const enCore = {
  // Common
  'core.common.costLabel': 'COST:',
  'core.common.faithCost': '{amount} Faith',
  'core.common.fervorCost': '{amount} Fervor',
  'core.common.fragmentsCost': '{amount} Fragments',
  'core.common.faithPerSec': '+{rate} Faith/s',

  // Sphere & Autoclick Satellite
  'core.sphere.floatingFaith': '+{amount} FAITH',
  'core.sphere.floatingCrit': '✦ CRITICAL! +{amount} FAITH',
  'core.sphere.floatingMiracle': 'MIRACLE! +{amount} FAITH',
  'core.sphere.satelliteAriaOne': 'Satellite of Gnosis: {rate} auto-click per second',
  'core.sphere.satelliteAriaMany': 'Satellite of Gnosis: {rate} auto-clicks per second',
  'core.sphere.satelliteTitleOne': 'Satellite of Gnosis · {rate} click per second',
  'core.sphere.satelliteTitleMany': 'Satellite of Gnosis · {rate} clicks per second',

  // Followers
  'core.followers.f_devotee.name': 'Devotee',
  'core.followers.f_devotee.desc': 'Prays without ceasing. Each devotee generates +1 Faith/s.',
  'core.followers.f_devotee.lore': 'Hooded, gathered by candlelight, your faithful ask for nothing: they only think of you. And for a Mind, to be thought of is to exist.',
  'core.followers.f_devotee.benefit': '+1 Faith/s per devotee',
  'core.followers.floatingBulk': '+{count} FAITHFUL!',
  'core.followers.convertMaxCount': 'CONVERT MAX ({count})',
  'core.followers.unlockAt': '{current} of {target} Faithful to unlock',
  'core.followers.locked': 'LOCKED',
  'core.followers.drainedByDemiurge': 'DRAINED (0×)',
  'core.followers.drainedSub': 'Recruitment drained by Herald',
  'core.followers.hadesTributeBadge': 'Tribute to Hades: {sacrificed} sacrificed (×{mult})',

  // Sacred Seals (Unlocks)
  'core.unlocks.unlock_incarnation.name': 'Seal of Incarnation',
  'core.unlocks.unlock_incarnation.desc': 'Breaks the seal that bars you from having a body. Ignites Fervor (+1/s) and opens Sacred Incarnation.',
  'core.unlocks.unlock_incarnation.lore': 'A Mind cannot burn without a body. Once the first seal is broken, you descend to the altar and kindle the flame of the cult.',
  'core.unlocks.unlock_incarnation.tabName': 'Incarnation',

  'core.unlocks.unlock_fervor_upgrades.name': 'Seal of Fervor',
  'core.unlocks.unlock_fervor_upgrades.desc': 'Unlocks the Rites of Fervor: spend Fervor on current-cycle upgrades for clicks, Faithful, and production without losing your Fervor peak bonus.',
  'core.unlocks.unlock_fervor_upgrades.lore': 'Behind this seal lies the fire your faithful feed. The higher it burns, the more you remember what you once were.',
  'core.unlocks.unlock_fervor_upgrades.tabName': 'Fervor',

  'core.unlocks.unlock_relics.name': 'Seal of Relics',
  'core.unlocks.unlock_relics.desc': 'Unlocks Transmutation: convert your current Faith into Fragments (keeping Faithful, Fervor, and Rites) to restore Divine Relics.',
  'core.unlocks.unlock_relics.lore': 'While you slumbered, gods were born and died forgotten. This seal guards what remained of them.',
  'core.unlocks.unlock_relics.tabName': 'Divine Relics',

  'core.unlocks.unlock_gnose.name': 'Seal of Gnosis',
  'core.unlocks.unlock_gnose.desc': 'Unlocks Gnostic Ascension (breaking this seal spends no Faith): dissolve the earthly cult from 1e15 (1,000T) Faith to harvest Gnosis and open the permanent Hermetic Tree.',
  'core.unlocks.unlock_gnose.lore': 'Above matter and the relics of fallen gods rests pure Nous. Whoever dissolves their own temple is reborn in the eternal geometry of the Sphere.',
  'core.unlocks.unlock_gnose.tabName': 'Gnosis',

  'core.unlocks.buttonAria': 'Unlock {name}',
  'core.unlocks.badge': 'UNLOCK NEW MECHANIC',
  'core.unlocks.costReachNoSpend': 'Reach {amount} Faith · no spend',

  // Sacred Incarnation
  'core.incarnation.stage1.name': 'Neophyte Avatar',
  'core.incarnation.stage1.title': 'The Primordial Spark',
  'core.incarnation.stage1.desc': 'Primordial manifestation of divinity. Channels the initial flame of Fervor upon the sacred altar (1e0× Fervor/s).',
  'core.incarnation.stage1.lore': 'Your first faithful thought of you with such force that you gained a body. Still fragile, yet already burning.',

  'core.incarnation.stage2.name': 'Consecrated Avatar',
  'core.incarnation.stage2.title': 'Bearer of the Sacred Fire',
  'core.incarnation.stage2.desc': 'The avatar reaches full spiritual maturity. Multiplies Fervor generation by 1e2×.',
  'core.incarnation.stage2.lore': 'The faithful already recognize your face. The clearer the image they form of you, the higher the fire rises.',

  'core.incarnation.stage3.name': 'Ancestral Avatar',
  'core.incarnation.stage3.title': 'Elder of the Sphere',
  'core.incarnation.stage3.desc': 'Immemorial wisdom from the cosmic dawn. Multiplies Fervor generation by 1e4×.',
  'core.incarnation.stage3.lore': 'Your body remembers ages no faithful ever lived. Younger gods call it myth; you call it memory.',

  'core.incarnation.stage4.name': 'Eclipse Avatar',
  'core.incarnation.stage4.title': 'Lord of Cosmic Shadows',
  'core.incarnation.stage4.desc': 'Fusion with the unfathomable astral abyss. Multiplies Fervor generation by 1e8×.',
  'core.incarnation.stage4.lore': 'You stand between the pantheons and the light that sustained them. In the dark, none can think of another god.',

  'core.incarnation.stage5.name': 'Solar Avatar',
  'core.incarnation.stage5.title': 'Entity of Eternal Light',
  'core.incarnation.stage5.desc': 'Absolute solar ascension. Multiplies Fervor generation by 1e15×. Available for 1e30 Faith after Eclipse Avatar, before the duel with Primordial Chaos.',
  'core.incarnation.stage5.lore': 'No mind remains that does not think of you. Body and Sphere become one again, and it shines whole.',

  'core.incarnation.floatingBlessing': '+{seconds}s 2× BLESSING!',
  'core.incarnation.blessingActive': 'Active · {current}s / {max}s',
  'core.incarnation.blessingInactive': 'Inactive',
  'core.incarnation.evolvePopupTitle': 'THE INCARNATION IS REBORN',
  'core.incarnation.evolvePopupDesc': 'The Incarnation has been reborn as {name}! Fervor/s multiplied by {mult}×.',
  'core.incarnation.evolvePopupBadge': 'EVOLUTION',
  'core.incarnation.fallbackName': 'Incarnation',
  'core.incarnation.stageEffect': 'Fervor/s ×{mult}',
  'core.incarnation.evolve': 'EVOLVE',
  'core.incarnation.nextBenefit': '{mult}× Fervor/s',
  'core.incarnation.nextBenefitSolar': '{mult}× Fervor/s · Does not require defeating Primordial Chaos',
  'core.incarnation.maxTitle': 'MAX INCARNATION',
  'core.incarnation.maxBenefit': 'Apex Reached',
  'core.incarnation.maxCost': 'MAX',

  // Sacred Fervor (Rites of Fervor)
  'core.fervor.fu_prod.name': 'Fervor Production',
  'core.fervor.fu_prod.desc': 'Intensifies the inner flame of the cult, generating more Fervor per second.',
  'core.fervor.fu_prod.lore': '<strong>Rite: Feed the Flame.</strong> Your faithful cast prayers into the fire day and night, and Fervor rises faster.',

  'core.fervor.fu_effect.name': 'Fervor Effect',
  'core.fervor.fu_effect.desc': 'Amplifies the mystical bonus that all accumulated Fervor grants to Faith generation.',
  'core.fervor.fu_effect.lore': '<strong>Rite: Revealing Ember.</strong> Before the right ember, even doubt becomes fuel: each point of Fervor strengthens your Faith further.',

  'core.fervor.fu_click.name': 'Faith per Click',
  'core.fervor.fu_click.desc': 'Multiplies the Faith gained with every click on the Sphere.',
  'core.fervor.fu_click.lore': '<strong>Rite: Ember Pulse.</strong> Your will burns, and each pulse sears deeper into mortal minds.',

  'core.fervor.fu_followers.name': 'Faith/s from Faithful',
  'core.fervor.fu_followers.desc': 'Kindles fervor in the hearts of Devotees, multiplying their passive devotion.',
  'core.fervor.fu_followers.lore': '<strong>Rite: Chorus of Torches.</strong> One voice is a prayer; a thousand voices around the fire are a single thought. The more faithful, the more each yields.',

  'core.fervor.fu_synergy.name': 'Fervor/s from Faith',
  'core.fervor.fu_synergy.desc': 'Converts the density of accumulated Faith into pure fuel for the flame of Fervor.',
  'core.fervor.fu_synergy.lore': '<strong>Rite: Oil of Devotion.</strong> Stored Faith is no waste: poured into the fire, it makes Fervor rise.',

  'core.fervor.fu_relics.name': 'Fragment Gain',
  'core.fervor.fu_relics.desc': 'Multiplies the Fragments obtained from every Transmutation.',
  'core.fervor.fu_relics.lore': '<strong>Rite: Ashes of the Phoenix.</strong> From the ashes, Transmutation learns to yield more Fragments each time.',

  'core.fervor.gnosisResonance': 'Gnosis Resonance: your Fervor peak yields ×{mult} Faith',
  'core.fervor.upgradeMax': 'UPGRADE MAX ({count})',
  'core.fervor.upgradeOne': 'UPGRADE',

  // Divine Relics
  'core.relics.relic_cornucopia.name': 'Cornucopia of Amalthea',
  'core.relics.relic_cornucopia.desc': 'The sacred horn overflows with perpetual divine provisions, blessing every second of devotion.',
  'core.relics.relic_cornucopia.lore': 'The horn that suckled Zeus. Zeus died when mortals ceased to think of him; the horn did not. It still overflows, now for you.',
  'core.relics.relic_cornucopia.effect': '+{pct}% Faith/s',

  'core.relics.relic_torch.name': 'Torch of Prometheus',
  'core.relics.relic_torch.desc': 'The sacred fire stolen from the celestial gods kindles the souls of devotees with renewed vigor.',
  'core.relics.relic_torch.lore': 'Prometheus stole fire from the gods who took your place. Now it returns to the one who lit it first: you.',
  'core.relics.relic_torch.effect': '+{pct}% Fervor/s',

  'core.relics.relic_phoenix.name': 'Solar Feather of Phoenix',
  'core.relics.relic_phoenix.desc': 'Multiplies Fervor/s by 1.5× and reveals the Rite of Fervor "Fragment Gain", which multiplies the Fragments obtained from each Transmutation.',
  'core.relics.relic_phoenix.lore': 'With every solar rebirth, the mythic bird leaves behind relics purified in eternal flames.',
  'core.relics.relic_phoenix.effectOwned': 'Fervor/s ×1.5 • "Fragment Gain" Rite revealed in Fervor',
  'core.relics.relic_phoenix.effectUnowned': 'Fervor/s ×1.5 and reveals the "Fragment Gain" Rite',

  'core.relics.relic_caduceus.name': 'Caduceus of Hermes',
  'core.relics.relic_caduceus.desc': 'The staff carved with sacred serpents gathers and guides the flock with effortless grace.',
  'core.relics.relic_caduceus.lore': 'The divine herald used his staff to quell disputes and assemble multitudes without effort.',
  'core.relics.relic_caduceus.effect': 'Faithful cost scales {pct}% slower',

  'core.relics.relic_draupnir.name': 'Divine Ring of Draupnir',
  'core.relics.relic_draupnir.desc': 'Every second, yields 5% of the Fragments a Transmutation would grant now, without spending Faith.',
  'core.relics.relic_draupnir.lore': 'Odin was forgotten, yet his ring still drips gold. A thought that multiplies itself: you recognize your own craft.',
  'core.relics.relic_draupnir.effectOwned': '+5% of Transmutation per second, without spending Faith',
  'core.relics.relic_draupnir.effectUnowned': 'Yields 5% of Transmutation per second',

  'core.relics.relic_ark.name': 'Ark of the Cosmic Covenant',
  'core.relics.relic_ark.desc': 'The highest Fragments balance reached in this cycle multiplies your Faith/s.',
  'core.relics.relic_ark.lore': 'Overlaid with sacred gold and celestial cherubim, the ark manifests the direct power of the Sphere within the temple.',
  'core.relics.relic_ark.effect': 'Cycle Peak of Fragments multiplies Faith/s • Currently ×{mult}',

  'core.relics.floatingTransmute': '+{amount} FRAGMENTS!',
  'core.relics.finiteSummary': 'Capped relics ({maxed}/{total} maxed)',
  'core.relics.maxLevelBadge': 'MAX LEVEL',
  'core.relics.eternalCostNote': 'Cost +{pct}% per level after {threshold}.',
  'core.relics.completed': 'COMPLETED',
  'core.relics.restoreMax': 'RESTORE MAX ({count})',
  'core.relics.restoreOne': 'CLICK TO RESTORE',

  // Cult Status (Stats)
  'core.stats.faithPerSecBlessed': '+{rate} Faith/s (2× Blessing)',
  'core.stats.fervorPerSec': '+{rate} Fervor/s',
} as const satisfies Record<keyof typeof ptBrCore, string>;
