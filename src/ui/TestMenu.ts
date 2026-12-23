import '../styles/test-menu.css';
import { formatNumber } from '../systems/numberFormat.js';
import { INCARNATION_STAGES } from '../config/incarnation.js';
import { COMBAT_BOSSES, GNOSE_BOSSES } from '../config/bosses.js';
import { GNOSE_UPGRADES, PROGRESSION_REVISION } from '../config/gnose.js';
import { rollChaosHeraldBuffs } from '../config/heralds.js';
import type { BenchmarkWorkerMessage } from '../benchmark/types.js';
import { formatHtmlReport } from '../benchmark/reporters.js';
import { SaveSystem, isValidSaveData, type SaveData } from '../systems/saveSystem.js';
import { completeBossBattle } from '../systems/bossCombat.js';
import { icon } from './icons.js';

export type TestResourceKey = 'faith' | 'fervor' | 'relics' | 'gnose' | 'followers';

export interface DevSaveProfile {
  id: string;
  label: string;
  description: string;
  buildSave: (nowMs?: number) => SaveData;
}

export const DEV_SAVE_PROFILES: readonly DevSaveProfile[] = [
  {
    id: 'gnose-unlocked',
    label: 'Gnose Recém-Liberada',
    description: 'Selo da Gnose recém-aberto · 1,4e15 Fé · 0 Ascensões · +1 Gnose ao ascender',
    buildSave: (nowMs: number = Date.now()): SaveData => ({
      version: SaveSystem.CURRENT_VERSION,
      progressionRevision: PROGRESSION_REVISION,
      timestamp: nowMs,
      stats: {
        campaignEnding: 'pending',
        faithPoints: 1.4e15,
        totalFaithAccumulated: 2.8e15,
        totalClicks: 10150,
        gameStartedAtMs: Math.max(1, nowMs - 3600 * 1000),
        fervorPoints: 1.45e12,
        fervorPeakThisRun: 1.55e12,
        relicPeakThisRun: 16200,
        totalFervorGenerated: 1.55e13,
        incarnationStage: 3,
        relicPoints: 3850,
        totalRelicsGenerated: 58000,
        bestRelicsToGet: 1558,
        incarnationBoostTimer: 0,
        hasSeenIntro: true,
        seenCardTutorials: [
          'guidance-settings',
          'board-arrange',
          'card-unlocks',
          'card-incarnation',
          'card-fervor',
          'card-relics',
          'card-gnose'
        ],
        hideGuidance: false,
        showHotkeys: true,
        bulkFervorEnabled: false,
        bulkRelicsEnabled: false,
        nerdsEnabled: false
      },
      followers: [{ id: 'f_devotee', count: 388 }],
      fervorUpgrades: [
        { id: 'fu_prod', level: 42 },
        { id: 'fu_effect', level: 34 },
        { id: 'fu_click', level: 70 },
        { id: 'fu_followers', level: 54 },
        { id: 'fu_synergy', level: 24 },
        { id: 'fu_relics', level: 7 }
      ],
      relicUpgrades: [
        { id: 'relic_cornucopia', level: 20 },
        { id: 'relic_torch', level: 20 },
        { id: 'relic_phoenix', level: 1 },
        { id: 'relic_caduceus', level: 5 },
        { id: 'relic_draupnir', level: 1 },
        { id: 'relic_ark', level: 2 }
      ],
      unlocks: [
        'unlock_incarnation',
        'unlock_fervor_upgrades',
        'unlock_relics',
        'unlock_gnose'
      ],
      achievements: [
        'ach_click_1',
        'ach_click_25',
        'ach_click_250',
        'ach_click_1000',
        'ach_click_5000',
        'ach_click_10000',
        'ach_f_1',
        'ach_f_10',
        'ach_f_100',
        'ach_faith_77',
        'ach_faith_7777',
        'ach_faith_777777',
        'ach_faith_7m',
        'ach_faith_7b',
        'ach_faith_7t',
        'ach_fps_77',
        'ach_fps_7777',
        'ach_fps_777777',
        'ach_fps_7m',
        'ach_fps_7b',
        'ach_fps_7t'
      ],
      gnose: {
        gnosePoints: 0,
        totalGnoseEarned: 0,
        gnoseResets: 0,
        unlockedUpgrades: [],
        defeatedBosses: [],
        bestBossTimesSec: {},
        bossCurseTimerSec: 0,
        automationAccumulatorSec: 0,
        sphereAutoAccumulatorSec: 0,
        confirmReset: true,
        autoFollowersEnabled: true,
        autoFervorEnabled: true,
        autoRelicsEnabled: true,
        autoRelicUpgradesEnabled: true
      }
    })
  }
];

export function parseResourceInput(raw: string): number {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return NaN;

  // Suporta sufixos K, M, B, T, Q (ex: 100k, 1.5M, 2B)
  const suffixMatch = cleaned.match(/^([+-]?\d+(?:[.,]\d+)?)\s*([kmbtq])$/i);
  if (suffixMatch) {
    const base = Number(suffixMatch[1].replace(',', '.'));
    const suffix = suffixMatch[2].toLowerCase();
    const mults: Record<string, number> = {
      k: 1e3,
      m: 1e6,
      b: 1e9,
      t: 1e12,
      q: 1e15
    };
    return base * (mults[suffix] ?? 1);
  }

  // Suporta separador de milhar em pt-BR (ex: 100.000 ou 1.000.000)
  if (/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(cleaned)) {
    const normalized = cleaned.replace(/\./g, '').replace(',', '.');
    return Number(normalized);
  }

  // Número padrão ou notação científica (ex: 100000, 1e15, 2,5e10)
  return Number(cleaned.replace(',', '.'));
}

export class TestMenu {
  private game: any;
  private currentSpeed: number = 1;
  private isOpen: boolean = false;
  private overlayEl: HTMLElement | null = null;
  private launcherBtn: HTMLElement | null = null;
  private speedLabelEl: HTMLElement | null = null;
  private speedButtons: Map<number, HTMLButtonElement> = new Map();

  constructor(game: any) {
    this.game = game;
    this.initDOM();
    this.setupEvents();
  }

  public getCurrentSpeed(): number {
    return this.currentSpeed;
  }

  public setSpeed(speed: number): void {
    this.currentSpeed = speed;

    // Apply to GameLoop
    if (this.game.gameLoop) {
      this.game.gameLoop.setSpeedMultiplier(speed);
    }

    // Apply to FollowersArena
    if (this.game.followersTab?.arena) {
      this.game.followersTab.arena.setSpeedMultiplier(speed);
    }

    // Apply to BossBattleModal
    if (this.game.gnoseTab?.bossBattleModal) {
      this.game.gnoseTab.bossBattleModal.setSpeedMultiplier(speed);
    }

    // Update UI highlights
    this.speedButtons.forEach((btn, s) => {
      if (s === speed) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    if (this.speedLabelEl) {
      this.speedLabelEl.textContent = `${formatNumber(speed)}x`;
      if (speed === 0) {
        this.speedLabelEl.style.color = '#ef4444';
      } else if (speed > 1) {
        this.speedLabelEl.style.color = '#f59e0b';
      } else {
        this.speedLabelEl.style.color = '#10b981';
      }
    }

    // Update floating launcher badge
    if (this.launcherBtn) {
      const badge = this.launcherBtn.querySelector('.test-launcher-badge');
      if (badge) {
        badge.textContent = `${formatNumber(speed)}x`;
      }
    }
  }

  public toggle(): void {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  public open(): void {
    this.isOpen = true;
    if (this.overlayEl) {
      this.overlayEl.classList.add('visible');
    }
  }

  public close(): void {
    this.isOpen = false;
    if (this.overlayEl) {
      this.overlayEl.classList.remove('visible');
    }
  }

  private initDOM(): void {
    // 1. Create floating launcher button
    const launcher = document.createElement('button');
    launcher.id = 'test-menu-launcher';
    launcher.className = 'test-menu-launcher';
    launcher.type = 'button';
    launcher.setAttribute('aria-label', 'Abrir menu de desenvolvimento');
    launcher.title = 'Menu de desenvolvimento';
    launcher.innerHTML = `<span class="test-launcher-icon">${icon('gear')}</span> <span>DEV</span> <span class="test-launcher-badge">1x</span>`;
    launcher.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggle();
    });
    document.body.appendChild(launcher);
    this.launcherBtn = launcher;

    // 2. Create Modal / Overlay
    const overlay = document.createElement('div');
    overlay.id = 'test-menu-overlay';
    overlay.className = 'test-menu-overlay';
    overlay.innerHTML = `
      <div class="test-menu-modal" role="dialog" aria-modal="true" aria-label="Menu de Testes">
        <div class="test-menu-header">
          <div class="test-menu-title-group">
            <span class="test-menu-icon">${icon('gear')}</span>
            <h2 class="test-menu-title">PAINEL DE TESTES DO CULTO</h2>
          </div>
          <button id="test-menu-close-btn" class="test-menu-close-btn" aria-label="Fechar">✕</button>
        </div>

        <div class="test-menu-body">
          <!-- SEÇÃO 1: VELOCIDADE -->
          <div class="test-section">
            <div class="test-section-header">
              <span class="test-section-title">⏱️ MODIFICADORES DE VELOCIDADE</span>
              <span id="test-current-speed-label" class="test-current-speed-tag">1x</span>
            </div>
            <div class="test-speed-grid">
              <button class="test-btn test-speed-btn" data-speed="0">Pausar (0x)</button>
              <button class="test-btn test-speed-btn active" data-speed="1">1x Normal</button>
              <button class="test-btn test-speed-btn" data-speed="2">2x</button>
              <button class="test-btn test-speed-btn" data-speed="5">5x</button>
              <button class="test-btn test-speed-btn" data-speed="10">10x</button>
              <button class="test-btn test-speed-btn test-speed-max" data-speed="100">100x</button>
            </div>
          </div>

          <!-- SEÇÃO 2: CONCESSÃO DE RECURSOS POR INPUT -->
          <div class="test-section">
            <div class="test-section-header">
              <span class="test-section-title">${icon('gem')} CONCESSÃO DE RECURSOS</span>
              <span class="test-section-subtitle">Notação científica: 1e5, 2.5e6, 1e15</span>
            </div>
            <div class="test-resource-list">
              <div class="test-resource-row">
                <label class="test-resource-label" for="test-input-faith">${icon('star')} <span>Fé</span></label>
                <input id="test-input-faith" type="text" inputmode="text" class="test-resource-input" data-resource-input="faith" value="1e5" placeholder="Valor de Fé..." />
                <button type="button" class="test-btn test-resource-btn" data-resource-add="faith">+ Adicionar</button>
                <button type="button" class="test-btn test-resource-set-btn" data-resource-set="faith">Definir</button>
              </div>
              <div class="test-resource-row">
                <label class="test-resource-label" for="test-input-fervor">${icon('fervor')} <span>Fervor</span></label>
                <input id="test-input-fervor" type="text" inputmode="text" class="test-resource-input" data-resource-input="fervor" value="1e4" placeholder="Valor de Fervor..." />
                <button type="button" class="test-btn test-resource-btn" data-resource-add="fervor">+ Adicionar</button>
                <button type="button" class="test-btn test-resource-set-btn" data-resource-set="fervor">Definir</button>
              </div>
              <div class="test-resource-row">
                <label class="test-resource-label" for="test-input-relics">${icon('gem')} <span>Relíquias</span></label>
                <input id="test-input-relics" type="text" inputmode="text" class="test-resource-input" data-resource-input="relics" value="100" placeholder="Valor de Relíquias..." />
                <button type="button" class="test-btn test-resource-btn" data-resource-add="relics">+ Adicionar</button>
                <button type="button" class="test-btn test-resource-set-btn" data-resource-set="relics">Definir</button>
              </div>
              <div class="test-resource-row">
                <label class="test-resource-label" for="test-input-gnose">${icon('gnose')} <span>Gnose</span></label>
                <input id="test-input-gnose" type="text" inputmode="text" class="test-resource-input" data-resource-input="gnose" value="10" placeholder="Valor de Gnose..." />
                <button type="button" class="test-btn test-resource-btn" data-resource-add="gnose">+ Adicionar</button>
                <button type="button" class="test-btn test-resource-set-btn" data-resource-set="gnose">Definir</button>
              </div>
              <div class="test-resource-row">
                <label class="test-resource-label" for="test-input-followers">${icon('followers')} <span>Fiéis</span></label>
                <input id="test-input-followers" type="text" inputmode="text" class="test-resource-input" data-resource-input="followers" value="10" placeholder="Qtd. de Fiéis..." />
                <button type="button" class="test-btn test-resource-btn" data-resource-add="followers">+ Adicionar</button>
                <button type="button" class="test-btn test-resource-set-btn" data-resource-set="followers">Definir</button>
              </div>
            </div>
          </div>

          <!-- SEÇÃO 3: MECÂNICAS & ESTADO -->
          <div class="test-section">
            <div class="test-section-header">
              <span class="test-section-title">${icon('orb')} ESTADO & PROGRESSÃO</span>
            </div>
            <div class="test-grid">
              <button class="test-btn test-action-btn test-highlight" data-action="unlock-all">Desbloquear Todas as Mecânicas</button>
              <button class="test-btn test-action-btn test-highlight" data-action="advance-incarnation">Evoluir Encarnação (+1)</button>
              <button class="test-btn test-action-btn" data-action="trigger-miracle">Disparar Pedido de Milagre</button>
              <button type="button" class="test-btn test-action-btn" data-action="practice-demiurge">Testar combate do Demiurgo</button>
              <button class="test-btn test-action-btn test-danger" data-action="reset-progress">Resetar Todo o Progresso</button>
            </div>
          </div>

          <!-- SEÇÃO 4: PERFIS DE SAVE -->
          <div class="test-section">
            <div class="test-section-header">
              <span class="test-section-title">${icon('scroll')} PERFIS DE SAVE</span>
              <span class="test-section-subtitle">Substitui o save atual por um estado pronto para teste.</span>
            </div>
            <div class="test-profile-list">
              ${DEV_SAVE_PROFILES.map(profile => `
                <button type="button" class="test-btn test-action-btn test-highlight test-profile-btn" data-action="profile-${profile.id}">
                  <span class="test-profile-name">${icon('gnose')} ${profile.label}</span>
                  <span class="test-profile-desc">${profile.description}</span>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- SEÇÃO 4: BENCHMARK ANALÍTICO DEFINITIVO -->
          <div class="test-section">
            <div class="test-section-header">
              <span class="test-section-title">${icon('orb')} VITÓRIAS CONTRA BOSSES</span>
              <span class="test-section-subtitle">Concede a vitória e libera as recompensas, sem requisitos.</span>
            </div>
            <div class="test-grid">
              ${GNOSE_BOSSES.map(boss => `
                <button type="button" class="test-btn test-action-btn test-highlight" data-action="defeat-${boss.id}">Vencer ${boss.name}</button>
              `).join('')}
            </div>
          </div>

          <!-- SEÇÃO 4B: PROVAÇÃO DO PLEROMA & ARAUTOS (FASE 1) -->
          <div class="test-section">
            <div class="test-section-header">
              <span class="test-section-title">${icon('crown')} PROVAÇÃO DO PLEROMA & ARAUTOS</span>
              <span class="test-section-subtitle">Atalhos para testar Boss Rush 5-em-1 e os 5 Arautos do Culto.</span>
            </div>
            <div class="test-grid">
              <button type="button" class="test-btn test-action-btn test-highlight" data-action="unlock-post-demiurge">Desbloquear Pós-Demiurgo</button>
              <button type="button" class="test-btn test-action-btn test-highlight" data-action="start-boss-rush">Iniciar Boss Rush (5 Chefes)</button>
              <button type="button" class="test-btn test-action-btn test-highlight" data-action="win-boss-rush">Vencer Boss Rush</button>
              <button type="button" class="test-btn test-action-btn test-highlight" data-action="open-herald-modal">Abrir Modal Arauto (18 Aparos)</button>
              <button type="button" class="test-btn test-action-btn" data-action="add-10-miracles">+10 Milagres (Odin)</button>
              <button type="button" class="test-btn test-action-btn" data-action="enthrone-anubis-active">Arauto: Anúbis (Ativa)</button>
              <button type="button" class="test-btn test-action-btn" data-action="enthrone-anubis-passive">Arauto: Anúbis (Passiva)</button>
              <button type="button" class="test-btn test-action-btn" data-action="enthrone-hades">Arauto: Hades</button>
              <button type="button" class="test-btn test-action-btn" data-action="enthrone-odin">Arauto: Odin (18 Aparos)</button>
              <button type="button" class="test-btn test-action-btn" data-action="enthrone-chaos">Arauto: Caos (Sortear)</button>
              <button type="button" class="test-btn test-action-btn" data-action="enthrone-demiurge">Arauto: Demiurgo (0× Fiéis → Fé)</button>
              <button type="button" class="test-btn test-action-btn test-danger" data-action="clear-herald">Limpar Arauto</button>
            </div>
          </div>

          <div class="test-section">
            <div class="test-section-header">
              <span class="test-section-title">${icon('chart')} SIMULAÇÃO DE PROGRESSÃO</span>
            </div>
            <div class="test-grid">
              <button id="run-benchmark-btn" class="test-btn test-action-btn test-highlight" data-action="run-progression-benchmark" style="grid-column: 1 / -1; background: linear-gradient(135deg, #b45309, #d97706); color: #fff; font-weight: bold; padding: 10px;">
                ${icon('bolt')} Simular progressão
              </button>
            </div>
            <div id="benchmark-results-container" style="display: none; margin-top: 10px; max-height: 280px; overflow-y: auto; background: rgba(0,0,0,0.5); padding: 10px; border: 1px solid #d97706; border-radius: 6px;"></div>
          </div>
        </div>

        <div class="test-menu-footer">
          <span>Atalho de Teclado: <strong>[F2]</strong></span>
          <span class="test-menu-hint">Modificadores aceleram simulação, acúmulos e animações.</span>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);
    this.overlayEl = overlay;
    this.speedLabelEl = overlay.querySelector('#test-current-speed-label');

    // Cache speed buttons
    const speedBtns = overlay.querySelectorAll<HTMLButtonElement>('.test-speed-btn');
    speedBtns.forEach((btn) => {
      const spd = Number(btn.getAttribute('data-speed'));
      this.speedButtons.set(spd, btn);
      btn.addEventListener('click', () => {
        this.setSpeed(spd);
      });
    });

    // Close button
    const closeBtn = overlay.querySelector('#test-menu-close-btn');
    closeBtn?.addEventListener('click', () => {
      this.close();
    });

    // Close when clicking outside modal
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        this.close();
      }
    });

    // Resource input actions (+ Adicionar / Definir / Enter)
    const addBtns = overlay.querySelectorAll<HTMLButtonElement>('[data-resource-add]');
    addBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = btn.getAttribute('data-resource-add') as TestResourceKey | null;
        if (res) {
          this.applyResourceInput(res, 'add');
        }
      });
    });

    const setBtns = overlay.querySelectorAll<HTMLButtonElement>('[data-resource-set]');
    setBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = btn.getAttribute('data-resource-set') as TestResourceKey | null;
        if (res) {
          this.applyResourceInput(res, 'set');
        }
      });
    });

    const resourceInputs = overlay.querySelectorAll<HTMLInputElement>('[data-resource-input]');
    resourceInputs.forEach((input) => {
      input.addEventListener('keydown', (e: KeyboardEvent) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const res = input.getAttribute('data-resource-input') as TestResourceKey | null;
          if (res) {
            this.applyResourceInput(res, 'add');
          }
        }
      });
    });

    // Action buttons
    const actionBtns = overlay.querySelectorAll<HTMLButtonElement>('.test-action-btn');
    actionBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const action = btn.getAttribute('data-action');
        if (action) {
          this.executeAction(action);
        }
      });
    });
  }

  private applyResourceInput(resource: TestResourceKey, mode: 'add' | 'set'): void {
    const gs = this.game.gameState;
    if (!gs || !this.overlayEl) return;

    const input = this.overlayEl.querySelector<HTMLInputElement>(`[data-resource-input="${resource}"]`);
    if (!input) return;

    const amount = parseResourceInput(input.value);
    if (!Number.isFinite(amount)) {
      input.classList.add('input-error');
      setTimeout(() => input.classList.remove('input-error'), 400);
      return;
    }

    switch (resource) {
      case 'faith': {
        if (mode === 'add') {
          gs.faithPoints = Math.max(0, gs.faithPoints + amount);
          if (amount > 0) {
            gs.totalFaithAccumulated += amount;
          }
        } else {
          gs.faithPoints = Math.max(0, amount);
          gs.totalFaithAccumulated = Math.max(gs.totalFaithAccumulated, gs.faithPoints);
        }
        break;
      }
      case 'fervor': {
        if (mode === 'add') {
          if (amount >= 0) {
            gs.addFervor(amount);
          } else {
            gs.fervorPoints = Math.max(0, gs.fervorPoints + amount);
          }
        } else {
          gs.fervorPoints = Math.max(0, amount);
          gs.totalFervorGenerated = Math.max(gs.totalFervorGenerated, gs.fervorPoints);
          gs.fervorPeakThisRun = Math.max(gs.fervorPeakThisRun, gs.fervorPoints);
        }
        break;
      }
      case 'relics': {
        if (mode === 'add') {
          if (amount >= 0) {
            gs.addRelics(amount);
          } else {
            gs.relicPoints = Math.max(0, gs.relicPoints + amount);
          }
        } else {
          gs.relicPoints = Math.max(0, amount);
          gs.totalRelicsGenerated = Math.max(gs.totalRelicsGenerated, gs.relicPoints);
          gs.relicPeakThisRun = Math.max(gs.relicPeakThisRun, gs.relicPoints);
        }
        break;
      }
      case 'gnose': {
        if (mode === 'add') {
          gs.gnosePoints = Math.max(0, gs.gnosePoints + amount);
          if (amount > 0) {
            gs.totalGnoseEarned += amount;
          }
        } else {
          gs.gnosePoints = Math.max(0, amount);
          gs.totalGnoseEarned = Math.max(gs.totalGnoseEarned, gs.gnosePoints);
        }
        break;
      }
      case 'followers': {
        const count = Math.floor(amount);
        if (gs.followers && gs.followers[0]) {
          if (mode === 'add') {
            gs.followers[0].count = Math.max(0, gs.followers[0].count + count);
            if (count > 0) {
              this.game.followersTab?.arena?.onFollowersAdded(count);
            }
          } else {
            const nextCount = Math.max(0, count);
            const diff = nextCount - gs.followers[0].count;
            gs.followers[0].count = nextCount;
            if (diff > 0) {
              this.game.followersTab?.arena?.onFollowersAdded(diff);
            }
          }
        }
        break;
      }
    }

    this.game.refreshAllUI?.();
  }

  private setupEvents(): void {
    window.addEventListener('keydown', (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA');

      if (!isInput) {
        if (e.key === 'F2') {
          e.preventDefault();
          this.toggle();
        } else if (e.key === 'Escape' && this.isOpen) {
          e.preventDefault();
          this.close();
        }
      } else if (e.key === 'Escape' && this.isOpen) {
        e.preventDefault();
        target.blur();
      }
    });
  }

  private applySaveProfile(profile: DevSaveProfile): void {
    const gs = this.game.gameState;
    if (!gs) return;

    const save = profile.buildSave();
    if (!isValidSaveData(save)) {
      throw new Error(`Perfil de save inválido: ${profile.id}`);
    }

    gs.applySaveData(save);
    gs.checkAchievements();
    SaveSystem.save(gs.buildSaveData());

    this.game.followersTab?.syncFollowerCount(gs.getTotalFollowersCount());
    this.game.sphere?.syncProgress();
    this.game.refreshAllUI?.();

    if (document.body.classList.contains('is-playing')) {
      this.game.board?.setCardCollapsed('card-gnose', false);
      this.game.board?.centerOnCard('card-gnose', true);
    }

    this.game.notifications?.showCustomPopup(
      'Perfil de Save Aplicado',
      `${profile.label}: ${profile.description}`,
      'gnose',
      'MENU DEV'
    );
    this.close();
  }

  private executeAction(action: string): void {
    const gs = this.game.gameState;
    if (!gs) return;

    const profile = DEV_SAVE_PROFILES.find(p => action === `profile-${p.id}`);
    if (profile) {
      this.applySaveProfile(profile);
      return;
    }

    const boss = GNOSE_BOSSES.find(boss => action === `defeat-${boss.id}`);
    if (boss) {
      gs.defeatBossForTesting(boss.id);
      this.game.refreshAllUI?.();
      return;
    }

    switch (action) {
      case 'practice-demiurge':
        if (
          document.body.classList.contains('is-playing') &&
          this.game.gnoseTab?.bossBattleModal.openForBoss('boss_demiurge', { isPractice: true })
        ) {
          this.setSpeed(1);
          this.close();
        } else {
          this.game.notifications?.showCustomPopup(
            'Treino indisponível',
            'O treino requer um culto ativo e nenhuma batalha em andamento.',
            'warning',
            'MENU DEV'
          );
        }
        break;
      case 'run-progression-benchmark': {
        const container = this.overlayEl?.querySelector<HTMLElement>('#benchmark-results-container');
        const btn = this.overlayEl?.querySelector<HTMLButtonElement>('#run-benchmark-btn');
        if (container) {
          container.style.display = 'block';
          container.innerHTML = `<div style="color: #fbbf24; text-align: center; padding: 12px;">${icon('hourglass')} Preparando simulação...</div>`;
          if (btn) btn.disabled = true;

          try {
            // Numerical reference simulations run off the main thread so the game keeps responding.
            const worker = new Worker(new URL('../benchmark/benchmark.worker.ts', import.meta.url), { type: 'module' });
            const finish = () => {
              worker.terminate();
              if (btn) btn.disabled = false;
            };
            worker.onmessage = (event: MessageEvent<BenchmarkWorkerMessage>) => {
              const message = event.data;
              if (message.kind === 'progress') {
                const names = { active: 'Ativo', casual: 'Casual', afk: 'AFK' };
                container.textContent = `Simulando ${names[message.profile]}...`;
              } else {
                if (message.kind === 'done') container.innerHTML = formatHtmlReport(message.report);
                else container.textContent = `Erro ao rodar benchmark: ${message.message}`;
                finish();
              }
            };
            worker.onerror = (event) => {
              container.textContent = `Erro ao rodar benchmark: ${event.message}`;
              finish();
            };
            worker.postMessage({});
          } catch (error) {
            container.textContent = `Erro ao iniciar benchmark: ${String(error)}`;
            if (btn) btn.disabled = false;
          }
        }
        return;
      }
      case 'unlock-all':
        if (gs.unlocks) {
          gs.unlocks.forEach((u: any) => {
            u.unlocked = true;
          });
        }
        break;
      case 'advance-incarnation':
        if (gs.incarnationStage < INCARNATION_STAGES.length) {
          gs.incarnationStage++;
          this.game.incarnationTab?.altar?.evolveToStage(gs.incarnationStage);
        }
        break;
      case 'trigger-miracle':
        this.game.followersTab?.triggerMiraclePlea();
        break;
      case 'unlock-post-demiurge': {
        if (gs.unlocks) {
          gs.unlocks.forEach((u: any) => {
            u.unlocked = true;
          });
        }
        GNOSE_UPGRADES.forEach((u) => gs.unlockedGnoseUpgrades.add(u.id));
        COMBAT_BOSSES.forEach((b) => gs.defeatedBosses.add(b.id));
        gs.totalGnoseEarned = Math.max(gs.totalGnoseEarned, 600_000);
        gs.gnosePoints = Math.max(gs.gnosePoints, 100_000);
        gs.faithPoints = Math.max(gs.faithPoints, 1e24);
        gs.totalFaithAccumulated = Math.max(gs.totalFaithAccumulated, 1e24);
        gs.fervorPoints = Math.max(gs.fervorPoints, 1e18);
        gs.relicPoints = Math.max(gs.relicPoints, 1e12);
        if (gs.followers?.[0]) {
          gs.followers[0].count = Math.max(gs.followers[0].count, 300);
          this.game.followersTab?.syncFollowerCount(gs.getTotalFollowersCount());
        }
        gs.incarnationStage = INCARNATION_STAGES.length;
        gs.demiurge.phase = 'defeated';
        gs.campaignEnding = 'freeplay';
        gs.bossCurseStacks = 0;
        gs.bossCurseBossId = null;
        SaveSystem.save(gs.buildSaveData());
        this.game.gnoseTab?.renderTree?.();
        this.game.notifications?.showCustomPopup(
          'Pós-Demiurgo Liberado',
          'Todos os nós, chefes e o modo Provação do Pleroma estão prontos para teste.',
          'crown',
          'MENU DEV'
        );
        break;
      }
      case 'start-boss-rush':
        if (
          document.body.classList.contains('is-playing') &&
          this.game.gnoseTab?.bossBattleModal.openBossRush()
        ) {
          this.setSpeed(1);
          this.close();
          return;
        }
        this.game.notifications?.showCustomPopup(
          'Provação indisponível',
          'Desbloqueie Pós-Demiurgo primeiro e certifique-se de que não há batalha ativa.',
          'warning',
          'MENU DEV'
        );
        return;
      case 'win-boss-rush': {
        if (!gs.isCampaignComplete()) {
          if (gs.unlocks) {
            gs.unlocks.forEach((u: any) => {
              u.unlocked = true;
            });
          }
          GNOSE_UPGRADES.forEach((u) => gs.unlockedGnoseUpgrades.add(u.id));
          COMBAT_BOSSES.forEach((b) => gs.defeatedBosses.add(b.id));
          gs.totalGnoseEarned = Math.max(gs.totalGnoseEarned, 600_000);
          gs.incarnationStage = INCARNATION_STAGES.length;
          gs.demiurge.phase = 'defeated';
          gs.campaignEnding = 'freeplay';
        }

        const finalIdx = COMBAT_BOSSES.length - 1;
        const finalBoss = COMBAT_BOSSES[finalIdx];
        if (!gs.activeBossBattle || !gs.activeBossBattle.isBossRush) {
          gs.activeBossBattle = {
            bossId: finalBoss.id,
            bossHp: 0,
            bossMaxHp: finalBoss.maxHp,
            altarIntegrity: 100,
            maxAltarIntegrity: 100,
            riftSpawnTimerSec: finalBoss.riftIntervalSec,
            activeRifts: [],
            riftsShattered: 42,
            riftsMissed: 0,
            combatStarted: true,
            phase: 3,
            comboStreak: 42,
            activeMiracle: null,
            miracleSpawnTimerSec: 11,
            highestPhaseShocked: 3,
            isRematch: true,
            isPractice: false,
            elapsedCombatSec: 18.5,
            attackWaveCounter: 0,
            isBossRush: true,
            rushIndex: finalIdx,
            rushTotalElapsedSec: 95.5,
            rushTotalParries: 42,
          };
        } else {
          const battle = gs.activeBossBattle;
          const parries = Math.max(42, battle.rushTotalParries ?? battle.riftsShattered);
          battle.bossId = finalBoss.id;
          battle.bossHp = 0;
          battle.bossMaxHp = finalBoss.maxHp;
          battle.rushIndex = finalIdx;
          battle.rushTotalParries = parries;
          battle.riftsShattered = parries;
          if ((battle.rushTotalElapsedSec ?? 0) + (battle.elapsedCombatSec ?? 0) <= 0) {
            battle.rushTotalElapsedSec = 95.5;
            battle.elapsedCombatSec = 18.5;
          }
        }

        this.close();
        completeBossBattle(gs, true);
        SaveSystem.save(gs.buildSaveData());
        this.game.gnoseTab?.renderTree?.();
        this.game.refreshAllUI?.();
        return;
      }
      case 'open-herald-modal':
        gs.pendingHeraldEntitle = { parries: 18, durationSec: 92.4 };
        this.game.gnoseTab?.renderTree?.();
        this.game.refreshAllUI?.();
        this.close();
        this.game.gnoseTab?.heraldModal?.open();
        return;
      case 'add-10-miracles':
        for (let i = 0; i < 10; i++) {
          gs.recordMiracleCollected();
        }
        break;
      case 'enthrone-anubis-active':
        gs.enthroneHerald({ id: 'anubis', stance: 'active' }, { forceDev: true });
        this.game.gnoseTab?.renderTree?.();
        break;
      case 'enthrone-anubis-passive':
        gs.enthroneHerald({ id: 'anubis', stance: 'passive' }, { forceDev: true });
        this.game.gnoseTab?.renderTree?.();
        break;
      case 'enthrone-hades':
        gs.enthroneHerald({ id: 'hades' }, { forceDev: true });
        this.game.gnoseTab?.renderTree?.();
        break;
      case 'enthrone-odin':
        gs.enthroneHerald({ id: 'odin', lockedParries: 18 }, { forceDev: true });
        this.game.gnoseTab?.renderTree?.();
        break;
      case 'enthrone-chaos':
        gs.enthroneHerald({ id: 'chaos', rolls: rollChaosHeraldBuffs() }, { forceDev: true });
        this.game.gnoseTab?.renderTree?.();
        break;
      case 'enthrone-demiurge':
        gs.enthroneHerald(
          { id: 'demiurge', drained: 'followers', buffed: 'faith' },
          { forceDev: true }
        );
        this.game.gnoseTab?.renderTree?.();
        break;
      case 'clear-herald':
        gs.clearActiveHerald();
        this.game.gnoseTab?.renderTree?.();
        break;
      case 'reset-progress':
        if (confirm('Deseja realmente resetar todos os dados de progresso e save?')) {
          this.game.isResetting = true;
          SaveSystem.resetSave();
          localStorage.clear();
          window.location.reload();
        }
        return;
    }

    this.game.refreshAllUI?.();
  }
}
