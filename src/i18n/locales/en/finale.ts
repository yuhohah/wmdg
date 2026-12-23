import type { ptBrFinale } from '../pt-BR/finale.js';

export const enFinale = {
  // Demiurge Invasion & Encounter
  'finale.demiurge.target.faith': 'Faith',
  'finale.demiurge.target.faithful': 'Faithful',
  'finale.demiurge.target.fervor': 'Fervor',
  'finale.demiurge.target.fragments': 'Fragments',
  'finale.demiurge.target.gnosis': 'Gnosis',

  'finale.demiurge.actor.aria': 'Challenge The Demiurge',
  'finale.demiurge.actor.title': 'Click or tap to challenge The Demiurge',
  'finale.demiurge.actor.prompt': '⚔ Challenge',
  'finale.demiurge.challenge.confront': 'Confront The Demiurge',
  'finale.demiurge.challenge.fight': '⚔ Confront The Demiurge',
  'finale.demiurge.challenge.rematch': 'Challenge The Demiurge Anew',

  'finale.demiurge.announce.title': 'The Demiurge Has Appeared',
  'finale.demiurge.announce.body':
    'The Demiurge has manifested and must be vanquished! He will devour Faith, Faithful, Fervor, Fragments, and at last the Chamber of Gnosis. Should he complete the 4-second drain of Gnosis (even if your available balance already stands at 0), the cult is extinguished and all is lost. Click or tap him to issue the challenge: he will forsake the resources, descend to The Sphere, and the Faithful shall form the procession for battle. Each resource and its rate per second are drained within 4 seconds; preceding empty resources are bypassed. The encounter pauses while you are away from the game.',
  'finale.demiurge.announce.confirm': 'Confront The Demiurge',

  'finale.demiurge.status.curseTag': ' · Curse {stacks}/5',
  'finale.demiurge.status.walkingTitle': 'Demiurge · Crawling toward {target}{curse}',
  'finale.demiurge.status.walkingSub': 'Click The Demiurge to intercept him and begin the duel',
  'finale.demiurge.status.walkingSubCursed':
    'Click The Demiurge to begin the duel (a missed parry shatters The Sphere — or cleanse against Primordial Chaos)',
  'finale.demiurge.status.erasingGnosisTitle': 'Demiurge · Extinguishing Gnosis ({sec}){curse}',
  'finale.demiurge.status.drainingGnosisTitle':
    'Demiurge · Draining {target} ({pct}% · {sec}){curse}',
  'finale.demiurge.status.drainingTitle': 'Demiurge · Draining {target} ({pct}%){curse}',
  'finale.demiurge.status.drainingGnosisEmptySub':
    'FINAL PERIL: Gnosis exhausted — {sec} until the cult is extinguished! Strike him now!',
  'finale.demiurge.status.drainingGnosisSub':
    'FINAL PERIL: {sec} until Gnosis is depleted and the cult is extinguished! Strike him now!',
  'finale.demiurge.status.drainingSub':
    'Click The Demiurge to halt him and draw him to The Sphere',
  'finale.demiurge.status.drainingSubCursed':
    'Click The Demiurge to halt him (a missed parry shatters The Sphere — or cleanse in Gnosis)',
  'finale.demiurge.status.approachingTitle': 'The Demiurge forsakes the resources…',
  'finale.demiurge.status.approachingSub':
    'He coils downward toward the Altar to assail the Divine Sphere!',
  'finale.demiurge.status.assaultTitle': 'The Demiurge strikes at The Sphere!',
  'finale.demiurge.status.assaultSub':
    'The Incarnation summons the Faithful to form the sacred ring…',
  'finale.demiurge.status.dyingTitle': 'The Demiurge Has Been Subjugated!',
  'finale.demiurge.status.dyingSub':
    'The shadow of the false creator dissolves before the light of The Sphere…',

  'finale.demiurge.loss.title': 'The Demiurge Devoured Gnosis',
  'finale.demiurge.loss.body': 'The cult has fallen. Its final spark has faded into silence.',
  'finale.demiurge.loss.exportBtn': 'Export Progress',
  'finale.demiurge.loss.restartBtn': 'Restart the Cult',
  'finale.demiurge.loss.exportGenerateError':
    'Could not generate the progress key. Please try again.',
  'finale.demiurge.loss.exportSuccessBtn': 'Progress Exported',
  'finale.demiurge.loss.exportSuccessFeedback':
    'Backup key copied to clipboard and downloaded as {filename}.',
  'finale.demiurge.loss.exportDownloadOnlyBtn': 'Backup Downloaded',
  'finale.demiurge.loss.exportDownloadOnlyFeedback':
    'File {filename} downloaded (automatic clipboard copy was blocked by the browser).',
  'finale.demiurge.loss.exportCopyOnlyBtn': 'Key Copied',
  'finale.demiurge.loss.exportCopyOnlyFeedback':
    'Backup key copied to clipboard. Paste it in Import Progress to restore.',
  'finale.demiurge.loss.exportFailFeedback':
    'Could not copy or download progress automatically. Please try again.',

  // Ending Ritual Canvas
  'finale.ritual.demiurge': '✧ The Demiurge ✧',
  'finale.ritual.solarAvatar': '☉ Solar Avatar',
  'finale.ritual.guardian.anubis': 'Anubis',
  'finale.ritual.guardian.hades': 'Hades',
  'finale.ritual.guardian.odin': 'Odin',
  'finale.ritual.guardian.chaos': 'Primordial Chaos',

  // Campaign Ending & Leaderboard
  'finale.ending.launcher': '✧ Conclusion / Leaderboard',
  'finale.ending.canvasAria':
    'Conclusion ritual: the four Guardians and The Demiurge converge upon the Hermetic sanctuary around The Sphere, the Faithful kneel in prayer, and the Solar Avatar leads the final apotheosis. At the end, all dissolve into the light of The Sphere.',
  'finale.ending.credits.eyebrow': '✧ DEVELOPMENT TEAM ✧',
  'finale.ending.credits.thanks': 'Thank you for bringing this cosmos to life.',
  'finale.ending.skip': 'Skip Ritual',

  'finale.ending.phase.gathering.eyebrow': 'OPUS CONSUMMATUM · THE FINAL PROCESSION',
  'finale.ending.phase.gathering.title': 'All paths return to The Sphere.',
  'finale.ending.phase.gathering.body':
    'The four Guardians and The Demiurge himself converge upon the sanctuary. The cult gathers one final time.',

  'finale.ending.phase.invocation.eyebrow': 'THE SEAL OF THE PLEROMA',
  'finale.ending.phase.invocation.title': 'Even the false creator bows his scepter.',
  'finale.ending.phase.invocation.body':
    'Sun, Moon, and the ancient dominions surrender their seals to The Sphere as the Faithful raise their final prayer.',

  'finale.ending.phase.gratitude.eyebrow': 'APOTHEOSIS · YOU HAVE COMPLETED THE OPUS MAGNUM',
  'finale.ending.phase.gratitude.title': 'Thank you for walking this path to the end.',
  'finale.ending.phase.gratitude.body1':
    'From the first spark to triumph over The Demiurge, your devotion guided The Sphere into fullness.',
  'finale.ending.phase.gratitude.body2': 'This tribute is yours.',

  'finale.ending.phase.fallbackTitle': 'The ritual draws to a close',

  'finale.ending.choice.eyebrow': 'ETERNITY IS YOURS',
  'finale.ending.choice.title': 'FREEPLAY? (LEADERBOARD)',
  'finale.ending.choice.desc1': 'The journey is complete. Your cult may endure.',
  'finale.ending.choice.desc2':
    'Expand your creation and confront the Guardians anew to surpass your records.',

  'finale.ending.records.summary': 'Local Leaderboard · Your Best Times',
  'finale.ending.records.note': 'Records from this save. Online rankings are not yet available.',
  'finale.ending.records.noRecord': 'No record',
  'finale.ending.records.timeSec': '{sec} s',
  'finale.ending.records.stats': 'Accumulated Faith: {faith} · Ascensions: {ascensions}',
  'finale.ending.records.rushHeader': 'Trial of the Pleroma (5-Boss Rush)',
  'finale.ending.records.rushBestTime': 'Best time (5 bosses)',
  'finale.ending.records.rushBestParries': 'Best parries',
  'finale.ending.records.enthronedHerald': 'Enthroned Herald',
  'finale.ending.records.emptyThrone': 'Empty Throne',

  'finale.ending.choice.freeplay': 'Yes, Continue in Freeplay',
  'finale.ending.choice.replay': 'Replay Ritual',
  'finale.ending.choice.later': 'Not Now',
} as const satisfies Record<keyof typeof ptBrFinale, string>;
