import { GameStateManager } from '../../core/GameState.js';
import { events, GameEvents } from '../../core/EventBus.js';
import { COMBAT_BOSSES, getBossName } from '../../config/bosses.js';
import { formatFixed, formatNumber } from '../../systems/numberFormat.js';
import { t } from '../../i18n/index.js';
import { formatActiveHeraldCompact } from '../gnose/HeraldModal.js';
import { EndingRitual, type RitualPhase } from './EndingRitual.js';
import type { AudioManager } from '../../systems/audio.js';

/** The ending waits for the battle's return choreography and any other dialog. */
export class CampaignEnding {
  private dialog?: HTMLDialogElement;
  private ritual?: EndingRitual;
  private phase: RitualPhase = 'complete';
  private ritualMusic = false;
  private silencedMusic = false;
  private launcher: HTMLButtonElement;

  constructor(private gs: GameStateManager, private save: () => unknown, private canPresent: () => boolean, private audio?: AudioManager) {
    this.launcher = document.createElement('button');
    this.launcher.className = 'ending-launcher';
    this.launcher.textContent = t('finale.ending.launcher');
    this.launcher.hidden = true;
    this.launcher.addEventListener('click', () => this.open(false));
    document.body.append(this.launcher);
    events.on(GameEvents.LOCALE_CHANGED, () => this.refreshLocale());
  }

  public update(): void {
    const shouldHide = !this.gs.isCampaignComplete() || this.gs.campaignEnding === 'pending' || !this.canPresent();
    if (this.launcher.hidden !== shouldHide) this.launcher.hidden = shouldHide;
    if (this.dialog || !this.canPresent() || document.querySelector('dialog[open], .modal-overlay.open')) return;
    if (this.gs.campaignEnding === 'pending' && this.gs.isCampaignComplete()) this.open(true);
  }

  public open(tribute = true): void {
    if (this.dialog || !this.canPresent() || !this.gs.isCampaignComplete()) return;
    const dialog = document.createElement('dialog');
    this.dialog = dialog;
    dialog.className = 'campaign-ending';
    dialog.setAttribute('aria-labelledby', 'ending-title');
    dialog.innerHTML = `
      <div class="ending-theatre">
        <canvas class="ending-ritual-canvas" role="img"></canvas>
        <section class="ending-caption" aria-live="polite"></section>
        <div class="ending-credits" hidden><p class="ending-eyebrow"></p>
          <p>Luan de Paula · Rafael Machado<br>Arthur Rezendo · Pedro Santana</p>
          <span></span></div>
        <button class="ending-skip" type="button"></button>
      </div>
      <section class="ending-panel" hidden><div class="ending-copy"></div><div class="ending-actions"></div></section>`;
    this.syncTheatreStaticLocale();
    dialog.querySelector('.ending-skip')?.addEventListener('click', () => this.ritual?.finish());
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (this.phase === 'complete') this.close();
      else this.ritual?.finish();
    });
    dialog.addEventListener('close', () => this.cleanup(), { once: true });
    document.body.append(dialog);
    document.body.classList.add('is-ending-active');
    dialog.showModal();
    if (tribute) this.startRitual();
    else this.showChoice();
  }

  public refreshLocale(): void {
    this.launcher.textContent = t('finale.ending.launcher');
    if (!this.dialog) return;
    this.syncTheatreStaticLocale();
    if (this.phase === 'complete') {
      this.showChoice(false);
    } else {
      this.renderRitualCaption(this.phase);
      this.ritual?.refreshLocale();
    }
  }

  private syncTheatreStaticLocale(): void {
    if (!this.dialog) return;
    this.dialog.querySelector('canvas')?.setAttribute('aria-label', t('finale.ending.canvasAria'));
    const creditsEyebrow = this.dialog.querySelector<HTMLElement>('.ending-credits .ending-eyebrow');
    if (creditsEyebrow) creditsEyebrow.textContent = t('finale.ending.credits.eyebrow');
    const creditsThanks = this.dialog.querySelector<HTMLElement>('.ending-credits span');
    if (creditsThanks) creditsThanks.textContent = t('finale.ending.credits.thanks');
    const skipBtn = this.dialog.querySelector<HTMLButtonElement>('.ending-skip');
    if (skipBtn) skipBtn.textContent = t('finale.ending.skip');
  }

  private startRitual(): void {
    if (!this.dialog) return;
    this.ritual?.stop();
    this.dialog.querySelector<HTMLElement>('.ending-panel')!.hidden = true;
    this.dialog.querySelector<HTMLElement>('.ending-theatre')!.hidden = false;
    this.dialog.querySelector<HTMLElement>('.ending-credits')!.hidden = true;
    this.silencedMusic = false;
    if (this.audio?.getActiveTrack() === 'boss') {
      this.audio.stopBossBattleMusic();
    } else {
      this.audio?.playMusic();
    }
    this.ritualMusic = true;
    this.setRitualPhase('gathering');
    this.ritual = new EndingRitual(this.dialog.querySelector('canvas')!, phase => this.setRitualPhase(phase));
    this.dialog.querySelector<HTMLButtonElement>('.ending-skip')?.focus({ preventScroll: true });
  }

  private setRitualPhase(phase: RitualPhase): void {
    if (!this.dialog) return;
    this.phase = phase;
    this.dialog.dataset.phase = phase;
    if (phase === 'complete') { this.showChoice(); return; }
    if (phase === 'silence' && this.ritualMusic) {
      this.audio?.pauseMusic();
      this.silencedMusic = true;
    }
    const credits = this.dialog.querySelector<HTMLElement>('.ending-credits')!;
    if (phase !== 'vanishing') credits.hidden = phase !== 'gratitude';
    if (phase === 'vanishing') return;
    this.renderRitualCaption(phase);
  }

  private renderRitualCaption(phase: RitualPhase): void {
    if (!this.dialog || phase === 'vanishing' || phase === 'complete') return;
    const caption = this.dialog.querySelector<HTMLElement>('.ending-caption')!;
    caption.replaceChildren();

    if (phase === 'gathering' || phase === 'invocation' || phase === 'gratitude') {
      const inner = document.createElement('div');
      inner.className = 'ending-caption-inner';
      const eyebrow = document.createElement('p');
      eyebrow.className = 'ending-eyebrow';
      const title = document.createElement('h1');
      title.id = 'ending-title';
      const body = document.createElement('p');

      if (phase === 'gathering') {
        eyebrow.textContent = t('finale.ending.phase.gathering.eyebrow');
        title.textContent = t('finale.ending.phase.gathering.title');
        body.textContent = t('finale.ending.phase.gathering.body');
      } else if (phase === 'invocation') {
        eyebrow.textContent = t('finale.ending.phase.invocation.eyebrow');
        title.textContent = t('finale.ending.phase.invocation.title');
        body.textContent = t('finale.ending.phase.invocation.body');
      } else {
        eyebrow.textContent = t('finale.ending.phase.gratitude.eyebrow');
        title.textContent = t('finale.ending.phase.gratitude.title');
        body.append(
          document.createTextNode(t('finale.ending.phase.gratitude.body1')),
          document.createElement('br'),
          document.createTextNode(t('finale.ending.phase.gratitude.body2'))
        );
      }

      inner.append(eyebrow, title, body);
      caption.append(inner);
      return;
    }

    const srHeading = document.createElement('h1');
    srHeading.id = 'ending-title';
    srHeading.className = 'ending-sr-only';
    srHeading.textContent = t('finale.ending.phase.fallbackTitle');
    caption.append(srHeading);
  }

  private stopRitual(): void {
    this.ritual?.stop();
    this.ritual = undefined;
    if (this.audio?.getActiveTrack() === 'boss') {
      this.audio.stopBossBattleMusic();
    } else if (this.ritualMusic && this.silencedMusic && this.audio?.isMusicEnabled()) {
      this.audio.playMusic();
    }
    this.silencedMusic = false;
    this.ritualMusic = false;
  }

  private showChoice(focusAction = true): void {
    if (!this.dialog) return;
    this.stopRitual();
    this.phase = 'complete';
    this.dialog.dataset.phase = 'complete';
    const theatre = this.dialog.querySelector<HTMLElement>('.ending-theatre')!;
    theatre.hidden = true;
    // Keep a single accessible heading when the cinematic is replaced by the card.
    this.dialog.querySelector('.ending-caption')!.replaceChildren();
    this.dialog.querySelector<HTMLElement>('.ending-panel')!.hidden = false;
    const copy = this.dialog.querySelector<HTMLElement>('.ending-copy')!;
    const wasRecordsOpen = copy.querySelector<HTMLDetailsElement>('.ending-records')?.open ?? false;
    const actions = this.dialog.querySelector<HTMLElement>('.ending-actions')!;
    actions.replaceChildren();
    if (this.gs.campaignEnding === 'pending') {
      this.gs.campaignEnding = 'completed';
      this.save();
    }

    const eyebrow = document.createElement('p');
    eyebrow.className = 'ending-eyebrow';
    eyebrow.textContent = t('finale.ending.choice.eyebrow');

    const title = document.createElement('h1');
    title.id = 'ending-title';
    title.textContent = t('finale.ending.choice.title');

    const desc = document.createElement('p');
    desc.append(
      document.createTextNode(t('finale.ending.choice.desc1')),
      document.createElement('br'),
      document.createTextNode(t('finale.ending.choice.desc2'))
    );

    const records = document.createElement('details');
    records.className = 'ending-records';
    records.open = wasRecordsOpen;

    const summary = document.createElement('summary');
    summary.textContent = t('finale.ending.records.summary');

    const note = document.createElement('p');
    note.textContent = t('finale.ending.records.note');

    const list = document.createElement('ol');
    for (const boss of COMBAT_BOSSES) {
      const li = document.createElement('li');
      const nameSpan = document.createElement('span');
      nameSpan.textContent = getBossName(boss.id);
      const timeStrong = document.createElement('strong');
      const time = this.gs.getBossBestTimeSec(boss.id);
      timeStrong.textContent =
        time === undefined
          ? t('finale.ending.records.noRecord')
          : t('finale.ending.records.timeSec', { sec: formatFixed(time, 1) });
      li.append(nameSpan, timeStrong);
      list.append(li);
    }

    const rushSection = document.createElement('div');
    rushSection.className = 'ending-rush-records';

    const rushHeading = document.createElement('p');
    rushHeading.className = 'ending-rush-heading';
    rushHeading.textContent = t('finale.ending.records.rushHeader');

    const rushList = document.createElement('ul');
    rushList.className = 'ending-rush-list';

    const addRushRow = (label: string, value: string): void => {
      const li = document.createElement('li');
      const labelSpan = document.createElement('span');
      labelSpan.textContent = label;
      const valStrong = document.createElement('strong');
      valStrong.textContent = value;
      li.append(labelSpan, valStrong);
      rushList.append(li);
    };

    const bestRushTime = this.gs.bestBossRushTimeSec;
    addRushRow(
      t('finale.ending.records.rushBestTime'),
      typeof bestRushTime === 'number'
        ? t('finale.ending.records.timeSec', { sec: formatFixed(bestRushTime, 1) })
        : t('finale.ending.records.noRecord')
    );
    addRushRow(
      t('finale.ending.records.rushBestParries'),
      this.gs.bestBossRushParries > 0
        ? formatNumber(this.gs.bestBossRushParries)
        : t('finale.ending.records.noRecord')
    );
    const activeHerald = this.gs.activeHerald;
    addRushRow(
      t('finale.ending.records.enthronedHerald'),
      activeHerald
        ? formatActiveHeraldCompact(activeHerald, this.gs)
        : t('finale.ending.records.emptyThrone')
    );

    rushSection.append(rushHeading, rushList);

    const stats = document.createElement('p');
    stats.textContent = t('finale.ending.records.stats', {
      faith: formatNumber(this.gs.totalFaithAccumulated),
      ascensions: this.gs.gnoseResets,
    });

    records.append(summary, note, list, rushSection, stats);
    copy.replaceChildren(eyebrow, title, desc, records);

    this.button(actions, t('finale.ending.choice.freeplay'), () => {
      this.gs.campaignEnding = 'freeplay';
      this.save();
      this.close();
    });
    this.button(actions, t('finale.ending.choice.replay'), () => this.startRitual());
    this.button(actions, t('finale.ending.choice.later'), () => this.close());
    if (focusAction) actions.querySelector('button')?.focus({ preventScroll: true });
  }

  private button(parent: HTMLElement, label: string, action: () => void): void {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.addEventListener('click', action);
    parent.append(button);
  }

  private close(): void { this.dialog?.close(); }

  private cleanup(): void {
    this.stopRitual();
    document.body.classList.remove('is-ending-active');
    this.dialog?.remove();
    this.dialog = undefined;
    this.update();
    if (!this.launcher.hidden) this.launcher.focus({ preventScroll: true });
  }
}
