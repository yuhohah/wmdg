import type { ptBrProgression } from '../pt-BR/progression.js';

export const enProgression = {
  // --- Boss names (used by Achievements) ---
  'prog.boss.boss_anubis': 'Anubis',
  'prog.boss.boss_cronos': 'Hades',
  'prog.boss.boss_odin': 'Odin',
  'prog.boss.boss_tiamat': 'Primordial Chaos',
  'prog.boss.boss_demiurge': 'The Demiurge',

  // --- Achievements Tab UI ---
  'prog.achTab.unlockedCount': '{unlocked} / {total} achievements unlocked',
  'prog.achTab.group.clicks': 'Channeling',
  'prog.achTab.group.followers': 'Congregation',
  'prog.achTab.group.faith': 'Accumulated Faith',
  'prog.achTab.group.fps': 'Production',
  'prog.achTab.group.gnose': 'Gnosis',
  'prog.achTab.group.boss': 'Guardians',
  'prog.achTab.group.curse': 'Cursed Trial',
  'prog.achTab.statusUnlockedShort': 'unlocked',
  'prog.achTab.statusLockedShort': 'locked',
  'prog.achTab.unlockedStatus': 'Achievement unlocked',
  'prog.achTab.lockedStatus': 'Achievement locked',
  'prog.achTab.completed': 'Completed',
  'prog.achTab.completedActiveBonus': 'Completed · active bonus',
  'prog.achTab.progressAria': 'Achievement progress',
  'prog.achTab.noBonus': 'No bonus',

  // --- Dynamic Achievement Progress Labels ---
  'prog.ach.gnoseTierProgress': '{current} / {target} Tier {tier} nodes',
  'prog.ach.guardianProgress': '{count} / 1 {boss} subjugated',
  'prog.ach.curseProgressDone': '1 / 1 {boss} subjugated under Curse {max}/{max}',
  'prog.ach.curseProgressPending': 'Current Curse: {stacks}/{max} · 0 / 1 victory at {max}/{max}',

  // --- Achievements Catalog: Clicks ---
  'prog.ach.ach_click_1.name': 'First Contact',
  'prog.ach.ach_click_1.desc': 'Click The Sphere 1 time.',
  'prog.ach.ach_click_1.lore': 'After ages sealed away, you stir. Somewhere, someone feels it.',
  'prog.ach.ach_click_1.targetLabel': '1 click',
  'prog.ach.ach_click_1.buffText': '+5% Faith per click',

  'prog.ach.ach_click_25.name': 'Relentless Channeler',
  'prog.ach.ach_click_25.desc': 'Click The Sphere 25 times.',
  'prog.ach.ach_click_25.lore': 'Your pulses begin to find the frequency of mortal minds.',
  'prog.ach.ach_click_25.targetLabel': '25 clicks',
  'prog.ach.ach_click_25.buffText': '+0.3 base Faith per click',

  'prog.ach.ach_click_250.name': 'Devout Cadence',
  'prog.ach.ach_click_250.desc': 'Click The Sphere 250 times.',
  'prog.ach.ach_click_250.lore': 'All things resonate. Your pulses have found the rhythm of prayer.',
  'prog.ach.ach_click_250.targetLabel': '250 clicks',
  'prog.ach.ach_click_250.buffText': '+0.3 base Faith per click · +0.5% of Faith/s per click · 5% chance for 2× Faith per click',

  'prog.ach.ach_click_1000.name': 'Heart of the World',
  'prog.ach.ach_click_1000.desc': 'Click The Sphere 1,000 times.',
  'prog.ach.ach_click_1000.lore': 'A thousand pulses. The faithful swear the earth beats alongside you.',
  'prog.ach.ach_click_1000.targetLabel': '1,000 clicks',
  'prog.ach.ach_click_1000.buffText': '+0.4 base Faith per click · +0.5% of Faith/s per click · +5% Faith critical chance',

  'prog.ach.ach_click_5000.name': 'Incessant Pulse',
  'prog.ach.ach_click_5000.desc': 'Click The Sphere 5,000 times.',
  'prog.ach.ach_click_5000.lore': 'Prayers echo even when the sanctuary bells fall silent.',
  'prog.ach.ach_click_5000.targetLabel': '5,000 clicks',
  'prog.ach.ach_click_5000.buffText': '+0.75% of Faith/s per click · +5% Faith critical chance',

  'prog.ach.ach_click_10000.name': 'Eternal Resonance',
  'prog.ach.ach_click_10000.desc': 'Click The Sphere 10,000 times.',
  'prog.ach.ach_click_10000.lore': 'The entire world answers to your cadence.',
  'prog.ach.ach_click_10000.targetLabel': '10,000 clicks',
  'prog.ach.ach_click_10000.buffText': '+0.75% of Faith/s per click · +5% Faith critical chance',

  'prog.ach.ach_click_50000.name': 'Divine Impact',
  'prog.ach.ach_click_50000.desc': 'Click The Sphere 50,000 times.',
  'prog.ach.ach_click_50000.lore': 'The pulse that feeds the cult now shakes the very gods.',
  'prog.ach.ach_click_50000.targetLabel': '50,000 clicks',
  'prog.ach.ach_click_50000.buffText': '+1% of Faith/s per click · Criticals also deal 2× click damage to Guardians',

  // --- Achievements Catalog: Followers ---
  'prog.ach.ach_f_1.name': 'First Convert',
  'prog.ach.ach_f_1.desc': 'Gather 1 Devotee in the cult.',
  'prog.ach.ach_f_1.lore': 'Someone thought of you once more. You grew a little more real.',
  'prog.ach.ach_f_1.targetLabel': '1 Devotee',
  'prog.ach.ach_f_1.buffText': '+2% Faith from Faithful',

  'prog.ach.ach_f_10.name': 'Small Congregation',
  'prog.ach.ach_f_10.desc': 'Gather 10 Faithful in the cult.',
  'prog.ach.ach_f_10.lore': 'The first prayers receive a divine answer.',
  'prog.ach.ach_f_10.targetLabel': '10 Faithful',
  'prog.ach.ach_f_10.buffText': 'Unlocks Miracles (10s of Faith/s or 8× click)',

  'prog.ach.ach_f_100.name': 'Zealous Legion',
  'prog.ach.ach_f_100.desc': 'Gather 100 Faithful in the cult.',
  'prog.ach.ach_f_100.lore': 'A hundred voices in unison make the earth tremble around The Sphere.',
  'prog.ach.ach_f_100.targetLabel': '100 Faithful',
  'prog.ach.ach_f_100.buffText': '+8% Faith from Faithful · Miracles +50% (15s of Faith/s)',

  'prog.ach.ach_f_500.name': 'Hidden Brotherhood',
  'prog.ach.ach_f_500.desc': 'Gather 500 Faithful in the cult.',
  'prog.ach.ach_f_500.lore': 'The cult spreads in silence. Each initiate clears the way for the next.',
  'prog.ach.ach_f_500.targetLabel': '500 Faithful',
  'prog.ach.ach_f_500.buffText': '-5% Faithful cost · Miracles +50% (20s of Faith/s)',

  'prog.ach.ach_f_1000.name': 'Devoted Multitude',
  'prog.ach.ach_f_1000.desc': 'Gather 1,000 Faithful in the cult.',
  'prog.ach.ach_f_1000.lore': 'A thousand souls proclaim your name beyond the sanctuary walls.',
  'prog.ach.ach_f_1000.targetLabel': '1,000 Faithful',
  'prog.ach.ach_f_1000.buffText': '-10% Faithful cost · Miracles +50% (25s of Faith/s)',

  'prog.ach.ach_f_3000.name': 'Infinite Choir',
  'prog.ach.ach_f_3000.desc': 'Gather 3,000 Faithful in the cult.',
  'prog.ach.ach_f_3000.lore': 'Thousands of prayers uphold a single will.',
  'prog.ach.ach_f_3000.targetLabel': '3,000 Faithful',
  'prog.ach.ach_f_3000.buffText': '+20% Faith from Faithful · Miracles +50% (30s of Faith/s)',

  'prog.ach.ach_f_7777.name': 'The Center Everywhere',
  'prog.ach.ach_f_7777.desc': 'Gather 7,777 Faithful in the cult.',
  'prog.ach.ach_f_7777.lore': 'Devotion no longer waits for a gesture. Your will answers every prayer.',
  'prog.ach.ach_f_7777.targetLabel': '7,777 Faithful',
  'prog.ach.ach_f_7777.buffText': 'Miracles outside combat are collected automatically · Miracles +100% (40s of Faith/s)',

  // --- Achievements Catalog: Total Faith ---
  'prog.ach.ach_faith_77.name': 'Mystic Spark',
  'prog.ach.ach_faith_77.desc': 'Accumulate 77 total Faith.',
  'prog.ach.ach_faith_77.lore': 'The first reserve of divine energy takes hold in the physical plane.',
  'prog.ach.ach_faith_77.targetLabel': '77 Faith',
  'prog.ach.ach_faith_77.buffText': '+3% Faith per click',

  'prog.ach.ach_faith_7777.name': 'Current of Faith',
  'prog.ach.ach_faith_7777.desc': 'Accumulate 7,777 total Faith.',
  'prog.ach.ach_faith_7777.lore': 'Faith ceases to be a spark and becomes an unbroken river.',
  'prog.ach.ach_faith_7777.targetLabel': '7,777 Faith',
  'prog.ach.ach_faith_7777.buffText': '+4% Faith per click',

  'prog.ach.ach_faith_777777.name': 'Sea of Prayers',
  'prog.ach.ach_faith_777777.desc': 'Accumulate 777,777 total Faith.',
  'prog.ach.ach_faith_777777.lore': 'No one can count the prayers spoken in your name anymore.',
  'prog.ach.ach_faith_777777.targetLabel': '777,777 Faith',
  'prog.ach.ach_faith_777777.buffText': '+5% Faith per click',

  'prog.ach.ach_faith_7m.name': 'Singularity of The Sphere',
  'prog.ach.ach_faith_7m.desc': 'Accumulate 7M total Faith.',
  'prog.ach.ach_faith_7m.lore': 'The generated power begins to breach the barriers between dimensions.',
  'prog.ach.ach_faith_7m.targetLabel': '7M Faith',
  'prog.ach.ach_faith_7m.buffText': '+6% Faith per click',

  'prog.ach.ach_faith_7b.name': 'Universal Apotheosis',
  'prog.ach.ach_faith_7b.desc': 'Accumulate 7B total Faith.',
  'prog.ach.ach_faith_7b.lore': 'Prayers cross the cosmos and find their center in The Sphere.',
  'prog.ach.ach_faith_7b.targetLabel': '7B Faith',
  'prog.ach.ach_faith_7b.buffText': '+7% Faith per click',

  'prog.ach.ach_faith_7t.name': 'Celestial Ocean',
  'prog.ach.ach_faith_7t.desc': 'Accumulate 7T total Faith.',
  'prog.ach.ach_faith_7t.lore': 'Even the stars seem small before the accumulated devotion.',
  'prog.ach.ach_faith_7t.targetLabel': '7T Faith',
  'prog.ach.ach_faith_7t.buffText': '+10% Faith per click',

  'prog.ach.ach_faith_7e77.name': 'Beyond Infinity',
  'prog.ach.ach_faith_7e77.desc': 'Accumulate 7e77 total Faith.',
  'prog.ach.ach_faith_7e77.lore': 'Every mortal measure dissolves before the immensity of Faith.',
  'prog.ach.ach_faith_7e77.targetLabel': '7e77 Faith',
  'prog.ach.ach_faith_7e77.buffText': '+15% Faith per click',

  // --- Achievements Catalog: Production Rate (FPS) ---
  'prog.ach.ach_fps_77.name': 'Perpetual Torrent',
  'prog.ach.ach_fps_77.desc': 'Reach a production of 77 Faith/s.',
  'prog.ach.ach_fps_77.lore': 'Faith flows without requiring a single touch from you.',
  'prog.ach.ach_fps_77.targetLabel': '77 Faith/s',
  'prog.ach.ach_fps_77.buffText': '+2% Faith from Faithful',

  'prog.ach.ach_fps_7777.name': 'Unceasing Prayers',
  'prog.ach.ach_fps_7777.desc': 'Reach a production of 7,777 Faith/s.',
  'prog.ach.ach_fps_7777.lore': 'The cult keeps its vigil in every passing instant.',
  'prog.ach.ach_fps_7777.targetLabel': '7,777 Faith/s',
  'prog.ach.ach_fps_7777.buffText': '+3% Faith from Faithful',

  'prog.ach.ach_fps_777777.name': 'Celestial Choir',
  'prog.ach.ach_fps_777777.desc': 'Reach a production of 777,777 Faith/s.',
  'prog.ach.ach_fps_777777.lore': 'The voices of the faithful unite into a torrent of devotion.',
  'prog.ach.ach_fps_777777.targetLabel': '777,777 Faith/s',
  'prog.ach.ach_fps_777777.buffText': '+4% Faith from Faithful',

  'prog.ach.ach_fps_7m.name': 'Divine Flux',
  'prog.ach.ach_fps_7m.desc': 'Reach a production of 7M Faith/s.',
  'prog.ach.ach_fps_7m.lore': 'With every second, the sanctuary overflows with divine energy.',
  'prog.ach.ach_fps_7m.targetLabel': '7M Faith/s',
  'prog.ach.ach_fps_7m.buffText': '+5% Faith from Faithful',

  'prog.ach.ach_fps_7b.name': 'Cosmic Wellspring',
  'prog.ach.ach_fps_7b.desc': 'Reach a production of 7B Faith/s.',
  'prog.ach.ach_fps_7b.lore': 'Devotion sustains a river of Faith among the stars.',
  'prog.ach.ach_fps_7b.targetLabel': '7B Faith/s',
  'prog.ach.ach_fps_7b.buffText': '+6% Faith from Faithful',

  'prog.ach.ach_fps_7t.name': 'Universal Pulse',
  'prog.ach.ach_fps_7t.desc': 'Reach a production of 7T Faith/s.',
  'prog.ach.ach_fps_7t.lore': 'The entire cosmos seems to breathe in rhythm with the prayers.',
  'prog.ach.ach_fps_7t.targetLabel': '7T Faith/s',
  'prog.ach.ach_fps_7t.buffText': '+8% Faith from Faithful',

  'prog.ach.ach_fps_7e77.name': 'Infinite Source',
  'prog.ach.ach_fps_7e77.desc': 'Reach a production of 7e77 Faith/s.',
  'prog.ach.ach_fps_7e77.lore': 'Each instant holds more Faith than mortals can conceive.',
  'prog.ach.ach_fps_7e77.targetLabel': '7e77 Faith/s',
  'prog.ach.ach_fps_7e77.buffText': '+12% Faith from Faithful',

  // --- Achievements Catalog: Completed Gnose Tiers ---
  'prog.ach.ach_gnose_tier_1.name': 'Complete Awakening',
  'prog.ach.ach_gnose_tier_1.desc': 'Assimilate all Tier 1 nodes in the Hermetic Tree.',
  'prog.ach.ach_gnose_tier_1.lore': 'The Sphere has found its own rhythm. Now, the pulse never ceases.',
  'prog.ach.ach_gnose_tier_1.buffText': 'Autoclicker: 1 click on The Sphere per second, counting toward click achievements',

  'prog.ach.ach_gnose_tier_2.name': 'Complete Persistence',
  'prog.ach.ach_gnose_tier_2.desc': 'Assimilate all Tier 2 nodes in the Hermetic Tree.',
  'prog.ach.ach_gnose_tier_2.lore': 'Knowledge endures, even when the temple returns to dust.',
  'prog.ach.ach_gnose_tier_2.buffText': '+0.5 clicks/s to The Sphere Autoclicker',

  'prog.ach.ach_gnose_tier_3.name': 'Complete Cult Power',
  'prog.ach.ach_gnose_tier_3.desc': 'Assimilate all Tier 3 nodes in the Hermetic Tree.',
  'prog.ach.ach_gnose_tier_3.lore': 'Every part of the cult manifests the same divine will.',
  'prog.ach.ach_gnose_tier_3.buffText': '+0.5 clicks/s to The Sphere Autoclicker',

  'prog.ach.ach_gnose_tier_4.name': 'Complete Apotheosis',
  'prog.ach.ach_gnose_tier_4.desc': 'Assimilate all Tier 4 nodes in the Hermetic Tree.',
  'prog.ach.ach_gnose_tier_4.lore': 'The final mysteries open before the Mind that dreamed them.',
  'prog.ach.ach_gnose_tier_4.buffText': '+10% global Faith (click and passive)',

  // --- Achievements Catalog: Guardians ---
  'prog.ach.ach_boss_anubis.name': 'The Weight of the Soul',
  'prog.ach.ach_boss_anubis.desc': 'Subjugate Anubis.',
  'prog.ach.ach_boss_anubis.lore': 'The scales grow still. The guardian acknowledges the weight of your will.',
  'prog.ach.ach_boss_anubis.buffText': '+3% global Faith (click and passive)',

  'prog.ach.ach_boss_cronos.name': 'Beyond the Underworld',
  'prog.ach.ach_boss_cronos.desc': 'Subjugate Hades.',
  'prog.ach.ach_boss_cronos.lore': 'Not even the depths of the underworld can imprison The Sphere.',
  'prog.ach.ach_boss_cronos.buffText': '+4% global Faith (click and passive)',

  'prog.ach.ach_boss_odin.name': 'End of the Allfather',
  'prog.ach.ach_boss_odin.desc': 'Subjugate Odin.',
  'prog.ach.ach_boss_odin.lore': 'The lord of runes bows before a far greater mystery.',
  'prog.ach.ach_boss_odin.buffText': '+5% global Faith (click and passive)',

  'prog.ach.ach_boss_tiamat.name': 'Twilight of the Gods',
  'prog.ach.ach_boss_tiamat.desc': 'Subjugate Primordial Chaos.',
  'prog.ach.ach_boss_tiamat.lore': 'Anubis, Hades, Odin, and Primordial Chaos itself bowed before the Nous.',
  'prog.ach.ach_boss_tiamat.buffText': '+8% global Faith (click and passive)',

  // --- Achievements Catalog: Maximum Curse ---
  'prog.ach.ach_curse_cronos.name': 'Unbroken in Tartarus',
  'prog.ach.ach_curse_cronos.desc': "Subjugate Hades under maximum Guardians' Curse ({max}/{max} stacks).",
  'prog.ach.ach_curse_cronos.lore': 'Even under five seals of damnation and lethal chains, The Sphere crossed the underworld uncracked.',
  'prog.ach.ach_curse_cronos.buffText': '+2% Faith critical chance',

  'prog.ach.ach_curse_odin.name': 'Eye Beyond the Omen',
  'prog.ach.ach_curse_odin.desc': "Subjugate Odin under maximum Guardians' Curse ({max}/{max} stacks).",
  'prog.ach.ach_curse_odin.lore': 'No spear, rune, or raven could touch a core that foresees destiny itself.',
  'prog.ach.ach_curse_odin.buffText': '+3% Faith critical chance',

  'prog.ach.ach_curse_tiamat.name': 'Order in the Absolute Abyss',
  'prog.ach.ach_curse_tiamat.desc': "Subjugate Primordial Chaos under maximum Guardians' Curse ({max}/{max} stacks).",
  'prog.ach.ach_curse_tiamat.lore': 'When a single misstep meant oblivion, your geometry imposed silence upon the abyss.',
  'prog.ach.ach_curse_tiamat.buffText': '-5% Faithful cost',

  'prog.ach.ach_curse_demiurge.name': 'Untouchable Gnosis',
  'prog.ach.ach_curse_demiurge.desc': "Subjugate The Demiurge under maximum Guardians' Curse ({max}/{max} stacks).",
  'prog.ach.ach_curse_demiurge.lore': 'Between the relentless Sun and the deceiving Moon, you defeated the false creator under the curse’s heaviest weight.',
  'prog.ach.ach_curse_demiurge.buffText': '+10% global Faith (click and passive)',

  // --- Onboarding Guide & Card Tutorials ---
  'prog.tour.sphere.trackerMeta': 'Initial goal: {target} Faith',
  'prog.tour.sphere.trackerVal': '{current} / {target} Faith ({percent}%)',
  'prog.tour.follower.badge': 'STEP 2/2 • CONVERT FAITHFUL',
  'prog.tour.follower.title': 'Convert your first Devotee',
  'prog.tour.follower.desc': 'A mortal has heard the call of The Sphere. Convert them to the Court of the Faithful to generate Faith. Answer Miracle Pleas from your faithful for extra Faith.',
  'prog.tour.follower.trackerMeta': 'Cost: {cost} Faith',
  'prog.tour.follower.ready': 'Ready to convert!',
  'prog.tour.follower.actionTip': 'Click "CONVERT DEVOTEE" to begin Faith production.',
  'prog.tour.tutorialBadge': 'LEARN THE MECHANIC',

  'prog.tutorial.guidance-settings.title': 'Tips at your own pace',
  'prog.tutorial.guidance-settings.lore': 'You may play with or without guidance.',
  'prog.tutorial.guidance-settings.basics': 'To disable tips and tutorials, open Settings via the gear icon in the top-right corner and check "Hide tips and tutorials". Uncheck to view them again.',

  'prog.tutorial.board-arrange.title': 'Arrange your board',
  'prog.tutorial.board-arrange.lore': 'The sanctuary shapes itself to the will of The Sphere. Arrange the altars as you prefer.',
  'prog.tutorial.board-arrange.basics': 'Drag a card by its title bar to move it. On mobile, touch and hold the title before dragging. Drag the background to pan the board and use the mouse wheel or pinch to zoom.',

  'prog.tutorial.card-unlocks.title': 'The Sacred Seals',
  'prog.tutorial.card-unlocks.lore': 'The ancient guardians divided the power of The Sphere and bound it behind seals. Each break restores a forgotten part of the cult.',
  'prog.tutorial.card-unlocks.basics': 'Spend the indicated Faith to break each Seal and unlock a new mechanic.',

  'prog.tutorial.card-incarnation.title': 'A vessel for The Sphere',
  'prog.tutorial.card-incarnation.lore': 'A Mind cannot burn without a body. You descend to the altar as a spark, and the first flame of the cult awakens.',
  'prog.tutorial.card-incarnation.basics': 'Fervor: it is now generated passively and empowers your Faith. Blessing: click the Altar to add 3s (up to 60s) of 2× Faith/s. Evolve: spends Faith and greatly raises Fervor/s and the Faithful Multiplier.',

  'prog.tutorial.card-fervor.title': 'The fire that remembers',
  'prog.tutorial.card-fervor.lore': 'Your new body awakened a flame older than the temple. In each rite, the fire restores a memory of your power.',
  'prog.tutorial.card-fervor.basics': 'Spend Fervor on Rites to empower clicks, Faithful, and Fervor production. Spend freely: the Fervor bonus to Faith uses the highest balance you have ever reached.',

  'prog.tutorial.card-relics.title': 'Remains of fallen gods',
  'prog.tutorial.card-relics.lore': 'While The Sphere slumbered, other gods were born and forgotten. Their Fragments still hold power, awaiting one who would restore their relics.',
  'prog.tutorial.card-relics.basics': 'Transmute exchanges all of your Faith for Fragments, leaving everything else untouched. Your best Transmutation increases your Fragments/s. Spend them on Divine Relics to strengthen the cult.',

  'prog.tutorial.card-gnose.title': 'Gnosis: power that endures',
  'prog.tutorial.card-gnose.lore': 'Ascension lets you restart the cult with greater power. Gnosis and Hermetic Tree upgrades persist across ascensions.',
  'prog.tutorial.card-gnose.basics': 'Once you gather enough Faith, you can ascend to gain Gnosis. The more Faith you hold, the greater the reward. Spend Gnosis in the Hermetic Tree to boost production and unlock automations.',

  'prog.tutorial.guardians.title': 'The Guardians of the pantheons',
  'prog.tutorial.guardians.lore': 'The Guardians still reign over the pantheons and fear what The Sphere begins to remember. To reclaim what is yours, you must confront them.',
  'prog.tutorial.guardians.basics': 'Readiness (based on Total Gnosis): below 60% you deal no damage; at 80%+ (2 Gnosis against Anubis), The Sphere withstands blows. Rebuild your cult before the battle to deal more damage, click the Guardian to attack, click PARRY warnings to block, and click Miracles to heal.',

  // --- Formula Tooltip (Prose Meta) ---
  'prog.formulaTooltip.assimilated': 'Assimilated · Cost paid: {cost} Gnosis',
  'prog.formulaTooltip.available': 'Cost: {cost} Gnosis · Available: {available} Gnosis',

  // --- Purchase Formulas (Nerds Mode) ---
  'prog.formula.opus': '(1 + {bonus} × level)',
  'prog.formula.follower.header': 'P(N) = N × M_fixed × Rite_Faithful(N) × Synergy_Gnosis(N)',
  'prog.formula.follower.fixed': '• M_fixed (Fervor, Avatar, Relics, Gnosis, Achievements) = ×{mult}',
  'prog.formula.follower.ritualActive': '• Rite_Faithful(N) = 1 + ({level}^1.5 × N) / 50 (current: ×{mult})',
  'prog.formula.follower.ritualZero': '• Rite_Faithful(N) = 1 (Rite at level 0)',
  'prog.formula.follower.synergyActive': '• Synergy_Gnosis(N) = {formula} (current: ×{mult})',
  'prog.formula.follower.synergyNone': '• Synergy_Gnosis(N) = 1 (no active synergy)',
  'prog.formula.follower.delta': 'ΔFaith/s = P(Faithful + {step}) − P(Faithful) = +{gain} Faith/s',
  'prog.formula.follower.bulkRule': 'C(n) = Σ[i=0…n−1] C(N + i) (n ≤ 10,000, C(n) ≤ Faith)',
  'prog.formula.follower.bulkUnit': 'Unit: C(N) = {single} Faith',
  'prog.formula.follower.bulkCurrent': 'Current (N = {n}, batch n = {max}): {total} Faith',
  'prog.formula.follower.singleRule': 'C(N) = {single} Faith',
  'prog.formula.follower.singleDiscount': ', disc. = ×{discount}',
  'prog.formula.follower.singleCurrent': 'Current (N = {n} Faithful, scale = {scale}{discountPart}): {cost} Faith',

  // --- Purchase Formulas: Gnosis Nodes ---
  'prog.formula.gnose.gn_init_faith':
    '• Faithful cost scaling: scale′ = scale − 0.01 (1.10 → 1.09)\n• Faithful-to-Faith synergy: M_synergy = 1 + {scale} × Faithful^0.5\n• Starting Faith after Ascension: Faith_initial = 1,000 Faith',
  'prog.formula.gnose.gn_memoria_selos':
    '• Preserves the Seal of Incarnation on ascension (Fervor_base = 1/s)\n• Unlocks bulk purchases: Convert, Perform Rite (≤ 100), and Restore Max',
  'prog.formula.gnose.gn_init_fervor':
    '• "Fervor Production" Rite: M_Fervor/s(L) = base^(L^0.6), base 2 → {base}\n• Rite cost per level: scale′ = scale − {step} (1.80 → 1.75 · +80% → +75%/level)\n• Example at level 50: ×1,405 → ×3,460 Fervor/s (plus more levels affordable with the same Fervor)',
  'prog.formula.gnose.gn_relic_gain':
    '• Direct Transmutation: M_Transmutation × {mult} (immediate effect)\n• "Fragment Gain" Rite (requires Phoenix): M_Rite(L) = base^(L^0.6), base 3 → {base}\n• Rite cost per level: scale′ = scale − {step} (5.00 → 4.90 · +400% → +390%/level)\n• Example at level 20: ×757 → ×2,306 Fragments per Transmutation (~33% less Fervor at level 20)',
  'prog.formula.gnose.gn_automation':
    '• Cycle (1s) Seals: breaks locked Seals in order when balance is sufficient (Gnosis opens at 1e15 Faith without spending balance)\n• Cycle (1s) Faithful: uses Convert Max with remaining Faith (Faith′ = Faith − Σ Cost(Faithful))',
  'prog.formula.gnose.gn_unlimited_relics':
    '• Cornucopia and Torch level cap: 20 → ∞\n• Cost after level {fixed}: base × ({growth})^max(0, level − {offset})',
  'prog.formula.gnose.gn_ritual_relic_automation':
    '• Cycle (1s) Rites: buys by highest relative gain / cost (1 level or panel max, up to 100)\n• Cycle (1s) Relics: prioritizes Phoenix and buys by highest return / cost (1 level or panel max)',
  'prog.formula.gnose.gn_followers_syn':
    '• Faithful-to-Faith synergy: M_synergy = 1 + Faithful^{exp} (replaces 1 + {earlyScale} × √Faithful)',
  'prog.formula.gnose.gn_bencao_eterna':
    '• Permanent Incarnation Blessing: M_Blessing = ×2 Faith/s (keeps 60s active)\n• Cycle (1s) Incarnation: automatically evolves to the next unlocked stage when Faith ≥ Cost (pays the cost)',
  'prog.formula.gnose.gn_keep_relics':
    "• Preserves 100% of all other Relics' levels after each Ascension\n• Cornucopia and Torch keep ⌊level × 0.50⌋ on each Ascension",
  'prog.formula.gnose.gn_eternal_memory':
    '• With Eternal Crypt: Cornucopia and Torch keep ⌊level × {retention}⌋ on each Ascension',
  'prog.formula.gnose.gn_followers_economy': '• Faithful unit cost: ×{factor}',
  'prog.formula.gnose.gn_followers_cubic': '• Faith per click and Faith/s synergy: M = {formula}, with N Faithful',
  'prog.formula.gnose.gn_gnose_mult': '• Gain on ascension: Gnosis = ⌊(Faith / 1e15)^{exp}⌋ for Faith ≥ 1e15',
  'prog.formula.gnose.gn_omniscience': '• Auto-Transmutation: ΔFragments/s = {fraction} × Transmutation(Faith), in addition to Draupnir',
  'prog.formula.gnose.gn_apotheosis': '• Unit cost of all Rites: ×{factor}',
  'prog.formula.gnose.gn_empyrean_fire': '• Fervor/s: ×(1 + {bonus} × (stage − 1))',
  'prog.formula.gnose.gn_perfect_opus': '• Ark: multiplies the Faith/s effect by {formula}',

  'prog.formula.gnoseNode.cost': 'C = {cost} Gnosis{owned}',
  'prog.formula.gnoseNode.ownedSuffix': ' (already assimilated)',
  'prog.formula.gnoseNode.bonusCurrent': 'Current bonus from Total Gnosis: ×{mult} (+{pct}%) to Faith per click, Faith/s, and Fervor/s',
  'prog.formula.gnoseNode.bonusFormula': 'M = {formula}; Total Gnosis earned: {total}',
  'prog.formula.gnoseNode.bonusNote': 'Spending Gnosis does not reduce this bonus.',

  // --- Purchase Formulas: Rites of Fervor ---
  'prog.formula.fervor.singleExpr': '⌊{base} × ({scale})^level⌋',
  'prog.formula.fervor.transition': 'Level {cur} → {next}: ×{curEff} → ×{nextEff}',
  'prog.formula.fervor.fu_prod': 'M_Fervor/s(L) = {base}^(L^0.6)\n{transition} Fervor/s',
  'prog.formula.fervor.fu_effect':
    'M_Fervor_effect(level) = (1.25)^(level^0.8)\nFaith Bonus = (2 × log10(peak_Fervor / 10 + 1) + 1) × M_Fervor_effect\n{transition}',
  'prog.formula.fervor.fu_click': 'M_Faith/click(level) = 1 + 4 × level^2.6\n{transition} Faith/click',
  'prog.formula.fervor.fu_followers':
    'M_Faith/s(level) = 1 + (level^1.5 × Faithful) / 50\nWith Faithful = {followers} · {transition} Faith/s',
  'prog.formula.fervor.fu_synergy':
    'M_Fervor/s(level) = 1 + (level^1.5 × log10(Faith + 1)) / 5\nWith Faith = {faith} · {transition} Fervor/s',
  'prog.formula.fervor.fu_relics':
    'M_Rite(L) = {base}^(L^0.6)\nFragments = ⌊log2(Faith + 1) × M_Rite(L){direct}⌋\n{transition} Fragments',
  'prog.formula.fervor.bulkRule': 'C(n) = Σ[i=0…n−1] C(level + i) (n ≤ 100)',
  'prog.formula.fervor.bulkUnit': 'Unit: C(level) = {single} Fervor',
  'prog.formula.fervor.bulkCurrent': 'Current (level = {level}, +n = {count}): {cost} Fervor',
  'prog.formula.fervor.singleRule': 'C(level) = {single} Fervor',
  'prog.formula.fervor.singleCurrent': 'Current (level = {level} → {next}, scale = {scale}): {cost} Fervor',

  // --- Purchase Formulas: Divine Relics ---
  'prog.formula.relic.eternalSingle': '{cost} × ({growth})^max(0, level − {offset})',
  'prog.formula.relic.cornucopia':
    'M_Faith/s(level) = 1 + 0.20 × level (+20% per level)\nLevel {cur}{nextPart}: ×{curMult}{nextMultPart} Faith/s',
  'prog.formula.relic.torch':
    'M_Fervor/s(level) = 1 + 0.20 × level (+20% per level)\nLevel {cur}{nextPart}: ×{curMult}{nextMultPart} Fervor/s',
  'prog.formula.relic.phoenix':
    'M_Fervor/s = ×1.5 (level 1)\nUnlocks the "Fragment Gain" Rite (Rite_Fragments = 1)',
  'prog.formula.relic.caduceus':
    'scale_Faithful(level) = max(1.05; 1.10 − 0.005 × level − Emanation_reduction)\nLevel {cur}{nextPart}: scale {curScale}{nextScalePart} (floor 1.05)',
  'prog.formula.relic.draupnir':
    'ΔFragments/s = 0.05 × Transmutation(Faith)\nCurrent: +{rate} Fragments/s (without spending Faith)',
  'prog.formula.relic.ark':
    'M_Faith/s(level) = (log10(peak_Fragments + 1) + 1)^(1.2 × level){opus}\nWith peak = {peak} · Level {cur}{nextPart}: ×{curMult}{nextMultPart} Faith/s',
  'prog.formula.relic.bulkRule': 'C(n) = Σ[i=0…n−1] C(level + i) (n ≤ {cap} − level)',
  'prog.formula.relic.bulkUnit': 'Unit: C(level) = {single} Fragments',
  'prog.formula.relic.maxed': 'Current (level {level} / {cap}): Max level reached',
  'prog.formula.relic.bulkCurrent': 'Current (level = {level}, +n = {count}): {cost} Fragments',
  'prog.formula.relic.singleRule': 'C(level) = {single} Fragments (level < {cap})',
  'prog.formula.relic.singleCurrent': 'Current (level {level} → {next} of {cap}): {cost} Fragments',

  // --- Purchase Formulas: Sacred Seals ---
  'prog.formula.seal.gnoseCost': 'C = 0 Faith (requires Faith ≥ 1e15; does not spend your Faith)',
  'prog.formula.seal.standardCost': 'C = {cost} {currency}',
  'prog.formula.seal.unlock_incarnation':
    'Fervor_base/s = 1 Fervor/s\nM_Fervor on Faith = (2 × log10(peak_Fervor / 10 + 1) + 1) × Rite_Effect\nM_Incarnation on Faithful = 1 + 1.5 × stage × log10(1 + peak_Fervor / 150)',
  'prog.formula.seal.unlock_fervor_upgrades':
    'Unlocks all 6 Rites of Fervor (Rites_Fervor = 1)\nCost per Rite: C(level) = ⌊base × scale^level⌋ Fervor',
  'prog.formula.seal.unlock_relics':
    'Fragments_Transmutation = ⌊log2(Faith + 1) × M_Transmutation⌋\nPassive Fragments/s = max(1, ⌊best_Transmutation / 10⌋)',
  'prog.formula.seal.unlock_gnose':
    'Gnosis on ascension = ⌊(Faith / 1e15)^{exp}⌋ (for Faith ≥ 1e15)\nM_Gnosis passive = {formula}',

  // --- Purchase Formulas: Incarnation, Transmutation, Ascension, Blessing ---
  'prog.formula.incarnation.cost': 'C(stage {stage} — {name}) = {cost} Faith',
  'prog.formula.incarnation.bonusFervor': 'M_Fervor/s: ×{cur} → ×{next}',
  'prog.formula.incarnation.bonusFormula': 'M_Faithful(stage) = 1 + log10(1 + peak_Fervor / 150) × 1.5 × stage',
  'prog.formula.incarnation.bonusPeak': 'With peak = {peak}: ×{cur} → ×{next} Faith/s',

  'prog.formula.transmute.cost': 'Consumes 100% of current Faith ({faith} Faith) · manual cooldown: 3s',
  'prog.formula.transmute.formula': 'Fragments = ⌊log2(Faith + 1) × M_Transmutation⌋',
  'prog.formula.transmute.current': 'With Faith = {faith} and M_Transmutation = ×{mult}: +{gain} Fragments',
  'prog.formula.transmute.passive': 'Passive base: max(1, ⌊best_Transmutation / 10⌋) = +{passive} Fragments/s',

  'prog.formula.ascension.costMain': 'Resets the earthly cycle (requires Faith ≥ 1e15; current: {faith} Faith)',
  'prog.formula.ascension.costNext': 'Next Gnosis (+{next}): requires {faith} Faith',
  'prog.formula.ascension.gain': 'Gnosis = ⌊(Faith / 1e15)^{exp}⌋ = +{gain} Gnosis',
  'prog.formula.ascension.passive': 'M_Gnosis passive = {formula}',
  'prog.formula.ascension.preview': 'On Ascension: ×{cur} → ×{next} to Faith and Fervor',

  'prog.formula.blessing.costEternal': 'Perpetual Vigil active: duration maintained at {max}s without clicking',
  'prog.formula.blessing.costManual': 'Click the Altar: +{perPress}s per click (stacks up to {max}s)',
  'prog.formula.blessing.bonus': 'M_Blessing = ×2 Faith/s while the timer is active ({current}s / {max}s)',
} as const satisfies Record<keyof typeof ptBrProgression, string>;
