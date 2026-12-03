import { GameStateManager } from '../../src/core/GameState.ts';
import { DEV_SAVE_PROFILES } from '../../src/ui/TestMenu.ts';

export const cenas = [
  {
    id: '01-esfera', nome: 'O primeiro toque', segundos: 5, card: 'card-altar-sphere',
    acoes: [450, 1550, 2850].map(ms => [ms, jogo => jogo.sphere.onSphereClicked()]),
  },
  {
    id: '02-fiel', nome: 'O primeiro fiel', segundos: 6, card: 'card-followers',
    acoes: [[1000, jogo => jogo.followersTab.buyOneFollower()]],
  },
  {
    id: '03-encarnacao', nome: 'A bênção', segundos: 6, card: 'card-incarnation',
    avancada: true,
    acoes: [850, 2750].map(ms => [ms, jogo => jogo.incarnationTab.handleAltarClick()]),
  },
  {
    id: '04-anubis', nome: 'A balança de Anúbis', segundos: 8, avancada: true,
    iniciar(jogo) {
      const duelo = jogo.gnoseTab.bossBattleModal;
      if (!duelo.openForBoss('boss_anubis')) throw new Error('Não foi possível iniciar o duelo.');
      duelo.skipProcession();
      jogo.gameState.activeBossBattle.riftSpawnTimerSec = 5;
    },
    acoes: [[2000, jogo => jogo.gameState.spawnBossRift({ forceSpecial: true })]],
  },
  {
    id: '05-caos-primordial', nome: 'O Caos Primordial', segundos: 8, avancada: true,
    iniciar(jogo) {
      const duelo = jogo.gnoseTab.bossBattleModal;
      if (!duelo.openForBoss('boss_tiamat')) throw new Error('Não foi possível iniciar o duelo do Caos Primordial.');
      duelo.skipProcession();
      jogo.gameState.activeBossBattle.riftSpawnTimerSec = 5;
    },
    acoes: [[2000, jogo => jogo.gameState.spawnBossRift({ forceSpecial: true })]],
  },
  { id: '06-titulo', nome: 'Iniciar culto', segundos: 5, telaInicial: true },
];

export function prepararSave(cena) {
  const save = cena.avancada
    ? DEV_SAVE_PROFILES.find(perfil => perfil.id === 'gnose-unlocked').buildSave()
    : new GameStateManager().buildSaveData();
  save.stats.hasSeenIntro = true;
  save.stats.hideGuidance = true;
  save.stats.showHotkeys = false;
  if (cena.id === '02-fiel') {
    save.stats.faithPoints = 20;
    save.stats.totalFaithAccumulated = 20;
  }
  if (cena.id === '04-anubis') save.gnose.totalGnoseEarned = 4;
  if (cena.id === '05-caos-primordial') {
    save.gnose.defeatedBosses = ['boss_anubis', 'boss_cronos', 'boss_odin'];
    save.gnose.unlockedUpgrades = ['gn_followers_economy'];
    save.gnose.totalGnoseEarned = 25000;
    save.achievements = [...new Set([
      ...(save.achievements ?? []),
      'ach_boss_anubis',
      'ach_boss_cronos',
      'ach_boss_odin',
    ])];
  }
  return save;
}
