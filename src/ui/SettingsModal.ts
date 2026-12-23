import { AudioManager } from '../systems/audio.js';
import type { VisualFpsMode } from './visualTiming.js';
import { getLocale, setLocale, t } from '../i18n/index.js';

export interface SettingsModalOptions {
  audio: AudioManager;
  onOpen?: () => void;
  onShowChangelog?: () => void;
  onOpenDevMenu?: () => void;
  onReplayTutorials?: () => void;
  getLastSaveTime: () => number;
  onManualSave: () => void;
  onExportSave: () => void;
  onImportSave: () => void;
  onResetSave: () => void;
  onToggleHaptics?: (enabled: boolean) => void;
  isHapticsEnabled?: () => boolean;
  getTargetFps?: () => VisualFpsMode;
  onChangeTargetFps?: (fps: VisualFpsMode) => void;
  isGuidanceHidden?: () => boolean;
  onToggleHideGuidance?: (hidden: boolean) => void;
  isShowHotkeysEnabled?: () => boolean;
  onToggleShowHotkeys?: (enabled: boolean) => void;
  isNerdsEnabled?: () => boolean;
  onToggleNerds?: (enabled: boolean) => void;
  onTriggerHaptic?: (pattern: number | number[]) => void;
}

export class SettingsModal {
  private modalEl: HTMLElement | null = null;
  private closeBtn: HTMLButtonElement | null = null;
  private closeFooterBtn: HTMLButtonElement | null = null;
  private settingsBtn: HTMLButtonElement | null = null;

  // Audio Controls
  private audioToggleEl: HTMLButtonElement | null = null;
  private musicVolumeSliderEl: HTMLInputElement | null = null;
  private volumeSliderEl: HTMLInputElement | null = null;
  private musicToggleEl: HTMLButtonElement | null = null;
  private sfxToggleEl: HTMLButtonElement | null = null;
  private sfxVolumeSliderEl: HTMLInputElement | null = null;
  private musicQuickBtnEl: HTMLButtonElement | null = null;
  private musicIconOnEl: HTMLElement | null = null;
  private musicIconOffEl: HTMLElement | null = null;

  // Video, Haptics & Preferences Controls
  private fps30BtnEl: HTMLButtonElement | null = null;
  private fps60BtnEl: HTMLButtonElement | null = null;
  private localePtBtnEl: HTMLButtonElement | null = null;
  private localeEnBtnEl: HTMLButtonElement | null = null;
  private hapticsToggleEl: HTMLInputElement | null = null;
  private hideGuidanceEl: HTMLInputElement | null = null;
  private showHotkeysToggleEl: HTMLInputElement | null = null;
  private nerdsToggleEl: HTMLInputElement | null = null;

  // Save Progress Controls
  private saveStatusTextEl: HTMLElement | null = null;
  private btnManualSaveEl: HTMLButtonElement | null = null;
  private btnExportSaveEl: HTMLButtonElement | null = null;
  private btnImportSaveEl: HTMLButtonElement | null = null;
  private btnResetSaveEl: HTMLButtonElement | null = null;

  private options: SettingsModalOptions;

  constructor(options: SettingsModalOptions) {
    this.options = options;
    this.initElements();
    this.bindEvents();
    this.initAudioGestureListener();
    this.updateMusicUI();
    this.updateFpsUI();
    this.updateLocaleUI();
  }

  private initElements(): void {
    this.modalEl = document.getElementById('settings-modal');
    this.closeBtn = document.getElementById('close-settings-btn') as HTMLButtonElement | null;
    this.closeFooterBtn = document.getElementById('close-settings-footer-btn') as HTMLButtonElement | null;
    this.settingsBtn = document.getElementById('settings-btn') as HTMLButtonElement | null;

    this.audioToggleEl = document.querySelector<HTMLButtonElement>('#audio-toggle');
    this.musicVolumeSliderEl = document.querySelector<HTMLInputElement>('#music-volume-slider');
    this.volumeSliderEl = document.getElementById('volume-slider') as HTMLInputElement | null;
    this.musicToggleEl = document.getElementById('music-toggle') as HTMLButtonElement | null;
    this.sfxToggleEl = document.getElementById('sfx-toggle') as HTMLButtonElement | null;
    this.sfxVolumeSliderEl = document.getElementById('sfx-volume-slider') as HTMLInputElement | null;
    this.musicQuickBtnEl = document.getElementById('music-quick-btn') as HTMLButtonElement | null;
    this.musicIconOnEl = document.getElementById('music-icon-on');
    this.musicIconOffEl = document.getElementById('music-icon-off');

    this.fps30BtnEl = document.getElementById('fps-mode-30') as HTMLButtonElement | null;
    this.fps60BtnEl = document.getElementById('fps-mode-60') as HTMLButtonElement | null;
    this.localePtBtnEl = document.getElementById('locale-mode-pt') as HTMLButtonElement | null;
    this.localeEnBtnEl = document.getElementById('locale-mode-en') as HTMLButtonElement | null;
    this.hapticsToggleEl = document.getElementById('haptics-toggle') as HTMLInputElement | null;
    this.hideGuidanceEl = document.getElementById('hide-guidance-toggle') as HTMLInputElement | null;
    this.showHotkeysToggleEl = document.getElementById('show-hotkeys-toggle') as HTMLInputElement | null;
    this.nerdsToggleEl = document.getElementById('nerds-toggle') as HTMLInputElement | null;

    this.saveStatusTextEl = document.getElementById('save-status-text');
    this.btnManualSaveEl = document.getElementById('btn-manual-save') as HTMLButtonElement | null;
    this.btnExportSaveEl = document.getElementById('btn-export-save') as HTMLButtonElement | null;
    this.btnImportSaveEl = document.getElementById('btn-import-save') as HTMLButtonElement | null;
    this.btnResetSaveEl = document.getElementById('btn-reset-save') as HTMLButtonElement | null;
  }

  private bindEvents(): void {
    if (__DEV_MENU_ENABLED__ && this.options.onOpenDevMenu) {
      const systemGroup = document
        .getElementById('settings-heading-system')
        ?.parentElement?.querySelector('.settings-group');
      if (systemGroup && !document.getElementById('btn-open-dev-menu')) {
        const item = document.createElement('div');
        item.className = 'setting-item';
        item.innerHTML = `
          <div>
            <div class="setting-name" data-i18n="settings.dev.name">${t('settings.dev.name')}</div>
            <div class="setting-desc" data-i18n="settings.dev.desc">${t('settings.dev.desc')}</div>
          </div>
          <button id="btn-open-dev-menu" class="btn-setting-action" type="button" data-i18n="settings.dev.open">${t('settings.dev.open')}</button>
        `;
        systemGroup.appendChild(item);
      }
      document.getElementById('btn-open-dev-menu')?.addEventListener('click', () => {
        this.close();
        this.options.onOpenDevMenu?.();
      });
    }
    document.getElementById('btn-replay-tutorials')?.addEventListener('click', () => {
      this.close();
      this.options.onReplayTutorials?.();
    });
    document.getElementById('btn-show-changelog')?.addEventListener('click', () => {
      this.close();
      this.options.onShowChangelog?.();
    });
    this.localePtBtnEl?.addEventListener('click', () => {
      setLocale('pt-BR');
      this.updateLocaleUI();
    });
    this.localeEnBtnEl?.addEventListener('click', () => {
      setLocale('en');
      this.updateLocaleUI();
    });
    this.fps30BtnEl?.addEventListener('click', () => {
      if ((this.options.getTargetFps?.() ?? 30) !== 30) {
        this.options.onChangeTargetFps?.(30);
      }
      this.updateFpsUI();
    });
    this.fps60BtnEl?.addEventListener('click', () => {
      if ((this.options.getTargetFps?.() ?? 30) !== 60) {
        this.options.onChangeTargetFps?.(60);
      }
      this.updateFpsUI();
    });
    if (this.showHotkeysToggleEl) {
      this.showHotkeysToggleEl.checked = this.options.isShowHotkeysEnabled?.() ?? true;
      this.showHotkeysToggleEl.addEventListener('change', () => {
        this.options.onToggleShowHotkeys?.(this.showHotkeysToggleEl!.checked);
      });
    }
    if (this.nerdsToggleEl) {
      this.nerdsToggleEl.checked = this.options.isNerdsEnabled?.() ?? false;
      this.nerdsToggleEl.addEventListener('change', () => {
        this.options.onToggleNerds?.(this.nerdsToggleEl!.checked);
      });
    }
    if (this.hideGuidanceEl) {
      this.hideGuidanceEl.checked = this.options.isGuidanceHidden?.() ?? false;
      this.hideGuidanceEl.addEventListener('change', () => {
        this.options.onToggleHideGuidance?.(this.hideGuidanceEl!.checked);
      });
    }
    // Open/Close triggers
    this.settingsBtn?.addEventListener('click', () => this.toggle());

    this.closeBtn?.addEventListener('click', () => this.close());
    this.closeFooterBtn?.addEventListener('click', () => this.close());

    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) this.close();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen()) {
        this.close();
      }
    });

    // Audio Event listeners
    if (this.volumeSliderEl) {
      this.volumeSliderEl.value = String(Math.round(this.options.audio.getVolume() * 100));
      this.volumeSliderEl.addEventListener('input', () => {
        const val = parseFloat(this.volumeSliderEl!.value) / 100;
        this.options.audio.setVolume(val);
      });
    }

    this.audioToggleEl?.addEventListener('click', () => {
      this.options.audio.setAudioEnabled(!this.options.audio.isAudioEnabled());
      this.updateMusicUI();
    });
    this.musicToggleEl?.addEventListener('click', () => {
      this.options.audio.toggleMusic();
      this.updateMusicUI();
    });
    this.sfxToggleEl?.addEventListener('click', () => {
      this.options.audio.setSfxEnabled(!this.options.audio.isSfxEnabled());
      this.updateMusicUI();
    });
    this.musicVolumeSliderEl?.addEventListener('input', () => {
      this.options.audio.setMusicVolume(Number(this.musicVolumeSliderEl!.value) / 100);
    });

    if (this.sfxVolumeSliderEl) {
      this.sfxVolumeSliderEl.value = String(Math.round(this.options.audio.getSfxVolume() * 100));
      this.sfxVolumeSliderEl.addEventListener('input', () => {
        this.options.audio.setSfxVolume(parseFloat(this.sfxVolumeSliderEl!.value) / 100);
      });
      // Preview on release, so the player hears the level just chosen
      this.sfxVolumeSliderEl.addEventListener('change', () => this.options.audio.playChime());
    }

    if (this.musicQuickBtnEl) {
      this.musicQuickBtnEl.addEventListener('click', () => {
        this.options.audio.toggleMusic();
        this.updateMusicUI();
      });
    }

    // Haptics Event listener
    if (this.hapticsToggleEl) {
      const enabled = this.options.isHapticsEnabled ? this.options.isHapticsEnabled() : true;
      this.hapticsToggleEl.checked = enabled;
      this.hapticsToggleEl.addEventListener('change', () => {
        const isChecked = this.hapticsToggleEl!.checked;
        this.options.onToggleHaptics?.(isChecked);
        if (isChecked) {
          this.options.onTriggerHaptic?.(15);
        }
      });
    }

    // Save System Event listeners
    this.btnManualSaveEl?.addEventListener('click', () => {
      this.options.onManualSave();
    });

    this.btnExportSaveEl?.addEventListener('click', () => {
      this.options.onExportSave();
    });

    this.btnImportSaveEl?.addEventListener('click', () => {
      this.options.onImportSave();
    });

    this.btnResetSaveEl?.addEventListener('click', () => {
      this.options.onResetSave();
    });
  }

  private initAudioGestureListener(): void {
    const triggerAudioOnGesture = () => {
      this.options.audio.init();
      if (this.options.audio.isAudioEnabled() && this.options.audio.isMusicEnabled()) {
        this.options.audio.playMusic();
      }
      if (!this.options.audio.isAudioEnabled() || !this.options.audio.isMusicEnabled() || !this.options.audio.isMusicPaused()) {
        window.removeEventListener('click', triggerAudioOnGesture);
        window.removeEventListener('pointerdown', triggerAudioOnGesture);
        window.removeEventListener('keydown', triggerAudioOnGesture);
      }
    };
    window.addEventListener('click', triggerAudioOnGesture);
    window.addEventListener('pointerdown', triggerAudioOnGesture);
    window.addEventListener('keydown', triggerAudioOnGesture);
  }

  public isOpen(): boolean {
    return !!this.modalEl?.classList.contains('open');
  }

  public toggle(): void {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  public updateFpsUI(): void {
    const fps = this.options.getTargetFps?.() ?? 30;
    const is60 = fps === 60;
    if (this.fps30BtnEl) {
      this.fps30BtnEl.classList.toggle('active', !is60);
      this.fps30BtnEl.setAttribute('aria-pressed', String(!is60));
    }
    if (this.fps60BtnEl) {
      this.fps60BtnEl.classList.toggle('active', is60);
      this.fps60BtnEl.setAttribute('aria-pressed', String(is60));
    }
  }

  public updateLocaleUI(): void {
    const isEn = getLocale() === 'en';
    if (this.localePtBtnEl) {
      this.localePtBtnEl.classList.toggle('active', !isEn);
      this.localePtBtnEl.setAttribute('aria-pressed', String(!isEn));
    }
    if (this.localeEnBtnEl) {
      this.localeEnBtnEl.classList.toggle('active', isEn);
      this.localeEnBtnEl.setAttribute('aria-pressed', String(isEn));
    }
  }

  public syncPreferencesUI(): void {
    if (this.hapticsToggleEl) this.hapticsToggleEl.checked = this.options.isHapticsEnabled?.() ?? true;
    if (this.hideGuidanceEl) this.hideGuidanceEl.checked = this.options.isGuidanceHidden?.() ?? false;
    if (this.showHotkeysToggleEl) this.showHotkeysToggleEl.checked = this.options.isShowHotkeysEnabled?.() ?? true;
    if (this.nerdsToggleEl) this.nerdsToggleEl.checked = this.options.isNerdsEnabled?.() ?? false;
    this.updateFpsUI();
    this.updateLocaleUI();
  }

  public open(): void {
    this.syncPreferencesUI();
    this.modalEl?.classList.add('open');
    this.updateSaveStatus();
    this.options.onOpen?.();
    if (this.volumeSliderEl) {
      this.volumeSliderEl.value = String(Math.round(this.options.audio.getVolume() * 100));
    }
    if (this.musicVolumeSliderEl) {
      this.musicVolumeSliderEl.value = String(Math.round(this.options.audio.getMusicVolume() * 100));
    }
    this.updateMusicUI();
    if (this.sfxVolumeSliderEl) {
      this.sfxVolumeSliderEl.value = String(Math.round(this.options.audio.getSfxVolume() * 100));
    }
  }

  public close(): void {
    this.modalEl?.classList.remove('open');
  }

  public updateMusicUI(): void {
    const isEnabled = this.options.audio.isMusicEnabled();
    if (this.musicIconOnEl) {
      this.musicIconOnEl.style.display = isEnabled ? 'block' : 'none';
    }
    if (this.musicIconOffEl) {
      this.musicIconOffEl.style.display = isEnabled ? 'none' : 'block';
    }
    const toggles: [HTMLButtonElement | null, boolean, string][] = [
      [this.audioToggleEl, this.options.audio.isAudioEnabled(), t('settings.audio.target.master')],
      [this.musicToggleEl, isEnabled, t('settings.audio.target.music')],
      [this.sfxToggleEl, this.options.audio.isSfxEnabled(), t('settings.audio.target.sfx')],
    ];
    for (const [button, enabled, target] of toggles) {
      if (!button) continue;
      button.classList.toggle('muted', !enabled);
      button.setAttribute('aria-pressed', String(enabled));
      const label = enabled ? t('settings.audio.mute', { target }) : t('settings.audio.unmute', { target });
      button.setAttribute('aria-label', label);
      button.title = label;
    }
    if (this.musicQuickBtnEl) {
      this.musicQuickBtnEl.classList.toggle('muted', !isEnabled);
      const label = isEnabled ? t('settings.audio.quickMusicOff') : t('settings.audio.quickMusicOn');
      this.musicQuickBtnEl.setAttribute('aria-label', label);
      this.musicQuickBtnEl.title = label;
    }
  }

  public updateSaveStatus(): void {
    if (!this.isOpen() || !this.saveStatusTextEl) return;
    const lastTime = this.options.getLastSaveTime();
    const diffSec = Math.floor((Date.now() - lastTime) / 1000);
    if (diffSec < 5) {
      this.saveStatusTextEl.textContent = t('settings.saveStatus.justNow');
    } else if (diffSec < 60) {
      this.saveStatusTextEl.textContent = t('settings.saveStatus.secondsAgo', { seconds: diffSec });
    } else {
      const min = Math.floor(diffSec / 60);
      this.saveStatusTextEl.textContent = t('settings.saveStatus.minutesAgo', { minutes: min });
    }
  }
}
