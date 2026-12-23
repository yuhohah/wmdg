# Changelog

What's new in *Cult of the Sphere*, from newest to oldest.

## 0.16.0 — 2026-11-26

### Gnosis & Progression

- Rebalanced the ten Tier III and IV nodes. Harmonic Choir, Hermetic Fire, and Hermetic Alchemy now have gains that approach a cap as the cult grows.
- Convergence of the Faithful grants a 60% discount on each Devotee. Eye of Trismegistus raises the Ascension exponent to 0.26. With Eternal Crypt, Memory of the Opus retains 65% of Cornucopia and Torch levels.
- Supreme Gnosis grants a 20% discount on Rites and reduces the Eclipse price to 10^24 Faith. Empyrean Fire strengthens Fervor based on the Avatar stage, and Perfect Opus strengthens the Ark based on its level.
- Eye of Infinity adds 10% of Transmutation per second, in addition to Draupnir's 5%. Automatic purchases of Faithful and Rites now consume resources.
- Revision 10 refunds the price difference of already-purchased nodes once. Panels and the Nerds option display the effects and costs of the new revision.

## 0.15.0 — 2026-11-26

### Gnosis Tree & Progression

- Autonomous Cult and Auto-Unseal were merged into Autonomous Cult & Auto-Unseal in Tier I (cost: 6 Gnosis).
- Autonomous Liturgy and Autonomous Workshop were merged into Autonomous Liturgy & Workshop in Tier II (cost: 30 Gnosis).
- Unlimited Relics was split into Tier I (cost: 10 Gnosis), removing the level cap on Cornucopia and Torch with +15% cost scaling after level 20; Eternal Crypt (Tier II, cost: 25 Gnosis) now focuses on preserving 100% of capped relics and 50% of Cornucopia and Torch upon Ascension.
- Astral Flame (cost: 4) and Astral Alchemy (cost: 8) were moved to Tier I and rebalanced with clearer descriptions of their effects on Fervor, Transmutation, and the Incarnation Rite, with an automatic Gnosis difference refund for older saves.
- Faithful synergy scaling rebalanced across tiers: Primordial Emanation (1 + 0.025 × √Faithful), Spherical Congregation (1 + √Faithful), and Harmonic Choir (1 + Faithful).
- Perpetual Vigil now keeps the Blessing permanent and also evolves Incarnation automatically every second, with an option to pause Auto-Evolve in the Incarnation panel.

### Combat, Animations & Ending Ceremony

- Added full sprite animations for the Faithful (idle, front/back walk, stand up, and looping prayer), Incarnation (idle, channeling, and directional walk), and Bosses (animated idle, hit reaction, and bow).
- Ending ceremony updated with directional Faithful movement, Solar Incarnation animations, and bowing Guardians and Demiurge.
- Added a Spacebar shortcut to attack the boss during battles, as well as Skip Procession and Auto-Skip buttons for duel entrances and returns.
- Rebalanced the damage dealt to The Sphere when missing special boss mechanics.
- Fixed the Odin's Raven special mechanic: the parry button now stays properly positioned on the card, and the end of the green window no longer flashes red or falsely registers an early click.

### Achievements & Saving

- Achievement click gains were redistributed across milestones, adding base bonuses and Faith/s percentage synergy per click.
- Miracle rewards now scale progressively with Faithful achievements (from 10s up to 40s of Faith/s).
- Added an integrity signature check to the save system.

### Interface, Board & Mobile

- Divine Relics now automatically collapses capped relics into an expandable section as soon as Unlimited Relics is purchased, keeping Cornucopia and Torch always visible.
- Fixed layout jitter in the Divine Relics card (with shortcut display enabled) and the Gnosis card (when the Ascension gain changes from 9 to 10 or enters scientific notation).
- Fixed mobile UI overlaps across cards, HUD, Gnosis tree, modals, and boss battles, while also keeping the title screen, camera focus, and tutorial bubbles below the top counters.
- Draggable headers now display a visual drag handle, the Build Your Board tutorial teaches how to organize cards directly on the board, and the shortcuts help gained a Board group.
- The camera returns to the player's previous position when finishing tutorial sequences, and skipping The Sphere intro advances to converting the first Devotee while showing how much Faith is still needed.

## 0.14.0 — 2026-11-18

### Guardians' Curse

- Losing to a boss from Hades onward (Hades, Odin, Primordial Chaos, and The Demiurge) applies 1 stack of Guardians' Curse, up to a maximum of 5 stacks.
- Each stack reduces damage dealt to bosses by 10% (up to −50%) and increases damage taken when missing a parry by 60% (up to +300%, instantly destroying The Sphere if you miss a parry at maximum stacks).
- Cursed battles gain their own rules: bosses attack up to 25% faster, automatic Miracle collection is suspended during the duel, and each completed parry triggers a Gnostic Riposte that deals direct damage to the boss's health based on your combo.
- To remove the curse, defeat the immediately preceding boss via the purification button in the Gnosis tab (or defeat the cursed boss itself).
- Parrying attacks no longer heals The Sphere's integrity.

### Boss Parry Mechanics

- Improved the visibility of unique parry mechanics with in-world guide lines, sequence indicators, and clearer visual cues.
- Scales of Anubis adjusted with close two-digit weights and unpredictable positions, highlighting the remaining pan as a trap after choosing the heavier weight.
- Shackles of Hades gain numbered links with padlocks on locked links, a trail indicating the correct order (2 links in Phases I–II and 3 links in Phase III), and knockback when clicking out of sequence.
- Odin's Raven receives an amber warning before the green zone and a rebalanced reaction window.
- Primordial Chaos's Collapse highlights the orbital ring between the 3 seals and displays how many seals remain.
- The Demiurge's Sun and Moon Ritual gains an enlarged dial with a pointer trail, highlighting when crossing the green center and a healing light beam animation whenever a click lands on the Moon side.

### The Demiurge, The Sphere & Campaign Finale

- Reworked The Demiurge's animation with smoother, more natural slithering between the top resources.
- New drain visualization with a siphon beam and particles flowing from the resource into The Demiurge's orb.
- Smooth exit when challenged: The Demiurge breaks off the drain and glides in a curve to the arena while the camera follows his arrival at The Sphere.
- Reworked the game's ending ceremony with a Hermetic aesthetic, rotating armillary rings around The Sphere, tribute beams, and The Demiurge bowing his scepter alongside the four Guardians, the Solar Avatar, and the Faithful.
- Reworked the Gnosis Satellite (Autoclicker) animation with a continuous Keplerian orbit, spinning armillary rings, luminous trail, shock arc, and sparks at the impact point on The Sphere, plus a second antipodal satellite alternating strikes upon reaching 2 clicks/s.

### Achievements & Shortcuts

- Added the `.` key as a shortcut to directly buy the current mechanic unlock.
- New Cursed Trial achievements for subjugating Hades, Odin, Primordial Chaos, and The Demiurge under maximum Curse (5/5 stacks).
- New Hermetic engraving-style icons for all achievement families, including portrait medallions and five-thorn seals for Cursed Trials.
- All 40 achievements now grant permanent bonuses harmonized by family: Faith per click on accumulated Faith, Faithful Faith split between Congregation and Production, Autoclicker acceleration in Gnosis Tiers II and III, global Faith on Guardians and Gnosis Tier IV, and critical bonus, Faithful discount, and global Faith on Cursed Trials.

### Settings & Performance

- Added a frame rate selector in Settings (30 FPS by default or 60 FPS), applied in real time to all game animations without altering progression speed.
- Settings menu reorganized into 5 visual sections: Audio & Haptics, Performance & Video, Interface & Guidance, Progress & Saving, and System & History.
- Optimized UI updates in the Fervor and Relics panels, max-buy calculations, formula tooltips, resource bar, initial guide, and board camera movement.

## 0.13.0 — 2026-11-14

### The Demiurge

- New final boss: The Demiurge appears after defeating Primordial Chaos and buying all Gnosis upgrades, accompanied by a warning to the player.
- The Demiurge moves across the top resources, from Faith to Gnosis. Stopping beside each resource, he drains the balance and reduces its per-second generation to zero within up to 4 seconds. If Gnosis reaches zero, the run ends in defeat.
- Clicking The Demiurge interrupts his walk across the resources and brings him to The Sphere, starting the Faithful procession and a battle under the same rules as the other bosses. Victory restores production and is now required to complete the campaign.
- Added the Rechallenge the Demiurge button after his appearance, also available for rematches after victory.
- New animations for walking, sphere throwing, ritual with raised staff with and without mystical light, and defeat.

### Combat

- The Demiurge's Sun and Moon Ritual gains an arc with a pointer that sweeps back and forth twice at an irregular pace. Hit the small green center strip to parry.
- Missing toward the Moon side heals The Demiurge and shows the ritual with light; missing toward the Sun side damages The Sphere and shows the ritual without light. The farther from the center, the higher the percentage, up to 40%. Letting the timer expire applies maximum healing to the boss.
- Odin's second attack uses a red-outlined circle that shrinks until it turns green. Tapping early or letting time run out counts as a miss; hitting on green parries the raven and delays the next attack.
- Odin's circle sits inside a card with instructions and the Wait and Parry now prompts. The card appears above The Sphere, or beside it on shorter landscape screens, with a larger green target for easier mobile tapping.

### Developer Menu

- Added an Open dev menu button in Settings and improved the position and labeling of the DEV button on mobile.
- Fixed dev mode detection when accessing the game over a local network or Tailscale addresses.

## 0.12.2 — 2026-11-13

### Progression & Gnosis

- Primordial Emanation moved to Tier II and Convergence of the Faithful to Tier III.
- Gnosis tree costs adjusted for the new tier order, grouping upgrades into close price brackets to enable meaningful choices at each stage.
- Eternal Crypt preserves capped Relics, makes Cornucopia and Torch uncapped, and keeps 50% of them on each Ascension.
- New Tier III upgrade Memory of the Opus: preserves an additional 30% of uncapped Relics, keeping 80% of Cornucopia and Torch levels on Ascension.

### Automations

- Autonomous Cult now automatically purchases Faithful using Convert Max.
- Autonomous Liturgy and Autonomous Workshop respect each panel's Buy Max option, buying 1 level when disabled or the maximum available when enabled.

## 0.12.1 — 2026-11-12

### Progression

- Gnosis costs and bonuses adjusted for more balanced progression with fewer dependencies between upgrades.
- Each Gnosis stage was tuned for roughly 20–40 minutes of active play and 4–12 Ascensions. The next Guardian requires completing the previous stage.
- Removed the general 4× bonus per Gnosis upgrade. Individual upgrade effects and the bonus from total Gnosis earned remain in effect.
- Eye of Infinity becomes the final reward in the tree.
- Older saves keep their upgrades and receive a one-time refund of the price reduction difference.

### Combat

- Removed Divine Radiance. Parrying continues to block hits, and Miracles restore The Sphere's protection.

### Interface & Shortcuts

- Keys 1 through 6 jump to the game's panels.
- Buttons display their shortcut keys. They can be hidden in Settings.
- The Faithful panel glows while a Miracle is available.

## 0.12.0 — 2026-11-12

### Performance

- The Sphere, battles, and Faithful use less memory and CPU.
- Off-screen animations and effects perform less work.
- Reduced blur effects and downloaded image sizes.

### Bug Fixes

- The Sphere rotates properly again during combat.
- Restored Guardian portraits in achievements.
- Improved updates for achievements and Nerds Mode formulas.

## 0.11.0 — 2026-11-12

### Achievements

- All 36 achievements now appear in a grid organized by category, with icons and details upon selection.

### Nerds Mode

- More readable formulas, showing current values and comparison with the next upgrade.
- Added formulas for Transmutation, Ascension, Blessing, and top resources.

## 0.10.1 — 2026-11-12

### Purchases & Progression

- Hermetic Memory unlocks the option to buy max Rites and Relics. The choice is saved per panel.
- Perpetual Vigil keeps the Blessing bar full.
- New runs start with 0 Faith.
- Relics return to price order. With Eternal Crypt, capped relics are placed in a collapsible section.

### Interface

- Improved text, fonts, and alignment of the Faithful, Incarnation, and Fervor panels.
- Faithful and Incarnation stay permanently expanded. Only Relics collapses once all upgrades are completed and reopens after Ascension.
- The offline gains summary is easier to read.
- The title screen shows The Sphere's current form and explains how to move panels.
- Scrollbars styled to match the game's visuals.

### Tutorials

- Settings allow hiding or replaying tutorials without losing progress.
- Shorter intro texts and fixed the first tip, which sometimes failed to appear.
- The Guardians tutorial appears when Anubis can be challenged.

## 0.10.0 — 2026-11-11

### Campaign Finale

- New ending ritual featuring The Sphere, Solar Avatar, Faithful, and Guardians.
- After completing the game, you can continue in free play, check local records, or rewatch the ritual.
- Completion requires the Solar Avatar and victory over Primordial Chaos. The ritual can be skipped with the button or Esc.
- Cult Status now displays total run time, including offline time and Ascensions.

### Progression & Purchases

- Solar Avatar no longer requires Supreme Gnosis: having the Eclipse Avatar and 1e30 Faith is enough.
- Eternal Crypt preserves all Relics and unlocks unlimited levels for Cornucopia and Torch. After level 20, each level costs 15% more.
- Gnosis upgrades reorganized with lower prices and a price-difference refund for compatible saves.
- The first challenge against Anubis now requires three Gnosis upgrades.
- Max purchases display the available quantity. Rites also show the effect of the next level.
- Sphere criticals unlock at 250 clicks with a 5% chance, reaching 10% at 1,000 clicks.

### Interface & Shortcuts

- Numbers follow the Brazilian formatting standard, using K, M, B, and T; scientific notation starts at 1e15.
- Space clicks The Sphere; Caps Lock performs Transmutation; Z/X buy Faithful; M collects Miracles; I/U control Blessing and evolution.
- Rites use QWERTY and Relics use ASDFGH. Shortcut help is in the bottom-left corner; the dev menu uses F2.
- Revised texts, tutorials, and resource explanations. Fervor appears at the top once Incarnation is unlocked.

### Performance & Save Safety

- Less stuttering when returning from being offline and lower memory usage in battles.
- Imports are verified before replacing the save. A valid backup can recover a corrupted save.
- Esc closes open confirmation dialogs without abandoning combat.

## 0.9.1 — 2026-11-06

### Progression

- Gnosis prices reduced, especially for the most expensive upgrades. Automations become accessible sooner.
- Each click on Incarnation adds 3 seconds of Blessing, up to a 60-second cap.

### Visuals & Audio

- Guardians gain defeat animations, and the Faithful return to the court after victory.
- Sphere shapes and rotations revised with smoother transitions.
- Audio split into master, music, and effects volumes, with mute options for each. Sound effects are clearer and more audible.
- Resources and costs now use scientific notation.

### Performance

- Faster loading and smoother battles, especially on mobile.

## 0.9.0 — 2026-11-06

### Combat

- Menus are hidden during fights and return afterward.
- Parry buttons are placed around The Sphere without covering the Guardian or health bars.
- Scales of Anubis gains the WEIGH button: choose the heavier weight.
- Health bars show recent damage; damage numbers and text are easier to read.

### Interface & Guidance

- Gnosis shows how much is needed for the next gain and explains each upgrade more clearly.
- Ascension asks for confirmation only the first time, with an option to re-enable it.
- Clearer tutorials and notifications with fewer repeated prompts.
- Expanded board to fit taller panels and new audio controls.

### Bug Fixes

- Unlocks reappears immediately after Ascension.
- Removed the blue highlight when tapping buttons and The Sphere on mobile.

## 0.8.1 — 2026-11-04

### Visuals

- The Sphere gains five animated forms that follow Incarnation and saved progress.
- Reduced-motion preference uses static images.
- After victory, the Guardian disappears and Incarnation leads the Faithful back to the court.

### Combat

- Parrying blocks the blow without harming either combatant and preserves The Sphere's 25% charge.
- On the Scales of Anubis, pick only the largest number. Wrong choices increase damage taken.

### Interface

- Relics, Incarnation, and Gnosis collapse once all upgrades are finished and can be reopened.

## 0.8.0 — 2026-11-04

### Combat

- Readiness factors in Faith, Faithful, Fervor, Relics, Incarnation, and Gnosis. The interface indicates what to strengthen.
- Below 60% readiness, the cult deals no damage. Below 80%, an unparried blow destroys The Sphere's protection.
- Each Guardian gains special attacks, and phase transitions become more dangerous.
- Relive Duel lets you aim for a faster time without repeating rewards or suffering a curse on defeat.

### Interface & Progression

- What's new appears after updating the game and can be reviewed in Settings.
- Top resources gain tooltips; tutorials better explain Blessing, Miracles, Transmutation, and Guardians.
- High Gnosis prices are easier to read.
- Transmutation now happens without an extra confirmation prompt.

### Audio & Visuals

- New ambient music and a dedicated battle track.
- Divine Relics receives its current name, and The Sphere becomes the browser tab icon.

## 0.7.8 — 2026-11-03

### Combat

- Guardians attack faster, give less time to parry, and punish mistakes more heavily.
- Damage adjusted to extend encounters.
- Fixed animation interruption when parrying a hit.

### Visuals

- Camera follows preparation, combat, and the return to the board more smoothly.
- Primordial Chaos gains new levitation animations and ranged attacks.

## 0.7.7 — 2026-11-03

### Combat

- Battles now take place directly on the board.
- Incarnation and the Faithful form a circle before the Guardian arrives, even if altars are placed in different positions.
- The click hitbox follows the Guardian's movement.

### Visuals & Characters

- New layered Sphere art.
- Hades replaces Chronos as the second Guardian.

## 0.7.6 — 2026-11-02

### Visuals

- The Sphere, Faithful, and Incarnation receive new pixel art and animations.
- Character appearances evolve alongside their progression.

## 0.7.5 — 2026-10-30

### General Update

- Consolidated visual improvements for the sanctuary, progression, tutorials, and Cult Status.
- This version bundles the previous changes with no additional features.

## 0.7.4 — 2026-10-30

### Interface

- Clicking the game's title opens Cult Status with updated statistics.
- The panel also works on mobile and can be closed with Esc or by clicking outside.

## 0.7.3 — 2026-10-30

### Interface & Tutorials

- Larger board, compact panels, and revised texts. Panels can be moved and collapsed.
- Tutorials appear as systems are unlocked, without repeating previously seen Transmutation prompts.
- Nerds Mode lets you inspect formulas through the interface.

### Automations & Performance

- Automations no longer reserve resources for future purchases.
- Animations and effects are capped at 30 frames per second to keep the game lightweight.

## 0.7.2 — 2026-10-29

### Progression

- Revised Gnosis costs, Ascension gains, and Avatar evolution. Each Gnosis upgrade now multiplies production by 4.
- Spending Fervor or Fragments no longer reduces the production strength reached during the cycle. This bonus resets on Ascension.
- Blessing accumulates 10 seconds per use, up to one minute. Solar Avatar now requires Supreme Gnosis.
- Miracles now reward production and click power instead of stored Faith.
- Seal of Gnosis no longer consumes Faith when opened.

### Automations & Saved Progress

- Automations for Faithful, Rites, and Relics receive separate controls and now reserve resources for future goals.
- Offline gains are capped at 24 hours.
- Older saves keep their purchases and receive price refunds where applicable.

## 0.7.1 — 2026-10-28

### Interface

- Removed duplicate titles from panels, Incarnation, and Gnosis upgrades.

## 0.7.0 — 2026-10-28

### Combat

- Readiness for each Guardian now accounts for the entire cult, with continuous pressure on the altar and bonuses for consecutive parries.
- Tier III and IV Guardians require two upgrades from the previous tier. The interface displays requirements and estimated fight duration.
- Primordial Chaos replaces Tiamat, preserving previous victories and rewards.

### Visuals

- New backgrounds for the Court of the Faithful and the Incarnation altar.
