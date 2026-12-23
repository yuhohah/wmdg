import { NotificationManager } from '../systems/notifications.js';
import { t } from '../i18n/index.js';
import { cultDialog } from './CultDialog.js';

export interface SaveDataModalOptions {
  onExport: () => string;
  onImport: (saveString: string) => boolean | null | Promise<boolean | null>;
  notifications: NotificationManager;
}

export class SaveDataModal {
  private modalEl: HTMLElement | null = null;
  private titleEl: HTMLElement | null = null;
  private descEl: HTMLElement | null = null;
  private textareaEl: HTMLTextAreaElement | null = null;
  private actionBtn: HTMLButtonElement | null = null;
  private closeBtn: HTMLButtonElement | null = null;

  private isHandling = false;
  private mode: 'export' | 'import' = 'export';
  private options: SaveDataModalOptions;

  constructor(options: SaveDataModalOptions) {
    this.options = options;
    this.initElements();
    this.bindEvents();
  }

  private initElements(): void {
    this.modalEl = document.getElementById('save-data-modal');
    this.titleEl = document.getElementById('save-data-modal-title');
    this.descEl = document.getElementById('save-data-modal-desc');
    this.textareaEl = document.getElementById('save-data-textarea') as HTMLTextAreaElement | null;
    this.actionBtn = document.getElementById('btn-save-data-action') as HTMLButtonElement | null;
    this.closeBtn = document.getElementById('close-save-data-btn') as HTMLButtonElement | null;
  }

  private bindEvents(): void {
    this.closeBtn?.addEventListener('click', () => this.close());

    this.actionBtn?.addEventListener('click', async () => {
      if (this.isHandling) return;
      this.isHandling = true;
      if (this.actionBtn) this.actionBtn.disabled = true;
      try { await this.handleAction(); } finally {
        this.isHandling = false;
        if (this.actionBtn) this.actionBtn.disabled = false;
      }
    });

    this.modalEl?.addEventListener('click', (e) => {
      if (e.target === this.modalEl) {
        this.close();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.isOpen() && !document.querySelector('dialog[open]')) {
        this.close();
      }
    });
  }

  public isOpen(): boolean {
    return !!this.modalEl?.classList.contains('open');
  }

  private applyModeLabels(): void {
    if (this.mode === 'export') {
      if (this.titleEl) this.titleEl.textContent = t('saveModal.export.title');
      if (this.descEl) this.descEl.textContent = t('saveModal.export.desc');
      if (this.actionBtn) this.actionBtn.textContent = t('saveModal.export.action');
    } else {
      if (this.titleEl) this.titleEl.textContent = t('saveModal.import.title');
      if (this.descEl) this.descEl.textContent = t('saveModal.import.desc');
      if (this.actionBtn) this.actionBtn.textContent = t('saveModal.import.action');
      if (this.textareaEl) this.textareaEl.placeholder = t('saveModal.import.placeholder');
    }
  }

  public refreshLocale(): void {
    if (this.isOpen()) {
      this.applyModeLabels();
    }
  }

  public openExport(): void {
    this.mode = 'export';
    this.applyModeLabels();

    const exportStr = this.options.onExport();
    if (this.textareaEl) {
      this.textareaEl.value = exportStr;
      this.textareaEl.readOnly = true;
      this.textareaEl.focus();
      this.textareaEl.select();
    }

    this.modalEl?.classList.add('open');
  }

  public openImport(): void {
    this.mode = 'import';
    this.applyModeLabels();

    if (this.textareaEl) {
      this.textareaEl.value = '';
      this.textareaEl.readOnly = false;
      this.textareaEl.focus();
    }

    this.modalEl?.classList.add('open');
  }

  public close(): void {
    this.modalEl?.classList.remove('open');
  }

  private async handleAction(): Promise<void> {
    if (this.mode === 'export') {
      const text = this.textareaEl?.value || '';
      if (!text) return;

      const notifySuccess = () => {
        this.options.notifications.showCustomPopup(
          t('saveModal.export.successTitle'),
          t('saveModal.export.successDesc'),
          '',
          t('notifications.badge.export')
        );
        this.close();
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(notifySuccess).catch(() => {
          this.textareaEl?.select();
          document.execCommand('copy');
          notifySuccess();
        });
      } else {
        this.textareaEl?.select();
        document.execCommand('copy');
        notifySuccess();
      }
    } else {
      const raw = this.textareaEl?.value || '';
      if (!raw.trim()) {
        await cultDialog(t('saveModal.import.emptyTitle'), t('saveModal.import.emptyDesc'));
        return;
      }

      const success = await this.options.onImport(raw.trim());
      if (success) {
        this.options.notifications.showCustomPopup(
          t('saveModal.import.successTitle'),
          t('saveModal.import.successDesc'),
          '',
          t('notifications.badge.import')
        );
        this.close();
      } else if (success === false) {
        await cultDialog(t('saveModal.import.invalidTitle'), t('saveModal.import.invalidDesc'));
      }
    }
  }
}
