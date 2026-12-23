import type { GameLoop } from '../core/GameLoop.js';
import type { GameStateManager } from '../core/GameState.js';
import { cultDialog } from '../ui/CultDialog.js';
import type { AudioManager } from './audio.js';
import type { NotificationManager } from './notifications.js';
import { recoverOfflineProgress } from './offlineRecovery.js';
import { SaveSystem, type SaveData } from './saveSystem.js';
import { t } from '../i18n/index.js';

const COMBAT_GRACE_ABSENCE_MS = 15_000;
const BLOCKING_RECOVERY_MODAL_MS = 10_000;
const MIN_OFFLINE_RECOVERY_MS = 250;
const MAX_OFFLINE_SECONDS = 86_400;

export interface SessionPersistenceHost {
  gameState: GameStateManager;
  gameLoop: GameLoop;
  audio: AudioManager;
  notifications: NotificationManager;
  getIsResetting: () => boolean;
  setIsResetting: (resetting: boolean) => void;
  onSaveStatusUpdated: () => void;
  onSyncAfterLoadOrOffline: () => void;
  pauseFollowers: () => void;
  resumeFollowers: () => void;
}

export class SessionPersistenceController {
  private host: SessionPersistenceHost;
  public lastSaveTime: number = Date.now();
  private hiddenSinceMs: number | undefined;
  private pendingOfflineNotice?: { title: string; desc: string };
  private offlineRecovery?: Promise<boolean>;
  private offlineCheckpoint?: SaveData;
  private offlineCreditedThroughMs = 0;

  constructor(host: SessionPersistenceHost) {
    this.host = host;
  }

  public applySaveData(save: SaveData): void {
    this.host.gameState.applySaveData(save);
    if (document.body.classList.contains('is-playing')) {
      this.host.gameState.startGameClock();
    }
    this.host.onSyncAfterLoadOrOffline();
  }

  public saveProgress(): boolean {
    if (this.host.getIsResetting()) return false;
    const data = this.offlineCheckpoint ?? this.host.gameState.buildSaveData();
    if (!this.offlineCheckpoint && this.hiddenSinceMs !== undefined) {
      data.timestamp = this.hiddenSinceMs;
    }
    const success = SaveSystem.save(data);
    if (success) {
      this.lastSaveTime = Date.now();
      this.host.onSaveStatusUpdated();
    }
    return success;
  }

  public loadProgress(): boolean {
    const data = SaveSystem.load();
    if (data) {
      this.applySaveData(data);
      this.lastSaveTime = data.timestamp || Date.now();
      if (data.timestamp) {
        // The constructor finishes creating the board and controls before recovery yields.
        queueMicrotask(() => {
          void this.processOfflineGains(data.timestamp);
        });
      }
      return true;
    }
    return false;
  }

  public showPendingOfflineNotice(): void {
    if (!this.pendingOfflineNotice || !document.body.classList.contains('is-playing')) return;
    const notice = this.pendingOfflineNotice;
    this.pendingOfflineNotice = undefined;
    this.host.notifications.showCustomPopup(notice.title, notice.desc, 'hourglass', '');
  }

  public async processOfflineGains(lastTimestamp: number, imported?: SaveData): Promise<boolean> {
    // Serialize visibility changes and imports, then account only for uncredited time.
    while (this.offlineRecovery) await this.offlineRecovery;
    const now = Date.now();
    const from = imported ? lastTimestamp : Math.max(lastTimestamp, this.offlineCreditedThroughMs);
    const uncreditedMs = Math.max(0, now - from);
    if (!imported && uncreditedMs < MIN_OFFLINE_RECOVERY_MS) {
      this.offlineCreditedThroughMs = Math.max(this.offlineCreditedThroughMs, now);
      return true;
    }

    const source = imported ?? this.host.gameState.buildSaveData();
    source.timestamp = from;
    const wasRunning = this.host.gameLoop.isRunning();
    this.host.gameLoop.pause();
    this.host.pauseFollowers();
    this.offlineCheckpoint = this.host.gameState.buildSaveData();
    if (!imported) this.offlineCheckpoint.timestamp = from;

    let dialog: HTMLDialogElement | undefined;
    if (Boolean(imported) || uncreditedMs >= BLOCKING_RECOVERY_MODAL_MS) {
      dialog = document.createElement('dialog');
      dialog.className = 'cult-dialog';
      dialog.setAttribute('aria-label', t('persistence.recovery.aria'));
      const heading = document.createElement('h2');
      heading.tabIndex = -1;
      heading.textContent = t('persistence.recovery.title');
      const desc = document.createElement('p');
      desc.setAttribute('role', 'status');
      desc.textContent = t('persistence.recovery.desc');
      dialog.append(heading, desc);
      dialog.addEventListener('cancel', (event) => event.preventDefault());
      document.body.append(dialog);
      dialog.showModal();
    }
    this.host.gameState.retreatBossBattle();

    const recovery = (async () => {
      try {
        const result = await recoverOfflineProgress(source, now);
        // Commit the fully calculated, validated candidate before changing the live state.
        if (!SaveSystem.save(result.save)) {
          throw new Error(t('persistence.recovery.saveError'));
        }
        const prevCooldown = imported ? 0 : this.host.gameState.relicConvertCooldown;
        const elapsedSec = Math.min(MAX_OFFLINE_SECONDS, Math.max(0, (now - from) / 1000));
        const demiurgePhase = result.save.demiurge?.phase ?? 'dormant';
        const demiurgePausedRecovery = !['dormant', 'defeated'].includes(demiurgePhase);
        this.applySaveData(result.save);
        this.host.gameState.relicConvertCooldown = imported
          ? 0
          : demiurgePausedRecovery
            ? prevCooldown
            : Math.max(0, prevCooldown - elapsedSec);
        this.offlineCreditedThroughMs = Math.max(this.offlineCreditedThroughMs, now);
        this.pendingOfflineNotice = result.notice;
        this.lastSaveTime = now;
        this.host.onSaveStatusUpdated();
        return true;
      } catch (error) {
        console.error('Falha ao recuperar o progresso:', error);
        this.host.notifications.showCustomPopup(
          t('persistence.recovery.failTitle'),
          t('persistence.recovery.failDesc'),
          'warning',
          t('notifications.badge.sacredRecord')
        );
        return false;
      }
    })();

    this.offlineRecovery = recovery;
    try {
      return await recovery;
    } finally {
      this.offlineRecovery = undefined;
      this.offlineCheckpoint = undefined;
      dialog?.close();
      dialog?.remove();
      this.host.onSyncAfterLoadOrOffline();
      if (wasRunning && document.visibilityState === 'visible') this.host.gameLoop.resume();
      if (document.visibilityState === 'visible') this.host.resumeFollowers();
    }
  }

  public manualSave(): void {
    const success = this.saveProgress();
    if (success) {
      this.host.audio.playTone(660, 'sine', 0.1);
      this.host.notifications.showCustomPopup(
        t('persistence.save.successTitle'),
        t('persistence.save.successDesc'),
        'codex',
        t('notifications.badge.sacredRecord')
      );
      this.host.onSaveStatusUpdated();
    } else {
      this.host.notifications.showCustomPopup(
        t('persistence.save.errorTitle'),
        t('persistence.save.errorDesc'),
        'warning',
        t('notifications.badge.alert')
      );
    }
  }

  public async confirmHardReset(): Promise<void> {
    const ok = await cultDialog(
      t('persistence.reset.title'),
      t('persistence.reset.desc'),
      t('persistence.reset.confirm'),
      t('common.cancel')
    );
    if (ok) {
      this.host.setIsResetting(true);
      SaveSystem.resetSave();
      try {
        for (const key of [
          'cult_board_layout_v2',
          'cult_board_layout_v1',
          'cult_board_card_positions_v7',
          'cult_last_seen_version',
          'cult_seen_changelog_version',
          'cult_visual_fps',
        ]) {
          localStorage.removeItem(key);
        }
      } catch {
        // Ignore storage cleanup errors during reset
      }
      this.host.audio.playTone(220, 'sawtooth', 0.3);
      window.location.reload();
    }
  }

  public bindSystemEvents(onRefreshUI: () => void): void {
    window.addEventListener('beforeunload', () => {
      if (!this.host.getIsResetting()) {
        this.saveProgress();
      }
    });

    document.addEventListener('visibilitychange', async () => {
      if (document.visibilityState === 'hidden') {
        this.hiddenSinceMs ??= Date.now();
        if (!this.host.getIsResetting()) {
          this.saveProgress();
        }
        this.host.gameLoop.pause();
        this.host.pauseFollowers();
      } else {
        const hiddenSince = this.hiddenSinceMs;
        this.hiddenSinceMs = undefined;
        if (hiddenSince !== undefined) {
          const now = Date.now();
          const hiddenElapsedMs = Math.max(0, now - hiddenSince);
          const uncreditedMs = Math.max(0, now - Math.max(hiddenSince, this.offlineCreditedThroughMs));
          if (this.host.gameState.activeBossBattle && hiddenElapsedMs < COMBAT_GRACE_ABSENCE_MS) {
            this.offlineCreditedThroughMs = Math.max(this.offlineCreditedThroughMs, now);
            this.host.gameState.relicConvertCooldown = Math.max(
              0,
              this.host.gameState.relicConvertCooldown - hiddenElapsedMs / 1000
            );
            this.saveProgress();
            onRefreshUI();
          } else if (uncreditedMs < MIN_OFFLINE_RECOVERY_MS) {
            this.offlineCreditedThroughMs = Math.max(this.offlineCreditedThroughMs, now);
          } else {
            await this.processOfflineGains(hiddenSince);
            onRefreshUI();
            this.showPendingOfflineNotice();
          }
        }
        if (document.visibilityState === 'visible' && !this.offlineRecovery) {
          this.host.gameLoop.resume();
          this.host.resumeFollowers();
        }
      }
    });
  }

  public startAutoSaveLoop(): void {
    window.setInterval(() => {
      this.saveProgress();
    }, 20000);
  }
}
