import { GameStateManager } from '../../src/core/GameState.ts';
import { GNOSE_UPGRADES } from '../../src/config/gnose.ts';
import { DEV_SAVE_PROFILES } from '../../src/ui/TestMenu.ts';

function centro(doc, seletor) {
  const el = typeof seletor === 'string' ? doc.querySelector(seletor) : seletor;
  if (!el) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return { x: r.left + r.width / 2, y: r.top + r.height / 2, el };
}

function clicarVisual(ctx, seletor) {
  const pt = centro(ctx.doc, seletor);
  if (pt) ctx.quadros.registrarCliqueVisual(pt.x, pt.y, ctx.tSec);
  return pt;
}

export const cenasAnuncio = [
  // =========================================================================
  // 01A · A CENTELHA (00.0s – 02.2s · 66 frames @ 30fps)
  // =========================================================================
  {
    id: '01a-centelha',
    nome: 'A Centelha (1 Fé)',
    segundos: 2.2,
    card: 'card-altar-sphere',
    placas: [
      {
        inicio: 0,
        fim: 2.2,
        kicker: '✦ O DESPERTAR',
        title: 'Tudo Começa com 1 de Fé',
        subHtml: 'Toque a Esfera para despertar um <strong>deus esquecido</strong>.',
      },
    ],
    acoes: [
      [0.32, (ctx) => { clicarVisual(ctx, '#divine-sphere-btn'); ctx.jogo.sphere.onSphereClicked(); }],
      [0.92, (ctx) => { clicarVisual(ctx, '#divine-sphere-btn'); ctx.jogo.sphere.onSphereClicked(); }],
      [1.52, (ctx) => { clicarVisual(ctx, '#divine-sphere-btn'); ctx.jogo.sphere.onSphereClicked(); }],
    ],
  },

  // =========================================================================
  // 01B · SALTO DE ESCALA (02.2s – 04.5s · 69 frames @ 30fps)
  // Match-cut direto de 1 Fé para 90,3Q Fé + visão aberta do santuário astral
  // =========================================================================
  {
    id: '01b-escala',
    nome: 'Salto Exponencial (Quatrilhões)',
    segundos: 2.3,
    card: 'card-altar-sphere',
    limparPopupsIniciais: true,
    placas: [
      {
        inicio: 0,
        fim: 2.3,
        kicker: '✦ ESCALA INCREMENTAL',
        title: 'De 1 Fé aos Quatrilhões — e Além',
        subHtml: '<strong>5 moedas conectadas</strong> crescendo em progressão exponencial.',
      },
    ],
    acoes: [
      [0.25, (ctx) => { clicarVisual(ctx, '#divine-sphere-btn'); ctx.jogo.sphere.onSphereClicked(); }],
      // Afastamento suave revelando os raios de constelação e altares vizinhos
      ...Array.from({ length: 24 }, (_, i) => [
        0.55 + i * 0.045,
        (ctx) => ctx.jogo.board.zoomAtCenter(0.986),
      ]),
      [1.35, (ctx) => { clicarVisual(ctx, '#divine-sphere-btn'); ctx.jogo.sphere.onSphereClicked(); }],
    ],
  },

  // =========================================================================
  // 02 · QUADRO ESCRITO 01 (04.5s – 06.2s · 51 frames @ 30fps)
  // =========================================================================
  {
    id: '02-quadro-sinergia',
    nome: 'Quadro 01 · Santuário de Sinergias',
    segundos: 1.7,
    intertitulo: {
      tone: 'gold',
      kicker: '✦ SANTUÁRIO ASTRAL NAVEGÁVEL ✦',
      headlineHtml: 'Construa um Culto de <em>Sinergias Conectadas</em>',
      subHtml: 'Explore altares vivos com <strong>pan &amp; zoom</strong> onde cada sistema multiplica todos os outros.',
      chips: [
        { icon: 'star', label: 'Fé' },
        { icon: 'followers', label: 'Fiéis Devotos' },
        { icon: 'fervor', label: 'Fervor & Ritos' },
        { icon: 'gem', label: 'Relíquias' },
        { icon: 'gnose', label: 'Gnose' },
      ],
    },
  },

  // =========================================================================
  // 03 · PÁTIO DOS FIÉIS -> PAN NO TABULEIRO -> ENCARNAÇÃO (06.2s – 12.5s · 189 frames)
  // =========================================================================
  {
    id: '03-fieis-encarnacao',
    nome: 'Fiéis, Milagres & Encarnação',
    segundos: 6.3,
    card: 'card-followers',
    limparPopupsIniciais: true,
    placas: [
      {
        inicio: 0,
        fim: 2.95,
        kicker: '✦ CULTO VIVO',
        title: 'Pátio dos Fiéis & Pedidos de Milagre',
        subHtml: 'Converta devotos em massa com <strong>Converter Máximo</strong> e atenda preces.',
      },
      {
        inicio: 2.95,
        fim: 6.3,
        kicker: '✦ CORPO DIVINO',
        title: '5 Avatares & Bênção 2× Fé/s',
        subHtml: 'Evolua a Encarnação até <strong>1e15× Fervor/s</strong> e fortaleça o combate.',
      },
    ],
    iniciar(jogo) {
      jogo.followersTab.arena?.triggerMiraclePlea();
    },
    acoes: [
      [0.75, (ctx) => {
        clicarVisual(ctx, '#followers-walk-canvas');
        ctx.jogo.followersTab.arena?.collectAvailableMiracle();
      }],
      [1.65, (ctx) => {
        clicarVisual(ctx, '#btn-convert-max');
        ctx.jogo.followersTab.buyMaxFollowers();
      }],
      [2.75, (ctx) => {
        // Garante saldo para evoluir de Consagrado -> Ancestral (2,5e11 Fé) ao chegar no altar
        ctx.jogo.gameState.faithPoints = Math.max(ctx.jogo.gameState.faithPoints, 3.6e11);
        ctx.jogo.incarnationTab.updateUI();
        ctx.jogo.board.centerOnCard('card-incarnation', false);
      }],
      [4.10, (ctx) => {
        clicarVisual(ctx, '#incarnation-altar-container');
        ctx.jogo.incarnationTab.handleAltarClick();
      }],
      [5.00, (ctx) => {
        clicarVisual(ctx, '#btn-upgrade-incarnation');
        ctx.jogo.incarnationTab.upgradeIncarnation();
      }],
    ],
  },

  // =========================================================================
  // 04 · 6 RITOS DE FERVOR -> PAN -> TRANSMUTAÇÃO & RELÍQUIAS (12.5s – 19.0s · 195 frames)
  // =========================================================================
  {
    id: '04-fervor-reliquias',
    nome: 'Ritos de Fervor & Opus Magnum',
    segundos: 6.5,
    card: 'card-fervor',
    limparPopupsIniciais: true,
    placas: [
      {
        inicio: 0,
        fim: 3.05,
        kicker: '✦ CHAMA EXPONENCIAL',
        title: '6 Ritos de Fervor Sem Limite de Nível',
        subHtml: 'Gaste Fervor livremente <strong>mantendo a força do pico do ciclo</strong>.',
      },
      {
        inicio: 3.05,
        fim: 6.5,
        kicker: '✦ OPUS MAGNUM',
        title: 'Transmutação & 6 Relíquias Míticas',
        subHtml: 'Converta Fé em Fragmentos e ative <strong>geração passiva contínua</strong>.',
      },
    ],
    acoes: [
      [0.50, (ctx) => {
        const u = ctx.jogo.gameState.fervorUpgrades[0];
        clicarVisual(ctx, `#card-${u.id}`);
        ctx.jogo.fervorTab.buyUpgrade(u, false);
        ctx.jogo.fervorTab.buyUpgrade(u, false);
      }],
      [1.05, (ctx) => {
        const u = ctx.jogo.gameState.fervorUpgrades[1];
        clicarVisual(ctx, `#card-${u.id}`);
        ctx.jogo.fervorTab.buyUpgrade(u, false);
        ctx.jogo.fervorTab.buyUpgrade(u, false);
      }],
      [1.60, (ctx) => {
        const u = ctx.jogo.gameState.fervorUpgrades[3];
        clicarVisual(ctx, `#card-${u.id}`);
        ctx.jogo.fervorTab.buyUpgrade(u, false);
        ctx.jogo.fervorTab.buyUpgrade(u, false);
      }],
      [2.15, (ctx) => {
        const u = ctx.jogo.gameState.fervorUpgrades[4];
        clicarVisual(ctx, `#card-${u.id}`);
        ctx.jogo.fervorTab.buyUpgrade(u, false);
      }],
      [2.85, (ctx) => {
        ctx.jogo.board.centerOnCard('card-relics', false);
      }],
      [4.05, (ctx) => {
        clicarVisual(ctx, '#btn-convert-relics');
        ctx.jogo.relicsTab.convertFaithToRelics();
      }],
      [4.75, (ctx) => {
        const r = ctx.jogo.gameState.relicUpgrades.find((u) => u.id === 'relic_cornucopia');
        if (r) {
          clicarVisual(ctx, '#card-relic_cornucopia');
          ctx.jogo.relicsTab.buyRelicUpgrade(r, false);
        }
      }],
      [5.30, (ctx) => {
        const r = ctx.jogo.gameState.relicUpgrades.find((u) => u.id === 'relic_torch');
        if (r) {
          clicarVisual(ctx, '#card-relic_torch');
          ctx.jogo.relicsTab.buyRelicUpgrade(r, false);
        }
      }],
      [5.85, (ctx) => {
        const r = ctx.jogo.gameState.relicUpgrades.find((u) => u.id === 'relic_phoenix');
        if (r) {
          clicarVisual(ctx, '#card-relic_phoenix');
          ctx.jogo.relicsTab.buyRelicUpgrade(r, false);
        }
      }],
    ],
  },

  // =========================================================================
  // 05 · QUADRO ESCRITO 02 (19.0s – 20.8s · 54 frames @ 30fps)
  // =========================================================================
  {
    id: '05-quadro-gnose',
    nome: 'Quadro 02 · Ascensão & Automação',
    segundos: 1.8,
    intertitulo: {
      tone: 'astral',
      kicker: '✦ ASCENSÃO GNÓSTICA & AUTOMAÇÃO ✦',
      headlineHtml: 'Reinicie o Ciclo. <em>Eternize o Poder.</em>',
      subHtml: 'Assimile a <strong>Árvore Hermética</strong> para automatizar compras, preservar Relíquias e produzir offline.',
      chips: [
        { icon: 'gnose', label: '18 Nós Permanentes' },
        { icon: 'gear', label: '4 Automações' },
        { icon: 'urn', label: 'Cripta Eterna' },
        { icon: 'hourglass', label: '24h Offline' },
      ],
    },
  },

  // =========================================================================
  // 06 · CÂMARA DA GNOSE — ASSIMILAÇÃO AO VIVO & AUTOMAÇÃO (20.8s – 27.5s · 201 frames)
  // =========================================================================
  {
    id: '06-arvore-gnose',
    nome: 'Árvore Hermética & Automações',
    segundos: 6.7,
    card: 'card-gnose',
    limparPopupsIniciais: true,
    placas: [
      {
        inicio: 0,
        fim: 6.7,
        tone: 'astral',
        kicker: '✦ PROGRESSÃO PERMANENTE',
        title: 'Árvore Hermética & Culto Autônomo',
        subHtml: '<strong>Auto-Fiéis, Auto-Ritos, Auto-Selos</strong>, Relíquias preservadas e até 24h offline.',
      },
    ],
    acoes: [
      [0.85, (ctx) => {
        const upg = GNOSE_UPGRADES.find((u) => u.id === 'gn_automation');
        if (upg) {
          clicarVisual(ctx, ctx.jogo.gnoseTab.nodeEls?.get('gn_automation'));
          ctx.jogo.gnoseTab.buyUpgrade(upg);
        }
      }],
      [1.95, (ctx) => {
        const upg = GNOSE_UPGRADES.find((u) => u.id === 'gn_unlimited_relics');
        if (upg) {
          clicarVisual(ctx, ctx.jogo.gnoseTab.nodeEls?.get('gn_unlimited_relics'));
          ctx.jogo.gnoseTab.buyUpgrade(upg);
        }
      }],
      [3.05, (ctx) => {
        const upg = GNOSE_UPGRADES.find((u) => u.id === 'gn_keep_relics');
        if (upg) {
          clicarVisual(ctx, ctx.jogo.gnoseTab.nodeEls?.get('gn_keep_relics'));
          ctx.jogo.gnoseTab.buyUpgrade(upg);
        }
      }],
      [4.15, (ctx) => {
        const upg = GNOSE_UPGRADES.find((u) => u.id === 'gn_ritual_relic_automation');
        if (upg) {
          clicarVisual(ctx, ctx.jogo.gnoseTab.nodeEls?.get('gn_ritual_relic_automation'));
          ctx.jogo.gnoseTab.buyUpgrade(upg);
        }
      }],
      // Leve afastamento final exibindo o tabuleiro vivo e automatizado ao redor da Câmara
      ...Array.from({ length: 18 }, (_, i) => [
        5.05 + i * 0.05,
        (ctx) => ctx.jogo.board.zoomAtCenter(0.989),
      ]),
    ],
  },

  // =========================================================================
  // 07 · QUADRO ESCRITO 03 (27.5s – 29.2s · 51 frames @ 30fps)
  // =========================================================================
  {
    id: '07-quadro-guardioes',
    nome: 'Quadro 03 · O Julgamento dos Deuses',
    segundos: 1.7,
    intertitulo: {
      tone: 'combat',
      kicker: '✦ O JULGAMENTO DOS DEUSES ✦',
      headlineHtml: 'Sua Economia Alimenta a <em>Guerra Divina</em>',
      subHtml: 'Convoque seus Fiéis em círculo, apare golpes mortais e derrube os antigos panteões.',
      chips: [
        { icon: 'scales', label: 'Anúbis' },
        { icon: 'shield', label: 'Hades' },
        { icon: 'eye', label: 'Odin' },
        { icon: 'ouroboros', label: 'Caos Primordial · 10×' },
      ],
    },
  },

  // =========================================================================
  // 08A · DUELO CONTRA ANÚBIS (29.2s – 32.5s · 99 frames @ 30fps)
  // =========================================================================
  {
    id: '08a-duelo-anubis',
    nome: 'Duelo · Balança de Anúbis',
    segundos: 3.3,
    limparPopupsIniciais: true,
    placas: [
      {
        inicio: 0,
        fim: 3.3,
        tone: 'combat',
        kicker: '✦ GUARDIÃO · ANÚBIS',
        title: 'Julgue a Balança das Almas',
        subHtml: 'Sua Gnose define a prontidão; <strong>apare no prato de maior peso</strong>.',
      },
    ],
    iniciar(jogo) {
      const duelo = jogo.gnoseTab.bossBattleModal;
      if (!duelo.openForBoss('boss_anubis')) throw new Error('Falha ao abrir Anúbis');
      duelo.skipProcession();
      jogo.gameState.activeBossBattle.riftSpawnTimerSec = 10;
    },
    acoes: [
      [0.35, (ctx) => { ctx.clicarTrusted('#boss-arena-attack-btn'); }],
      [0.65, (ctx) => { ctx.jogo.gameState.spawnBossRift({ forceSpecial: true }); }],
      [1.85, (ctx) => {
        const battle = ctx.jogo.gameState.activeBossBattle;
        const pesada = [...(battle?.activeRifts ?? [])]
          .filter((r) => r.kind === 'anubis_scales')
          .sort((a, b) => (b.scaleValue ?? 0) - (a.scaleValue ?? 0))[0];
        if (pesada) {
          ctx.clicarTrusted(`button[data-rift-id="${pesada.id}"]`);
        }
      }],
      [2.55, (ctx) => { ctx.clicarTrusted('#boss-arena-attack-btn'); }],
    ],
  },

  // =========================================================================
  // 08B · DUELO CONTRA O CAOS PRIMORDIAL (32.5s – 36.0s · 105 frames @ 30fps)
  // =========================================================================
  {
    id: '08b-duelo-caos',
    nome: 'Duelo · Caos Primordial',
    segundos: 3.5,
    limparPopupsIniciais: true,
    placas: [
      {
        inicio: 0,
        fim: 3.5,
        tone: 'combat',
        kicker: '✦ APOTEOSE · CAOS PRIMORDIAL',
        title: 'Imponha Ordem ao Infinito',
        subHtml: 'Apare os selos orbitais e conquiste até <strong>10× Fé e Fervor permanentes</strong>.',
      },
    ],
    iniciar(jogo) {
      const duelo = jogo.gnoseTab.bossBattleModal;
      if (!duelo.openForBoss('boss_tiamat')) throw new Error('Falha ao abrir Caos Primordial');
      duelo.skipProcession();
      jogo.gameState.activeBossBattle.riftSpawnTimerSec = 10;
    },
    acoes: [
      [0.35, (ctx) => { ctx.jogo.gameState.spawnBossRift({ forceSpecial: true }); }],
      [1.20, (ctx) => {
        const s = ctx.jogo.gameState.activeBossBattle?.activeRifts.find((r) => r.kind === 'chaos_orbit');
        if (s) ctx.clicarTrusted(`button[data-rift-id="${s.id}"]`);
      }],
      [1.78, (ctx) => {
        const s = ctx.jogo.gameState.activeBossBattle?.activeRifts.find((r) => r.kind === 'chaos_orbit');
        if (s) ctx.clicarTrusted(`button[data-rift-id="${s.id}"]`);
      }],
      [2.36, (ctx) => {
        const s = ctx.jogo.gameState.activeBossBattle?.activeRifts.find((r) => r.kind === 'chaos_orbit');
        if (s) ctx.clicarTrusted(`button[data-rift-id="${s.id}"]`);
      }],
      [2.85, (ctx) => { ctx.clicarTrusted('#boss-arena-attack-btn'); }],
    ],
  },

  // =========================================================================
  // 09 · ENCERRAMENTO & CALL TO ACTION (36.0s – 40.0s · 120 frames @ 30fps)
  // =========================================================================
  {
    id: '09-cta-final',
    nome: 'Encerramento · Iniciar Culto',
    segundos: 4.0,
    telaInicial: true,
    ctaFinal: true,
  },
];

export function prepararSaveAnuncio(cena) {
  const baseAvancada = () => DEV_SAVE_PROFILES.find((p) => p.id === 'gnose-unlocked').buildSave();
  const save = cena.id === '01a-centelha'
    ? new GameStateManager().buildSaveData()
    : baseAvancada();

  save.stats.hasSeenIntro = true;
  save.stats.hideGuidance = true;
  save.stats.showHotkeys = false;

  if (cena.id === '01b-escala' || cena.id === '09-cta-final') {
    save.stats.faithPoints = 9.037e16;
    save.stats.totalFaithAccumulated = 2.4e17;
    save.stats.fervorPoints = 2.043e11;
    save.stats.fervorPeakThisRun = 2.5e11;
    save.stats.relicPoints = 212100;
    save.stats.relicPeakThisRun = 240000;
    save.stats.incarnationStage = 5;
    save.gnose.gnosePoints = 100;
    save.gnose.totalGnoseEarned = 100;
    save.gnose.gnoseResets = 6;
    save.gnose.unlockedUpgrades = ['gn_memoria_selos', 'gn_init_fervor'];
  }

  if (cena.id === '03-fieis-encarnacao') {
    save.followers = [{ id: 'f_devotee', count: 44 }];
    save.stats.incarnationStage = 2; // Consagrado -> evolui ao vivo para Ancestral
    save.stats.faithPoints = 6.5e9;  // Compra um lote expressivo de Fiéis no Converter Máximo
    save.stats.incarnationBoostTimer = 0;
  }

  if (cena.id === '04-fervor-reliquias') {
    save.stats.fervorPoints = 8.5e13;
    save.stats.fervorPeakThisRun = 8.5e13;
    save.stats.faithPoints = 4.2e15;
    save.stats.relicPoints = 32000;
    save.stats.relicPeakThisRun = 32000;
    save.relicUpgrades = [
      { id: 'relic_cornucopia', level: 19 }, // Vai a 20/20 ao vivo!
      { id: 'relic_torch', level: 19 },      // Vai a 20/20 ao vivo!
      { id: 'relic_phoenix', level: 0 },     // Vai a 1/1 ao vivo!
      { id: 'relic_caduceus', level: 5 },
      { id: 'relic_draupnir', level: 1 },
      { id: 'relic_ark', level: 2 },
    ];
  }

  if (cena.id === '06-arvore-gnose') {
    save.gnose.defeatedBosses = ['boss_anubis', 'boss_cronos'];
    save.gnose.unlockedUpgrades = ['gn_memoria_selos', 'gn_init_fervor', 'gn_init_faith'];
    save.gnose.gnosePoints = 125;
    save.gnose.totalGnoseEarned = 149;
    save.gnose.gnoseResets = 8;
    save.stats.faithPoints = 4.8e16;
  }

  if (cena.id === '08a-duelo-anubis') {
    save.gnose.totalGnoseEarned = 10;
    save.gnose.gnosePoints = 10;
    save.followers = [{ id: 'f_devotee', count: 160 }];
  }

  if (cena.id === '08b-duelo-caos') {
    save.stats.incarnationStage = 5;
    save.gnose.defeatedBosses = ['boss_anubis', 'boss_cronos', 'boss_odin'];
    save.gnose.unlockedUpgrades = [
      'gn_memoria_selos',
      'gn_init_fervor',
      'gn_automation',
      'gn_relic_gain',
      'gn_unlimited_relics',
      'gn_init_faith',
      'gn_keep_relics',
      'gn_ritual_relic_automation',
      'gn_followers_economy',
      'gn_followers_cubic',
    ];
    save.gnose.totalGnoseEarned = 650000;
    save.gnose.gnosePoints = 45000;
    save.achievements = [
      ...new Set([
        ...(save.achievements ?? []),
        'ach_boss_anubis',
        'ach_boss_cronos',
        'ach_boss_odin',
      ]),
    ];
  }

  return save;
}
