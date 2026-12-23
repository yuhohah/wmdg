import type { GameStateManager } from '../core/GameState.js';
import { t } from '../i18n/index.js';
import { formatNumber } from './calculations.js';
import { formatFixed } from './numberFormat.js';

const MIN_OFFLINE_NOTICE_SEC = 60;

export function buildOfflineNotice(
  elapsedSec: number,
  { faithGained, fervorGained, relicGained }: { faithGained: number; fervorGained: number; relicGained: number }
): { title: string; desc: string } | undefined {
  if (elapsedSec < MIN_OFFLINE_NOTICE_SEC) return undefined;
  const parts: string[] = [];
  if (faithGained > 0) parts.push(t('offline.gain.faith', { amount: formatNumber(faithGained) }));
  if (fervorGained > 0) parts.push(t('offline.gain.fervor', { amount: formatNumber(fervorGained) }));
  if (relicGained > 0) parts.push(t('offline.gain.fragments', { amount: formatNumber(relicGained) }));
  if (parts.length === 0) return undefined;
  const timeStr = elapsedSec >= 3600 ? `${formatFixed(elapsedSec / 3600, 1)}h` : `${Math.floor(elapsedSec / 60)}m`;
  return {
    title: t('offline.vigil.title', { time: timeStr }),
    desc: t('offline.vigil.desc', { gains: parts.join('\n') })
  };
}

export function buildDemiurgePausedNotice(elapsedSec: number): { title: string; desc: string } | undefined {
  if (!Number.isFinite(elapsedSec) || elapsedSec < MIN_OFFLINE_NOTICE_SEC) return undefined;
  const timeStr = elapsedSec >= 3600 ? `${formatFixed(elapsedSec / 3600, 1)}h` : `${Math.floor(elapsedSec / 60)}m`;
  return {
    title: t('offline.paused.title', { time: timeStr }),
    desc: t('offline.paused.desc')
  };
}

/** One owner advances a wall-clock cursor. Saving the resulting state persists the credit. */
export class ElapsedTimeCredit {
  constructor(private creditedThroughMs: number) {}

  public consume(
    game: GameStateManager,
    nowMs: number,
    random: () => number = Math.random
  ): { seconds: number; faithGained: number; fervorGained: number; relicGained: number; autoClickFaithGained: number } {
    if (!Number.isFinite(nowMs) || nowMs <= this.creditedThroughMs) {
      return { seconds: 0, faithGained: 0, fervorGained: 0, relicGained: 0, autoClickFaithGained: 0 };
    }
    const seconds = Math.min(86400, Math.max(0, (nowMs - this.creditedThroughMs) / 1000));
    this.creditedThroughMs = nowMs;
    // Combat requires presence; no clicks, miracles, ascensions or Avatar purchases offline.
    game.retreatBossBattle();
    const gains = { faithGained: 0, fervorGained: 0, relicGained: 0, autoClickFaithGained: 0 };
    let remaining = seconds;
    while (remaining > 1e-8) {
      const dt = Math.min(0.1, remaining);
      const step = game.tick(dt, random);
      gains.faithGained += step.faithGained;
      gains.fervorGained += step.fervorGained;
      gains.relicGained += step.relicGained;
      gains.autoClickFaithGained += step.autoClickFaithGained;
      game.checkAchievements();
      remaining -= dt;
    }
    return { seconds, ...gains };
  }
}

/** Yielding version for browser recovery; simulation rules remain in consume(). */
export async function consumeElapsedTime(
  credit: ElapsedTimeCredit,
  game: GameStateManager,
  fromMs: number,
  throughMs: number,
  yieldControl: () => Promise<void> = () => new Promise(resolve => setTimeout(resolve, 0)),
): Promise<ReturnType<ElapsedTimeCredit['consume']>> {
  const target = Math.min(throughMs, fromMs + 86400000);
  const result = { seconds: 0, faithGained: 0, fervorGained: 0, relicGained: 0, autoClickFaithGained: 0 };
  if (!Number.isFinite(fromMs) || !Number.isFinite(throughMs) || target <= fromMs) return result;
  await yieldControl();
  let cursor = fromMs;
  let budgetStarted = performance.now();
  while (cursor < target) {
    cursor = Math.min(target, cursor + 10000);
    const step = credit.consume(game, cursor);
    result.seconds += step.seconds;
    result.faithGained += step.faithGained;
    result.fervorGained += step.fervorGained;
    result.relicGained += step.relicGained;
    result.autoClickFaithGained += step.autoClickFaithGained;
    if (cursor < target && performance.now() - budgetStarted >= 8) {
      await yieldControl();
      budgetStarted = performance.now();
    }
  }
  return result;
}
