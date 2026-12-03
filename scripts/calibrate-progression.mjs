// node scripts/calibrate-progression.mjs [output] [seeds=3] [suite=explore|final] [hours=20]
import { createServer } from 'vite';
import { writeFileSync, readFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
const output = process.argv[2] ?? 'reports/progression-candidates.json';
mkdirSync(dirname(output), { recursive: true });
const count = Number(process.argv[3] ?? 3);
const suite = process.argv[4] ?? 'explore';
const hours = Number(process.argv[5] ?? 20);
const server = await createServer({ server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom' });
try {
  const { PROGRESSION_BALANCE } = await server.ssrLoadModule('/src/config/gnose.ts');
  if (process.env.PROGRESSION_BALANCE) Object.assign(PROGRESSION_BALANCE, JSON.parse(process.env.PROGRESSION_BALANCE));
  const { ProgressionSimulator } = await server.ssrLoadModule('/src/benchmark/ProgressionSimulator.ts');
  const { ACTIVE_BEHAVIOR } = await server.ssrLoadModule('/src/benchmark/behavior.ts');
  const scenarios = [
    { id: 'active', profile: 'active' },
    { id: 'no-miracles', profile: 'active', behavior: { ...ACTIVE_BEHAVIOR, miracleCatchChance: 0 } },
    ...(suite === 'final' ? [
      { id: 'jogador-normal', profile: 'active', behavior: { parryAccuracy: 0.95 }, purchasePriority: 'comfort', relicPurchasePriority: 'phoenix' },
      { id: 'comfort', profile: 'active', purchasePriority: 'comfort' },
      { id: 'cost', profile: 'active', purchasePriority: 'cost' },
      { id: 'immediate', profile: 'active', resetPolicy: 'immediate' },
      { id: 'short', profile: 'active', resetPolicy: 'short' },
      { id: 'long', profile: 'active', resetPolicy: 'long' },
      { id: 'casual', profile: 'casual' },
      { id: 'casual-hidden', profile: 'casual', absenceMode: 'hidden' },
      { id: 'casual-save', profile: 'casual', absenceMode: 'save' },
      { id: 'afk', profile: 'afk' },
      { id: 'absence', profile: 'active', absenceMode: 'save', behavior: { ...ACTIVE_BEHAVIOR, initialVisitDurationSec: 600, visitDurationSec: 0, absenceMinSec: Infinity, absenceMaxSec: Infinity } },
    ] : []),
  ];
  const { GNOSE_UPGRADES, GNOSE_PACING } = await server.ssrLoadModule('/src/config/gnose.ts');
  const metadata = { balance: PROGRESSION_BALANCE, pacing: GNOSE_PACING, prerequisites: Object.fromEntries(GNOSE_UPGRADES.map(u => [u.id, u.prerequisites])), costs: Object.fromEntries(GNOSE_UPGRADES.map(u => [u.id, u.cost])),
    sources: Object.fromEntries(['src/core/GameState.ts','src/systems/bossCombat.ts','src/config/gnose.ts','src/config/bosses.ts','src/benchmark/ProgressionSimulator.ts','src/benchmark/behavior.ts','src/benchmark/CampaignMetrics.ts','src/systems/calculations.ts'].map(file => [file, createHash('sha256').update(readFileSync(file)).digest('hex')])) };
  const results = [];
  for (const scenario of scenarios.filter(s => !process.env.SCENARIOS || process.env.SCENARIOS.split(',').includes(s.id))) for (let i = 0; i < count; i++) {
    const result = ProgressionSimulator.runArchetype(scenario.profile, { ...scenario, seed: 0xc0172 + i + Number(process.env.SEED_OFFSET ?? 0), maxDurationSec: hours * 3600 });
    results.push({ scenario: scenario.id, result });
    const json = JSON.stringify({ suite, hours, metadata, results });
    writeFileSync(output, output.endsWith('.gz') ? gzipSync(json) : json);
    console.log(JSON.stringify({ scenario: scenario.id, seed: result.seed, completed: result.completed, hours: result.totalSimulatedTimeSec / 3600,
      nodes: result.gnoseUpgradesBought, resets: result.gnoseResets, permanentGapMin: result.progression.maxPermanentGapSec / 60,
      tiers: result.progression.gnoseTiers.map(t => ({ tier: t.tier, minutes: t.durationSec === null ? null : t.durationSec / 60, ascensions: t.ascensions, timeInTarget: t.timeInTarget, ascensionsInTarget: t.ascensionsInTarget })) }));
  }
} finally { await server.close(); }
