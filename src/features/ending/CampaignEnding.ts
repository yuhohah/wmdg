import { GameStateManager } from '../../core/GameState.js';
import { COMBAT_BOSSES } from '../../config/bosses.js';
import { formatNumber } from '../../systems/numberFormat.js';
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
    this.launcher.textContent = '✧ Conclusão / Leaderboard';
    this.launcher.hidden = true;
    this.launcher.addEventListener('click', () => this.open(false));
    document.body.append(this.launcher);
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
        <canvas class="ending-ritual-canvas" role="img" aria-label="Ritual de conclusão: os quatro guardiões e o Demiurgo convergem ao santuário hermético ao redor da Esfera, os fiéis se ajoelham em prece e o Avatar Solar conduz a apoteose final. Ao fim, todos se dissolvem na luz da Esfera."></canvas>
        <section class="ending-caption" aria-live="polite"></section>
        <div class="ending-credits" hidden><p class="ending-eyebrow">✧ EQUIPE DE DESENVOLVIMENTO ✧</p>
          <p>Luan de Paula · Rafael Machado<br>Arthur Rezendo · Pedro Santana</p>
          <span>Obrigado por dar vida a este universo.</span></div>
        <button class="ending-skip" type="button">Pular ritual</button>
      </div>
      <section class="ending-panel" hidden><div class="ending-copy"></div><div class="ending-actions"></div></section>`;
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
    const caption = this.dialog.querySelector<HTMLElement>('.ending-caption')!;
    const credits = this.dialog.querySelector<HTMLElement>('.ending-credits')!;
    if (phase !== 'vanishing') credits.hidden = phase !== 'gratitude';
    if (phase === 'vanishing') return;
    const messages: Partial<Record<RitualPhase, string>> = {
      gathering: `<div class="ending-caption-inner"><p class="ending-eyebrow">OPUS CONSUMMATUM · A ÚLTIMA PROCISSÃO</p><h1 id="ending-title">Todos os caminhos retornam à Esfera.</h1><p>Os quatro guardiões e o próprio Demiurgo convergem ao santuário. O culto se reúne uma última vez.</p></div>`,
      invocation: `<div class="ending-caption-inner"><p class="ending-eyebrow">O SELO DO PLEROMA</p><h1 id="ending-title">Até o falso criador curva seu cetro.</h1><p>Sol, Lua e os antigos domínios entregam seus selos à Esfera enquanto os fiéis erguem sua última prece.</p></div>`,
      gratitude: `<div class="ending-caption-inner"><p class="ending-eyebrow">APOTEOSE · VOCÊ COMPLETOU A GRANDE OBRA</p><h1 id="ending-title">Obrigado por chegar até aqui.</h1><p>Da primeira centelha ao triunfo sobre o Demiurgo, sua devoção conduziu a Esfera à plenitude.<br>Esta homenagem é para você.</p></div>`,
    };
    caption.innerHTML = messages[phase] ?? '<h1 id="ending-title" class="ending-sr-only">O ritual se encerra</h1>';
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

  private showChoice(): void {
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
    const actions = this.dialog.querySelector<HTMLElement>('.ending-actions')!;
    actions.replaceChildren();
    if (this.gs.campaignEnding === 'pending') {
      this.gs.campaignEnding = 'completed';
      this.save();
    }
    copy.innerHTML = `<p class="ending-eyebrow">A ETERNIDADE É SUA</p><h1 id="ending-title">JOGO LIVRE? (LEADERBOARD)</h1><p>A jornada foi concluída. Seu culto pode continuar.<br>Expanda sua criação e enfrente novamente os guardiões para superar seus recordes.</p><details class="ending-records"><summary>Leaderboard local · seus melhores tempos</summary><p>Recordes deste save. Ranking online ainda indisponível.</p><ol>${COMBAT_BOSSES.map(boss => {
      const time = this.gs.getBossBestTimeSec(boss.id);
      return `<li><span>${boss.name}</span><strong>${time === undefined ? 'Sem registro' : `${time.toFixed(1)} s`}</strong></li>`;
    }).join('')}</ol><p>Fé acumulada: ${formatNumber(this.gs.totalFaithAccumulated)} · Ascensões: ${this.gs.gnoseResets}</p></details>`;
    this.button(actions, 'Sim, continuar em jogo livre', () => {
      this.gs.campaignEnding = 'freeplay';
      this.save();
      this.close();
    });
    this.button(actions, 'Rever ritual', () => this.startRitual());
    this.button(actions, 'Agora não', () => this.close());
    actions.querySelector('button')?.focus({ preventScroll: true });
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
