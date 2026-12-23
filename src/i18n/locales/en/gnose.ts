import type { ptBrGnose } from '../pt-BR/gnose.js';

export const enGnose = {
  // Tiers
  'gnose.tier.1': 'I. AWAKENING & AUTOMATION',
  'gnose.tier.2': 'II. PERSISTENCE & ECONOMY',
  'gnose.tier.3': 'III. POWER OF THE CULT',
  'gnose.tier.4': 'IV. APOTHEOSIS',

  'gnose.tierReward.1.goal': '5/5 Bonus: Autoclicker 1/s',
  'gnose.tierReward.1.active': '✓ 5/5 Bonus: Autoclicker 1/s',
  'gnose.tierReward.2.goal': '5/5 Bonus: +0.5/s Autoclicker',
  'gnose.tierReward.2.active': '✓ 5/5 Bonus: +0.5/s Autoclicker',
  'gnose.tierReward.3.goal': '4/4 Bonus: +0.5/s Autoclicker',
  'gnose.tierReward.3.active': '✓ 4/4 Bonus: +0.5/s Autoclicker',
  'gnose.tierReward.4.goal': '4/4 Bonus: +10% Global Faith',
  'gnose.tierReward.4.active': '✓ 4/4 Bonus: +10% Global Faith',

  // Hermetic Tree Nodes
  'gnose.node.gn_memoria_selos.name': 'Hermetic Memory',
  'gnose.node.gn_memoria_selos.title': 'Unbreakable Tablets',
  'gnose.node.gn_memoria_selos.desc':
    'Immediately breaks the Seal of Incarnation and keeps it open after every Ascension (Incarnation stages still reset upon ascending). Also unlocks Convert Max for the Faithful and the Buy Max option in the Rites and Relics panels.',
  'gnose.node.gn_memoria_selos.lore':
    'What was engraved upon the Emerald Tablet cannot be sealed anew by mortal centuries.',
  'gnose.node.gn_memoria_selos.effect':
    'Keeps the Seal of Incarnation open upon ascending · unlocks Buy Max in Faithful, Rites, and Relics',

  'gnose.node.gn_init_fervor.name': 'Astral Flame',
  'gnose.node.gn_init_fervor.title': 'Unquenchable Fire',
  'gnose.node.gn_init_fervor.desc':
    'Permanently enhances the "Fervor Production" Rite: each level multiplies Fervor by 2.18× instead of 2× (+9% compounding per level, yielding ~2.5× more Fervor at level 50) and its cost rises by +75% per level instead of +80% (~76% cheaper at level 50).',
  'gnose.node.gn_init_fervor.lore':
    'The fire that burns above the planetary spheres needs no earthly timber to consume the firmament.',
  'gnose.node.gn_init_fervor.effect':
    'Strengthens and discounts every level of the "Fervor Production" Rite (~2.5× Fervor and −76% cost at lv. 50)',

  'gnose.node.gn_automation.name': 'Autonomous Cult & Rupture',
  'gnose.node.gn_automation.title': 'Devotion and Breaking of the Seals',
  'gnose.node.gn_automation.desc':
    'Every second, automatically opens any closed Seals you can afford (the Seal of Gnosis opens without spending Faith) and converts as many Faithful as possible with the remaining Faith. You can pause auto-conversion in the Court of the Faithful panel.',
  'gnose.node.gn_automation.lore':
    'Mortal minds sleepwalk to the cathedral courtyard, and every shackle breaks the instant devotion meets its price.',
  'gnose.node.gn_automation.effect':
    'Automatically opens Seals and converts max Faithful every 1s using your Faith',

  'gnose.node.gn_relic_gain.name': 'Astral Alchemy',
  'gnose.node.gn_relic_gain.title': 'Transfigured Matter',
  'gnose.node.gn_relic_gain.desc':
    'Immediately multiplies Fragments gained from every Transmutation by 2.5× (even before restoring the Phoenix) and enhances the "Fragment Gain" Rite (revealed by the Phoenix): each level multiplies by 3.1× instead of 3× and scales slower in cost (at level 20, yields ~3× more Fragments at ~33% lower cost).',
  'gnose.node.gn_relic_gain.lore':
    'The crucible reveals the essence that already slumbered within matter.',
  'gnose.node.gn_relic_gain.effect':
    '2.5× Fragments on Transmutation · strengthens and discounts the "Fragment Gain" Rite (~3× at lv. 20)',

  'gnose.node.gn_unlimited_relics.name': 'Unlimited Relics',
  'gnose.node.gn_unlimited_relics.title': 'Overflow of the Opus',
  'gnose.node.gn_unlimited_relics.desc':
    'Removes the level 20 cap on the Cornucopia of Amalthea and the Torch of Prometheus. The first 20 levels keep their fixed cost; from the 21st onward, each new level costs +15% more than the last. Other Relics keep their caps (to retain levels upon ascending, assimilate Eternal Crypt).',
  'gnose.node.gn_unlimited_relics.lore':
    'The horn never runs dry and the stolen fire never goes out; it only needed its containing seal broken.',
  'gnose.node.gn_unlimited_relics.effect':
    'Removes the lv. 20 cap on Cornucopia and Torch (+15% cost per level after 20)',

  'gnose.node.gn_init_faith.name': 'Primordial Emanation',
  'gnose.node.gn_init_faith.title': 'Spark of the Nous',
  'gnose.node.gn_init_faith.desc':
    'Reduces Faithful price scaling from +10% to +9% per purchase (stacks with the Caduceus of Hermes down to a +5% minimum), makes total Faithful boost all Faith (+25% at 100 Faithful; +50% at 400), and grants 1,000 Faith right after buying or ascending.',
  'gnose.node.gn_init_faith.lore':
    "Even when the temple returns to dust, the first spark of the Nous remains lit in the Sphere's memory.",
  'gnose.node.gn_init_faith.effect':
    'Faithful scale +9% cost per purchase (down from +10%) · Faithful boost all Faith (+25% at 100) · starts with 1,000 Faith',

  'gnose.node.gn_keep_relics.name': 'Eternal Crypt',
  'gnose.node.gn_keep_relics.title': 'Preservation of the Opus Magnum',
  'gnose.node.gn_keep_relics.desc':
    "Upon ascending, preserves 100% of the levels of capped Relics (Phoenix, Caduceus, Draupnir, and Ark) and 50% of the levels of the Cornucopia of Amalthea and Torch of Prometheus (rounded down). Note: the Ark's bonus resumes scaling once you obtain Fragments in the new cycle.",
  'gnose.node.gn_keep_relics.lore':
    "The relics of forgotten gods were fused into the Sphere's very core, rendering them immune to the dissolution of cycles.",
  'gnose.node.gn_keep_relics.effect':
    'On ascension, keeps 50% of Cornucopia and Torch levels and 100% of all other Relics',

  'gnose.node.gn_ritual_relic_automation.name': 'Autonomous Liturgy & Workshop',
  'gnose.node.gn_ritual_relic_automation.title': 'Vigil-Free Rites and Artificers',
  'gnose.node.gn_ritual_relic_automation.desc':
    "Every second, automatically purchases Rites of Fervor levels and restores Relics. Follows each panel's Buy Max checkbox (unchecked: 1 level at a time; checked: maximum affordable), prioritizing the Phoenix and best cost-efficiency. Can be paused in each panel.",
  'gnose.node.gn_ritual_relic_automation.lore':
    "The chants keep the flame alive and transmuted ashes find their place in the works of old gods, without awaiting the Sphere's hand.",
  'gnose.node.gn_ritual_relic_automation.effect':
    'Automatically buys Rites and Relics every 1s · uses Buy Max if enabled on the panel',

  'gnose.node.gn_bencao_eterna.name': 'Perpetual Vigil',
  'gnose.node.gn_bencao_eterna.title': 'Endless Ecstasy',
  'gnose.node.gn_bencao_eterna.desc':
    'Keeps the Incarnation Blessing permanently active (2× Faith/s with no need to click to recharge; does not alter Faith per click) and automatically evolves to the next Incarnation stage every second when sufficient Faith is held. Can be paused in the Incarnation panel.',
  'gnose.node.gn_bencao_eterna.lore':
    'When the Prophet beholds Gnosis, prayer ceases to be a fleeting breath and becomes an eternal state of being.',
  'gnose.node.gn_bencao_eterna.effect':
    'Permanent Blessing (2× Faith/s) · automatically evolves Incarnation stages every 1s',

  'gnose.node.gn_followers_syn.name': 'Spherical Congregation',
  'gnose.node.gn_followers_syn.title': 'Resonance of the Devotees',
  'gnose.node.gn_followers_syn.desc':
    "Replaces Primordial Emanation's Faithful bonus with a far stronger synergy on Faith per click and Faith/s: at 100 Faithful, jumps from 1.25× to 11×; at 400 Faithful, from 1.5× to 21×.",
  'gnose.node.gn_followers_syn.lore':
    'Each devoted mind comes to reflect all others like mirrors set within a perfect sphere.',
  'gnose.node.gn_followers_syn.effect':
    "Faithful multiply all Faith (11× at 100 Faithful · 21× at 400 · replaces Primordial Emanation's bonus)",

  'gnose.node.gn_followers_economy.name': 'Convergence of the Faithful',
  'gnose.node.gn_followers_economy.title': 'The Unified Call',
  'gnose.node.gn_followers_economy.desc':
    'Reduces the base cost of all Faithful by 60% (single, bulk, and automatic purchases). Since each subsequent Devotee rises 5% to 10% in price, this discount sustains roughly 10 to 19 extra Faithful for the same Faith.',
  'gnose.node.gn_followers_economy.lore':
    'Every gathered voice makes the next call easier to hear.',
  'gnose.node.gn_followers_economy.effect':
    '−60% Faithful purchase cost (~10 to 19 extra Faithful for the same Faith)',

  'gnose.node.gn_followers_cubic.name': 'Harmonic Choir',
  'gnose.node.gn_followers_cubic.title': 'Sacred Geometry',
  'gnose.node.gn_followers_cubic.desc':
    "Upgrades Spherical Congregation's synergy on Faith per click and Faith/s as the cult grows: reaches 14.3× at 100 Faithful, 45.7× at 500 Faithful, and approaches 3× the value of Spherical Congregation in even larger cults.",
  'gnose.node.gn_followers_cubic.lore':
    'Three dimensions of mind, three octaves of chant: collective devotion swells with every converted soul.',
  'gnose.node.gn_followers_cubic.effect':
    'Amplifies Faithful synergy by up to 3× (14.3× at 100 Faithful · 45.7× at 500 Faithful)',

  'gnose.node.gn_gnose_mult.name': 'Eye of Trismegistus',
  'gnose.node.gn_gnose_mult.title': 'Threefold Wisdom',
  'gnose.node.gn_gnose_mult.desc':
    'Improves the Gnosis gain formula on ascension, yielding progressively more on large Ascensions: an Ascension that would grant 1,000 Gnosis yields ~1,320 (+32%); 10,000 becomes ~14,500 (+45%); and 100,000 becomes ~158,000 (+58%).',
  'gnose.node.gn_gnose_mult.lore':
    'Thrice-great is the one who beholds at once the mortal abyss, the astral fire, and the divine mind.',
  'gnose.node.gn_gnose_mult.effect':
    'Increases Gnosis gained on each Ascension (1K Ascension → ~1.32K · 100K → ~158K)',

  'gnose.node.gn_eternal_memory.name': 'Memory of the Opus',
  'gnose.node.gn_eternal_memory.title': 'Legacy of the Artificers',
  'gnose.node.gn_eternal_memory.desc':
    'Enhances Eternal Crypt: increases from 50% to 65% the fraction of levels retained from the Cornucopia of Amalthea and Torch of Prometheus on each Ascension (rounded down).',
  'gnose.node.gn_eternal_memory.lore':
    "The artificers' fire etches into matter what not even the cycles can erase.",
  'gnose.node.gn_eternal_memory.effect':
    'With Eternal Crypt: Cornucopia and Torch retain 65% of levels upon ascending (up from 50%)',

  'gnose.node.gn_apotheosis.name': 'Supreme Gnosis',
  'gnose.node.gn_apotheosis.title': 'The Infinite Circumference',
  'gnose.node.gn_apotheosis.desc':
    'Permanently reduces the Fervor cost of all Rites of Fervor levels by 20% (stacks with the scaling reduction of Astral Flame and Astral Alchemy).',
  'gnose.node.gn_apotheosis.lore':
    'The center is everywhere; the circumference, nowhere. The Sphere remembers its fullness prior to creation.',
  'gnose.node.gn_apotheosis.effect':
    '−20% cost on all Rites of Fervor',

  'gnose.node.gn_empyrean_fire.name': 'Empyrean Fire',
  'gnose.node.gn_empyrean_fire.title': 'The Flame of the Firmament',
  'gnose.node.gn_empyrean_fire.desc':
    'Increases Fervor/s by +15% for each Incarnation stage above Neophyte: +15% at Consecrated (2nd), +30% at Ancestral (3rd), +45% at Eclipse (4th), and +60% at Solar (5th).',
  'gnose.node.gn_empyrean_fire.lore':
    'The flame no longer consumes the altar: it illuminates the firmament itself.',
  'gnose.node.gn_empyrean_fire.effect':
    '+15% Fervor/s per Incarnation stage beyond the 1st (up to +60% at the 5th stage)',

  'gnose.node.gn_perfect_opus.name': 'Perfect Opus',
  'gnose.node.gn_perfect_opus.title': 'Consummated Matter',
  'gnose.node.gn_perfect_opus.desc':
    'Strengthens the Faith/s multiplier of the Ark of the Cosmic Covenant by +25% per restored Ark level, reaching +100% (double the multiplier) at max level (4/4).',
  'gnose.node.gn_perfect_opus.lore':
    'Nothing is lost in the final fire: all matter finds its sacred form.',
  'gnose.node.gn_perfect_opus.effect':
    "Increases the Ark of the Cosmic Covenant's effect by +25% per level (up to 2× at lv. 4)",

  'gnose.node.gn_omniscience.name': 'Eye of Infinity',
  'gnose.node.gn_omniscience.title': 'Panoptic Vision',
  'gnose.node.gn_omniscience.desc':
    'Unlocks Auto-Transmutation (toggleable in Relics), generating every second 10% of the Fragments a Transmutation would yield now, without consuming your Faith. Combined with the Divine Ring of Draupnir (+5%/s), reaches 15%/s.',
  'gnose.node.gn_omniscience.lore':
    'The all-seeing one does not merely comprehend the universe: it becomes the very mind that conceives it.',
  'gnose.node.gn_omniscience.effect':
    'Auto-Transmutation: generates +10% of Transmutation/s without spending Faith (15%/s with Draupnir)',

  // Guardians Catalog
  'gnose.boss.boss_anubis.name': 'Anubis',
  'gnose.boss.boss_anubis.title': 'The Weigher of Souls',
  'gnose.boss.boss_anubis.mythology': 'Egyptian Mythology',
  'gnose.boss.boss_anubis.rewardName': 'Scales of Maat',
  'gnose.boss.boss_anubis.rewardDesc':
    'Breaks the Gnosis Tier I Seal and grants +50% (1.5×) permanent Faith/s and Fervor/s.',
  'gnose.boss.boss_anubis.lore':
    "In the Hall of Two Truths, the ancestral jackal raises the golden scales to weigh your cult's heart against the Feather of the Cosmos.",

  'gnose.boss.boss_cronos.name': 'Hades',
  'gnose.boss.boss_cronos.title': 'Lord of the Underworld',
  'gnose.boss.boss_cronos.mythology': 'Greek Mythology',
  'gnose.boss.boss_cronos.rewardName': 'Bident of the Underworld',
  'gnose.boss.boss_cronos.rewardDesc':
    'Breaks the Gnosis Tier II Seal and grants +50% (1.5×) permanent Faith/s and Fervor/s.',
  'gnose.boss.boss_cronos.lore':
    "From his throne in the depths of the Underworld, Hades raises his bident to shackle the cult's souls and bar the Sphere's light from piercing the gates of the dead.",

  'gnose.boss.boss_odin.name': 'Odin',
  'gnose.boss.boss_odin.title': 'Allfather of the Cosmic Tree',
  'gnose.boss.boss_odin.mythology': 'Norse Mythology',
  'gnose.boss.boss_odin.rewardName': 'Runes of Yggdrasil',
  'gnose.boss.boss_odin.rewardDesc':
    'Breaks the Gnosis Tier III Seal and grants +50% (1.5×) permanent Faith/s and Fervor/s.',
  'gnose.boss.boss_odin.lore':
    "Hung from the boughs of the World Ash, the one-eyed god brandishes Gungnir to stop the Sphere from claiming the secrets of cosmic wisdom and the cult's supreme power.",

  'gnose.boss.boss_tiamat.name': 'Primordial Chaos',
  'gnose.boss.boss_tiamat.title': 'The Void Before Creation',
  'gnose.boss.boss_tiamat.mythology': 'Primordial Cosmogony',
  'gnose.boss.boss_tiamat.rewardName': 'Seal of Creation (Apotheosis)',
  'gnose.boss.boss_tiamat.rewardDesc':
    'Breaks the Gnosis Tier IV Seal, bestows the Twilight of the Gods title, and multiplies all Faith and Fervor by 10×.',
  'gnose.boss.boss_tiamat.lore':
    'Before the gods, the orbits, and matter itself, there was only Chaos. The primordial void awakens to dissolve creation. All strength gathered by the cult will be put to the test so the Sphere may impose order upon the infinite.',

  'gnose.boss.boss_demiurge.name': 'The Demiurge',
  'gnose.boss.boss_demiurge.title': 'The False Creator',
  'gnose.boss.boss_demiurge.mythology': 'Gnostic Cosmogony',
  'gnose.boss.boss_demiurge.rewardName': 'Liberation of Creation',
  'gnose.boss.boss_demiurge.rewardDesc':
    "Ends the Demiurge's invasion and liberates the cult.",
  'gnose.boss.boss_demiurge.lore':
    'Yaldabaoth abandons the resources and marches upon the Sphere to claim creation.',

  // Gnose Tab & Ascension
  'gnose.list.joinTwo': '{a} and {b}',
  'gnose.list.joinMany': '{head}, and {last}',
  'gnose.hint.first': '1st Gnosis at {req} (1,000T) Faith (you have {current})',
  'gnose.hint.nextSame': 'Next Gnosis in +{missing} Faith (target: {target})',
  'gnose.hint.next': 'Next Gnosis at {target} Faith ({missing} remaining)',

  'gnose.readiness.badge.blocked': '{pct}% · No damage',
  'gnose.readiness.badge.hard': '{pct}% · Very hard',
  'gnose.readiness.badge.ready': '{pct}% · Ready',
  'gnose.readiness.status.blocked':
    'No damage — your attacks cannot harm the Guardian yet (60% minimum: {min60} Total Gnosis).',
  'gnose.readiness.status.hard':
    'Very hard — any unparried strike shatters the Sphere.',
  'gnose.readiness.status.ready':
    "Ready — your cult withstands the Guardian's strikes.",
  'gnose.readiness.curseTip': ' Defeats stack Curse (Retreating incurs no penalty).',
  'gnose.readiness.line':
    'Readiness {pct}% (your Total Gnosis: {totalGnosis}): {status}\nRecommended (80%): {rec80} Total Gnosis · 100%: {max100} Total Gnosis.\nRebuild Faithful, Fervor, and Relics before fighting to deal more damage.{curseTip}',

  'gnose.guardianReq.sealAnubis': 'Break the Seal of Gnosis to challenge Anubis.',
  'gnose.guardianReq.ready': 'Defeat to unlock these nodes.',
  'gnose.guardianReq.needPrevNode': 'Assimilate 1 Tier {tier} node ({owned}/1)',

  'gnose.ascension.dialogTitle': 'Gnostic Ascension',
  'gnose.ascension.dialogConfirm': 'Ascend',
  'gnose.ascension.dialogCancel': 'Cancel',
  'gnose.ascension.floatingGain': '+{amount} GNOSIS!',
  'gnose.ascension.lost.faith': 'Faith',
  'gnose.ascension.lost.faithful': 'Faithful',
  'gnose.ascension.lost.fervor': 'Fervor',
  'gnose.ascension.lost.rites': 'Rites',
  'gnose.ascension.lost.incarnationStages': 'Incarnation stages',
  'gnose.ascension.lost.fragments': 'Fragments',
  'gnose.ascension.lost.partialRelics': '{pct}% of Cornucopia and Torch levels',
  'gnose.ascension.lost.relics': 'Relics',
  'gnose.ascension.lost.seals': 'Seals',
  'gnose.ascension.kept.gnosis': 'Gnosis',
  'gnose.ascension.kept.treeNodes': 'Tree nodes',
  'gnose.ascension.kept.defeatedGuardians': 'defeated Guardians',
  'gnose.ascension.kept.achievements': 'achievements',
  'gnose.ascension.kept.eternalRelics':
    'other Relics and {pct}% of Cornucopia and Torch levels (rounded down)',
  'gnose.ascension.kept.incarnationSeal': 'Seal of Incarnation',
  'gnose.ascension.summary':
    'Your cult starts anew and you receive +{amount} Gnosis.\n\nYou lose: {lost}.\nYou keep: {kept}.',

  'gnose.challengeWarn.curseWarning':
    "\n\nWarning: defeat stacks Guardians' Curse (using Retreat during the duel applies no penalty).",
  'gnose.challengeWarn.titleBlocked': 'Warning: Insufficient Readiness ({pct}%)',
  'gnose.challengeWarn.titleHard': 'Warning: Very Hard Duel ({pct}%)',
  'gnose.challengeWarn.msgBlocked':
    'Your Readiness against {boss} is {pct}% (60% minimum to deal damage: {min60} Total Gnosis).\n\nIn this state, your attacks will deal no damage to the Guardian and any unparried strike will shatter the Sphere instantly.\n\nAscend to gather at least {rec80} Total Gnosis (80% recommended · 100%: {max100}) and rebuild your cult before fighting.{curseWarning}',
  'gnose.challengeWarn.msgHard':
    'Your Readiness against {boss} is {pct}% — below the recommended 80% ({rec80} Total Gnosis).\n\nVictory is possible, but the duel is VERY HARD: any unparried strike will shatter the Sphere instantly and you will deal reduced damage.\n\nFor a safer duel, gather {rec80} Total Gnosis (100%: {max100}) and rebuild Faithful, Fervor, and Relics before entering.{curseWarning}',
  'gnose.challengeWarn.confirmBlocked': 'Enter anyway',
  'gnose.challengeWarn.confirmHard': 'Challenge anyway',
  'gnose.challengeWarn.cancel': 'Back',

  'gnose.curse.hitkillNote': ' · shatters the Sphere on a missed parry',
  'gnose.curse.purifyBtn': '⚔ Purify against {boss}',
  'gnose.curse.purifyHint': 'Defeat the previous guardian to purify',
  'gnose.curse.bannerHtml':
    "<strong>Guardians' Curse ({stacks}/5):</strong> −{dmgRed}% damage to guardians and +{extraDmg}% damage taken{hitkillNote}.",

  'gnose.guardian.bestTimeTag': ' • Best: {time}s',
  'gnose.guardian.purifyLabel': '⚔ Purify Curse ({stacks}/5)',
  'gnose.guardian.reliveLabel': '⚔ Relive Duel',
  'gnose.guardian.purifyTitle': 'Defeat {boss} to remove all Curse stacks',
  'gnose.guardian.reliveSafeTitle': 'Relive the duel against {boss} with no curse risk',
  'gnose.guardian.reliveCurseTitle':
    'Relive the duel against {boss} (defeats stack Curse up to 5/5)',
  'gnose.guardian.subjugatedBadge': '{boss}: SUBJUGATED (×{mult} Faith/Fervor{bestTimeTag})',
  'gnose.guardian.sealAria': 'Tier sealed by {boss}',
  'gnose.guardian.challengeBtn': 'Challenge {boss}',

  'gnose.node.assimilated': 'ASSIMILATED',
  'gnose.node.cost': '{cost} Gnosis',

  'gnose.endgame.defeated': 'The Demiurge has been defeated and creation has been liberated.',
  'gnose.endgame.ready':
    'All {total} nodes assimilated! The Demiurge has awakened on the board — click it to begin the final duel (100% Readiness at 500K Total Gnosis).',
  'gnose.endgame.locked':
    'Final objective: subjugate the 4 Guardians and assimilate all {total} nodes to awaken the final confrontation against The Demiurge.',
  'gnose.endgame.rightDefeated': '✓ FINAL DUEL WON',
  'gnose.endgame.rightReady': '⚔ DEMIURGE AWAKENED',
  'gnose.endgame.missingOne': '{count} node left',
  'gnose.endgame.missingMany': '{count} nodes left',
  'gnose.endgame.title': 'Hermetic Tree: {owned}/{total} nodes assimilated',

  'gnose.productionHint.base':
    'Total Gnosis grants {mult} (+{pct}%) to Faith/click, Faith/s, and Fervor/s. Spending Gnosis on nodes does not reduce this bonus or Readiness.',
  'gnose.productionHint.firstRun':
    ' Tip: gathering +2 Gnosis (1.6e16 Faith) on your 1st Ascension already ensures 80% Readiness against Anubis and buys the 1st node.',

  // Boss Battle UI & Choreography
  'gnose.battle.phase1': 'Phase I',
  'gnose.battle.phase2': 'Phase II',
  'gnose.battle.phase3': 'Phase III',
  'gnose.battle.phase2Banner': 'PHASE II — THE GUARDIAN AWAKENS',
  'gnose.battle.phase3Banner': 'PHASE III — PRIMORDIAL FURY',
  'gnose.battle.phase2Feedback': 'Phase II: −15% Sphere. Faster strikes.',
  'gnose.battle.phase3Feedback': 'Phase III: −30% Sphere. Faster strikes.',

  'gnose.battle.attackBtnAriaDefault': 'Attack the guardian',
  'gnose.battle.attackBtnAriaBoss': 'Attack {boss}',
  'gnose.battle.attackCaption': 'ATTACK',
  'gnose.battle.bossHpAria': 'Guardian essence',
  'gnose.battle.sphereIntegrityLabel': 'SPHERE INTEGRITY',
  'gnose.battle.altarIntegrityAria': 'Altar integrity',
  'gnose.battle.retreatBtn': 'Retreat',
  'gnose.battle.retreatTitle': 'Cancels combat with no penalty. Shortcut: Escape.',
  'gnose.battle.skipProcessionBtn': 'Skip procession',
  'gnose.battle.autoSkipTitle': 'Automatically skips the procession in future battles',
  'gnose.battle.autoSkipLabel': 'Auto-skip',

  'gnose.battle.critPrefix': 'Critical! ',
  'gnose.battle.floatingCrit': '✦ CRITICAL! −{pct}%',
  'gnose.battle.noDamageFeedback': 'No damage: Readiness below {threshold}%.',
  'gnose.battle.circleForming': 'The circle of the Faithful is forming...',
  'gnose.battle.bossReady': '{boss} is ready. Prepare to parry!',
  'gnose.battle.bossApproaching': '{boss} approaches. Prepare to parry!',

  'gnose.battle.ritualStats.walking': 'The Guardian approaches the Sphere…',
  'gnose.battle.ritualStats.gatheringOut': 'Ritual: gathering the Faithful...',
  'gnose.battle.ritualStats.summoning': 'Ritual: summoning the procession...',
  'gnose.battle.ritualStats.circle': 'Ritual: circle {encircling}/{total}',

  'gnose.battle.victoryReturnStart': 'Victory! The Incarnation leads the Faithful back to the court.',
  'gnose.battle.victoryReturnCourt': 'The Faithful are in the court. The Incarnation returns to the altar.',
  'gnose.battle.climaxVictory': 'The Circle of the Faithful dissolves {boss}!',
  'gnose.battle.climaxDefeat': 'The Sphere fractures before {boss}!',

  'gnose.battle.missSpecial': 'Special strike unparried!',
  'gnose.battle.missStandard': 'Strike unparried!',
  'gnose.battle.missFeedback': '{prefix} −{dmg}% Sphere.',
  'gnose.battle.atRiskPrefix': 'AT RISK · ',
  'gnose.battle.lethalWarning': 'One unparried strike shatters the Sphere.',
  'gnose.battle.curseStat': 'Curse {stacks}/5 (−{dmgRed}% damage · +{extraDmg}% taken)',
  'gnose.battle.chainsWarning': 'Chains active: damage reduced!',
  'gnose.battle.comboStat': 'Combo ×{streak}',

  'gnose.battle.miracleAria': 'Channel Faithful Miracle: restores +10% Sphere Integrity',
  'gnose.battle.miracleBtn': '✦ MIRACLE +10% ({sec}s)',
  'gnose.battle.miracleFeedback': 'Miracle! +{healed}% Sphere.',
  'gnose.battle.miracleFloating': '✦ MIRACLE! +10% SPHERE',

  // Special Rift Announcements & Feedback
  'gnose.battle.wave.anubis': 'Scales of Anubis: compare the pans and click the HEAVIER weight!',
  'gnose.battle.wave.hades': 'Chains of Hades: break in order 1st → {last}!',
  'gnose.battle.wave.odin': "Odin's Raven: wait for the ring to shrink into the GREEN zone!",
  'gnose.battle.wave.chaos': 'Collapse of Chaos: parry all 3 orbital seals before time runs out!',
  'gnose.battle.wave.demiurge': 'Sun & Moon Ritual: tap when the needle crosses the GREEN center!',

  'gnose.battle.rift.kickerTrap': 'TRAP',
  'gnose.battle.rift.kickerScales': 'SCALES',
  'gnose.battle.rift.kickerChain': 'LINK {order}/{total}',
  'gnose.battle.rift.kickerVoid': 'VOID',

  'gnose.battle.rift.labelTrap': 'DO NOT TOUCH',
  'gnose.battle.rift.labelHeavier': 'HEAVIER',
  'gnose.battle.rift.labelBreakChain': 'BREAK {ordinal}',
  'gnose.battle.rift.labelLockedChain': '{ordinal} LOCKED',
  'gnose.battle.rift.labelRaven': 'RAVEN',
  'gnose.battle.rift.labelLastSeal': 'FINAL SEAL!',
  'gnose.battle.rift.labelSealLeft': 'SEAL ({left} LEFT)',
  'gnose.battle.rift.labelParry': 'PARRY',

  'gnose.battle.rift.detailTrap': 'Scales judged',
  'gnose.battle.rift.detailScales': 'Compare and click the heavier',
  'gnose.battle.rift.detailChainUnlocked': 'Link vulnerable now!',
  'gnose.battle.rift.detailChainLocked': 'Break {prev} first',
  'gnose.battle.rift.detailRaven': 'Parry in the green zone',
  'gnose.battle.rift.detailChaos': 'Prevent the collapse',
  'gnose.battle.rift.detailStandard': 'Click to block',
  'gnose.battle.rift.soulWeight': 'SOUL WEIGHT',

  'gnose.battle.rift.ariaTrap': 'Lighter pan ({weight}): scales already judged, do not touch.',
  'gnose.battle.rift.ariaScales': 'Scales of Anubis: weight {weight}. Click only the heavier weight.',
  'gnose.battle.rift.ariaChainUnlocked': 'Chain {order} of {total}: vulnerable link, click to break.',
  'gnose.battle.rift.ariaChainLocked':
    'Chain {order} of {total}: locked, break the {prev} link first.',
  'gnose.battle.rift.ariaDefault': "{label}: parry the Guardian's strike to protect the Sphere",

  'gnose.battle.rift.chainLockedFeedback':
    'Link locked! Break in order 1st → {last} (−{dmg}% Sphere).',
  'gnose.battle.rift.chainLockedFloating': 'WRONG ORDER! −{dmg}%',
  'gnose.battle.rift.odinMistimedFeedback':
    'Mistimed! Wait for the ring to enter the green zone. −{dmg}% Sphere.',
  'gnose.battle.rift.odinMistimedFloating': 'TOO EARLY! −{dmg}%',
  'gnose.battle.rift.scalesWrongFeedback': 'Lighter pan! −{dmg}% Sphere (×{mult}).',
  'gnose.battle.rift.scalesWrongFloating': 'LIGHTER! −{dmg}%',

  'gnose.battle.rift.parriedComboTag': ' Combo ×{streak} ·',
  'gnose.battle.rift.parriedScales': 'Scales judged! Avoid touching the lighter pan.',
  'gnose.battle.rift.parriedStandard': 'Strike parried',
  'gnose.battle.rift.parriedChainsComplete': 'Chains shattered! Full damage restored.',
  'gnose.battle.rift.parriedOdin': 'Raven intercepted! Next strike delayed.',
  'gnose.battle.rift.parriedChaosComplete': 'Collapse of Chaos averted!',
  'gnose.battle.rift.parriedChainStep': '{cur} link broken! Break the {next} link!',
  'gnose.battle.rift.parriedChaosStep': 'Seal dispelled! {left} left.',
  'gnose.battle.rift.parriedChaosSingle': 'Collapse averted!',
  'gnose.battle.rift.parriedFeedback': 'Parried!{comboTag} {detail}',
  'gnose.battle.rift.parriedFloating': '✦ PARRIED!',

  // Odin Parry Card
  'gnose.battle.odin.cardAria': "Parry Odin's raven",
  'gnose.battle.odin.heading': "ODIN'S RAVEN",
  'gnose.battle.odin.instructionHtml': 'Wait for the ring to enter the <b>green zone</b> and tap',
  'gnose.battle.odin.hint': 'Tapping early (red/amber) or late harms the Sphere',
  'gnose.battle.odin.ariaGreen': "Green: parry Odin's raven now!",
  'gnose.battle.odin.ariaSoon': 'Amber: prepare to parry the raven',
  'gnose.battle.odin.ariaWait': 'Red: wait for the ring to enter the green zone',
  'gnose.battle.odin.statusGreen': '✦ PARRY NOW! ✦',
  'gnose.battle.odin.statusSoon': 'GET READY…',
  'gnose.battle.odin.statusWait': 'WAIT…',

  // Demiurge Ritual Dial & Outcome
  'gnose.ritual.aria':
    'Sun & Moon Ritual: click or tap the dial when the needle crosses the central green band',
  'gnose.ritual.title': 'SUN & MOON RITUAL',
  'gnose.ritual.pass': 'Pass {pass}/{total}',
  'gnose.ritual.lastChance': 'Last chance ({pass}/{total})',
  'gnose.ritual.moonCaption': 'HEALS BOSS',
  'gnose.ritual.sunCaption': 'HARMS SPHERE',
  'gnose.ritual.centerLabel': '▼ PARRY HERE ▼',
  'gnose.ritual.hintHtml': 'Tap when the needle crosses the <b>green center</b>',
  'gnose.ritual.readoutGreen': '✦ GREEN ZONE — PARRY NOW! ✦',
  'gnose.ritual.readoutMoon': '☾ Moon · heals boss {pct}%',
  'gnose.ritual.readoutSun': '☀ Sun · harms Sphere {pct}%',
  'gnose.ritual.outcomeCenter': 'Perfect balance! Ritual parried.',
  'gnose.ritual.outcomeMoon': 'Moon: Demiurge heals +{pct}%',
  'gnose.ritual.outcomeSun': 'Sun: damage to Sphere −{pct}%',

  // Battle Results Popup
  'gnose.result.practiceVictoryTitle': 'DEMIURGE DEFEATED IN PRACTICE',
  'gnose.result.practiceDefeatTitle': 'SPHERE SHATTERED IN PRACTICE',
  'gnose.result.practiceDesc': 'Combat time: {time}s.',
  'gnose.result.practiceBadge': 'DEV MENU',
  'gnose.result.victoryTitle': '{boss} SUBJUGATED!',
  'gnose.result.rematchPurifyNote': " Guardians' Curse purified!",
  'gnose.result.rematchDesc':
    'Duel relived in {duration}s (best time: {best}s).{purifyNote}',
  'gnose.result.rematchBadgePurified': 'CURSE PURIFIED',
  'gnose.result.rematchBadgeMemory': 'DUEL MEMORY',
  'gnose.result.firstPurifyNote': ' · Curse purified!',
  'gnose.result.firstDesc': '{rewardName}: {rewardDesc}{purifyNote}',
  'gnose.result.firstBadge': 'MYTHIC VICTORY',
  'gnose.result.defeatTitle': 'ALTAR SHATTERED BY {boss}',
  'gnose.result.defeatBadge': 'ALTAR RETREAT',
  'gnose.result.defeatDiagnosis':
    'Readiness {pct}%: gather Total Gnosis to increase protection and parry every strike.',
  'gnose.result.defeatHitkillTag': ' (missing a parry shatters the Sphere)',
  'gnose.result.defeatCleanseHint': ' Defeat {boss} to purify.',
  'gnose.result.defeatCurseApplied':
    'Curse ({stacks}/5): −{dmgRed}% damage to guardian and +{extraDmg}% damage taken{hitkillTag}.{cleanseHint}',
  'gnose.result.defeatActiveCleanseHint': ' — defeat {boss} to purify',
  'gnose.result.defeatCurseNoNewStack':
    '{boss} adds no new stack. Active Curse ({stacks}/5){cleanseHint}.',
  'gnose.result.defeatNoCurse': 'Defeat with no Curse.',
  'gnose.result.defeatDesc': '{cursePrefix} {diagnosis}',

  // Battle Canvas Text
  'gnose.canvas.caption.leadingReturn': '✦ BACK TO THE COURT ✦',
  'gnose.canvas.caption.returningToAltar': '✦ RETURNING TO THE ALTAR ✦',
  'gnose.canvas.caption.walkingToPatio': '✦ GATHERING THE FAITHFUL ✦',
  'gnose.canvas.caption.gatheringAtPatio': '✦ SUMMONING THE PROCESSION ✦',
  'gnose.canvas.caption.leadingProcession': '✦ FORMING THE SACRED CIRCLE ✦',
  'gnose.canvas.victory': 'VICTORY',

  // Boss Rush (Trial of the Pleroma)
  'gnose.rush.stageHeader': 'TRIAL OF THE PLEROMA · {stage}/{total}',
  'gnose.rush.parriesStat': 'Parries: {parries}',
  'gnose.rush.stageAdvanceBanner': 'TRIAL OF THE PLEROMA · {stage}/{total} — {boss} (+{healed}% Sphere)',
  'gnose.rush.stageAdvanceFeedback':
    '{prevBoss} fell! {nextBoss} emerges (+{healed}% Sphere · {parries} parries).',
  'gnose.rush.victoryTitle': 'TRIAL OF THE PLEROMA COMPLETE!',
  'gnose.rush.victoryDesc':
    'All 5 Guardians subjugated in {duration}s with {parries} parries! Choose the Herald of the Cult.',
  'gnose.rush.victoryBadge': 'PLEROMA · 5/5',
  'gnose.rush.defeatTitle': 'TRIAL HALTED BY {boss}',
  'gnose.rush.defeatDesc':
    'Stages cleared: {cleared}/5 · Parries: {parries} · Time: {duration}s. No Curse applied.',
  'gnose.rush.defeatBadge': 'TRIAL OF THE PLEROMA',

  // Cult Heralds
  'gnose.herald.currency.faith': 'Faith',
  'gnose.herald.currency.followers': 'Faithful',
  'gnose.herald.currency.fervor': 'Fervor',
  'gnose.herald.currency.relics': 'Fragments',
  'gnose.herald.currency.gnose': 'Gnosis',

  'gnose.herald.anubis.name': 'Anubis',
  'gnose.herald.anubis.epithet': 'Vow of the Scales',
  'gnose.herald.anubis.summary':
    'Choose between extreme manual click power or exalted passive production.',
  'gnose.herald.anubis.stanceActive': 'Active Stance',
  'gnose.herald.anubis.stanceActiveDesc':
    '250× Faith/click · +25% crit chance · pauses orbital autoclick · −90% passive Faith/s.',
  'gnose.herald.anubis.stancePassive': 'Passive Stance',
  'gnose.herald.anubis.stancePassiveDesc':
    'Seals manual Sphere clicks · keeps orbital autoclick · 35× Faith/s, Fervor/s, and Fragments/s.',
  'gnose.herald.anubis.activeTag': 'Active (250× Click · −90% Faith/s)',
  'gnose.herald.anubis.passiveTag': 'Passive (35× Prod. · Click Sealed)',
  'gnose.herald.anubis.clickSealed': 'SEAL OF ANUBIS',

  'gnose.herald.hades.name': 'Hades',
  'gnose.herald.hades.epithet': 'Tribute of Shadows',
  'gnose.herald.hades.summary':
    'Continuously sacrifices living Faithful above 1 to forge a growing multiplier this cycle.',
  'gnose.herald.hades.detail':
    'Sacrifices 2%/s of living Faithful above 1 (without lowering the cost of recruiting new Faithful). Grants (1 + 0.12 × Sacrificed)^0.85 to Faith/s, Fervor/s, and Fragments/s.',
  'gnose.herald.hades.liveTag': '{sacrificed} sacrificed · ×{mult} Prod.',

  'gnose.herald.odin.name': 'Odin',
  'gnose.herald.odin.epithet': 'Eye of Omens',
  'gnose.herald.odin.summary':
    'Locks the parries of your Trial and resonates with every Miracle harvested by the cult.',
  'gnose.herald.odin.detail':
    'Locks {parries} parries (×{parryFactor}) multiplied by Miracle resonance (1 + 0.5×√Cycle + 0.1×ln(1 + Total)) to Faith/click, Faith/s, Fervor/s, and Fragments/s.',
  'gnose.herald.odin.preview':
    'Estimated live multiplier: ×{mult} ({cycle} cycle miracles · {total} total)',
  'gnose.herald.odin.liveTag': '{parries} parries · ×{mult} ({miracles} miracles)',

  'gnose.herald.chaos.name': 'Primordial Chaos',
  'gnose.herald.chaos.epithet': 'Wheel of Chance',
  'gnose.herald.chaos.summary':
    'Upon enthronement, Chaos rolls a unique multiplier that holds until the next Trial.',
  'gnose.herald.chaos.detail':
    'Rolls between 1.5× and 500× (skewed toward lower values) on 1 random currency (99%) or 2 distinct currencies (rare 1%!) among Faith, Faithful, Fervor, Fragments, and Gnosis. No free rerolls.',
  'gnose.herald.chaos.revealTitle': 'CHAOS HAS SEALED YOUR FATE',
  'gnose.herald.chaos.revealDoubleBadge': '✦ 1% RARITY — DOUBLE EXALTATION! ✦',
  'gnose.herald.chaos.revealSingleBadge': 'DECREE OF THE VOID',
  'gnose.herald.chaos.revealLine': '{currency}: ×{mult}',
  'gnose.herald.chaos.confirmClose': 'Accept Decree',

  'gnose.herald.demiurge.name': 'The Demiurge',
  'gnose.herald.demiurge.epithet': 'Usurpation of Matter',
  'gnose.herald.demiurge.summary':
    'Completely drains one cult currency (0×) to exalt another to the extreme.',
  'gnose.herald.demiurge.drainedLabel': 'Drained Currency (0×)',
  'gnose.herald.demiurge.buffedLabel': 'Exalted Currency ({mult})',
  'gnose.herald.demiurge.gnoseMultNote': '120× resources · 4.5× for Gnosis',
  'gnose.herald.demiurge.sameError': 'Choose distinct currencies to drain and exalt.',
  'gnose.herald.demiurge.liveTag': 'Drains {drained} (0×) → Exalts {buffed} (×{mult})',

  // Herald Enthronement Modal
  'gnose.herald.modal.eyebrow': 'THRONE OF THE PLEROMA · CONSECRATION',
  'gnose.herald.modal.title': 'Enthrone Herald of the Cult',
  'gnose.herald.modal.runStats': 'Trial completed in {duration}s · {parries} parries recorded',
  'gnose.herald.modal.currentHerald': 'Current Herald: {herald}',
  'gnose.herald.modal.emptyThrone': 'Empty Throne',
  'gnose.herald.modal.enthronedPill': 'ENTHRONED',
  'gnose.herald.modal.warning':
    'Only 1 Herald may occupy the Throne at a time. To change Herald, stance, currencies, or roll Chaos again, you must complete the Trial of the Pleroma anew.',
  'gnose.herald.modal.enthroneBtn': 'Enthrone {herald}',
  'gnose.herald.modal.enthroneChaosBtn': 'Invoke Roll of Chaos',
  'gnose.herald.modal.decideLaterBtn': 'Decide Later',
  'gnose.herald.modal.keepCurrentBtn': 'Dismiss Consecration',
  'gnose.herald.modal.keepCurrentConfirmTitle': 'Dismiss Consecration?',
  'gnose.herald.modal.keepCurrentConfirmDesc':
    'You will keep your current Herald ({herald}) and forfeit the {parries} pending parries from this Trial.',
  'gnose.herald.modal.keepCurrentConfirmBtn': 'Keep Current',
  'gnose.herald.modal.popupTitle': 'HERALD ENTHRONED: {herald}',
  'gnose.herald.modal.popupBadge': 'THRONE OF THE PLEROMA',

  // Pantheon Bar (Gnose Tab)
  'gnose.pantheon.title': 'Pantheon of the Pleroma · Throne of the Herald',
  'gnose.pantheon.emptyTitle': 'Empty Throne',
  'gnose.pantheon.emptyDesc':
    'Complete the Trial of the Pleroma (5 Guardians in sequence) to enthrone 1 of the 5 Heralds.',
  'gnose.pantheon.records': 'Best time: {time} · Best parries: {parries}',
  'gnose.pantheon.noTime': '—',
  'gnose.pantheon.timeSec': '{sec}s',
  'gnose.pantheon.startRushBtn': 'Begin Trial of the Pleroma',
  'gnose.pantheon.startRushTitle':
    'Face Anubis, Hades, Odin, Primordial Chaos, and The Demiurge in continuous combat (+25% Sphere per boss)',
  'gnose.pantheon.consecrateBtn': 'Enthrone Herald ({parries} Parries)',
} as const satisfies Record<keyof typeof ptBrGnose, string>;
