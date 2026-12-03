# Plano Temporário de Execução — *Cult of the Sphere* (`v0.16.0`)

> **Instruções de execução e descarte:**
> 1. Execute as tasks abaixo em ordem de prioridade (`P1` → `P2` → `P3`), marcando `[x]` a cada conclusão.
> 2. **Regra do `AGENTS.md`:** Não crie nem reintroduza testes automatizados. Valide cada etapa com `nix-shell --run "npm run build"` (e `scripts/calibrate-progression.mjs` / `scripts/run-benchmark.mjs` nas tasks de balanceamento).
> 3. **Descarte final:** Assim que todas as tasks estiverem concluídas e validadas, **delete este arquivo (`TASKS_EXECUCAO.md`)**.

---

## Decisões de Regra de Negócio Definidas

1. **Revanches e Maldição (`T-03`):** Derrotas em `"Relembrar Duelo"` **devem punir com `+1` acúmulo de `Maldição dos Guardiões` (até `5/5`)**, permitindo que o jogador alcance e conclua todas as conquistas de maldição máxima (`ach_curse_*`) mesmo após já ter vencido o Guardião. Manter a lógica atual de `completeBossBattle` e corrigir o popup de derrota e a documentação.
2. **`Gnosis Suprema` e Avatar do Eclipse (`T-08`):** **Manter** o preço atual do Avatar do Eclipse em `10^25` Fé no código e **corrigir o `CHANGELOG.md`** (removendo a menção ao desconto de `10^24` Fé).
3. **Prontidão do Caos Primordial (`T-07`):** **Reduzir `readinessGnose`** de `Caos Primordial` em `src/config/bosses.ts` para refletir o novo custo acumulado dos Tiers I–III na Revisão 11 (`17.253` Gnose), mantendo `readinessGnose: 500_000` explicitamente em `DEMIURGE_BOSS` (que exige todos os 18 nós = `502.253` Gnose).

---

## Fase 1 — Críticos (`P1`)

- [x] **`T-01` · Concluir e corrigir o modo de treino do Demiurgo (`isPractice`) e o dial multi-passagem (WIP local)**
  - **Arquivos:** `src/systems/bossCombat.ts`, `src/systems/demiurgeRitual.ts`, `src/features/gnose/BossBattleModal.ts`, `src/features/gnose/battle/BattleChoreography.ts`, `src/features/gnose/battle/BossSprites.ts`, `src/core/GameState.ts`, `src/types.ts`, `src/ui/TestMenu.ts`.
  - **O que fazer:**
    - Em `calculateBossCombatBreakdown` (`src/systems/bossCombat.ts:295-357`), padronizar o estado simulado quando `isPractice === true` (usar `practiceGnose` também em `effectiveGnose`, garantir `hasActiveCultPower = true` e DPS passivo/clique condizentes com o encontro real mesmo num save recém-criado, ignorar `bossCurseStacks` e o multiplicador de dreno `demiurgeProductionMultiplier` do save real, e liberar Pedidos de Milagre em `areMiraclesUnlocked` durante o treino).
    - Em `handleBattleFinished` (`src/features/gnose/BossBattleModal.ts:1801`), preservar `cultReadiness` do treino antes de `activeBossBattle` virar `null` (ou passar no payload de `onBossBattleFinished`).
    - Bloquear abertura do treino fora de jogo ativo (`!document.body.classList.contains('is-playing')`) em `TestMenu.ts:621-633` e `BossBattleModal.openForBoss`.
    - Em `updateWorldScene` (`src/features/gnose/BossBattleModal.ts:1375`), pular também a procissão de retorno na vitória quando `this.climaxState.isPractice` for `true`.
    - Em `TestMenu.setSpeed` (`src/ui/TestMenu.ts:174-186`), propagar `this.game.gnoseTab?.bossBattleModal.setSpeedMultiplier(speed)`.
    - Em `BossSprites.ts:347`, trocar o fallback antigo `6.3` por `RITUAL_DURATION` (`src/systems/demiurgeRitual.ts`).
    - Em `BossBattleModal.ts:1858-1884`, separar o `else if (phase > this.lastPhase)` para não perder o banner de fase quando uma fenda expirar no mesmo tick.

- [x] **`T-02` · Corrigir derrota instantânea (`0,1 s`) contra o Demiurgo com `gnosePoints === 0` e botão `"Exportar progresso"`**
  - **Arquivos:** `src/systems/demiurge.ts`, `src/features/demiurge/DemiurgeEncounter.ts`.
  - **O que fazer:**
    - Em `tickDemiurge` (`src/systems/demiurge.ts:59-68`), pular imediatamente recursos anteriores (`target < 4`) cujo saldo já esteja em `0` (sem gastar `2 s` de caminhada vazia, cumprindo o aviso de `DemiurgeEncounter.ts:276`), e no alvo final da Gnose (`target === 4`), garantir sempre a janela completa de `4 s` de dreno antes de `d.phase = 'lost'` mesmo quando `gnosePoints === 0` (já que o jogador acabou de gastar sua Gnose no último nó para invocar o Demiurgo).
    - Em `DemiurgeEncounter.showLoss` (`src/features/demiurge/DemiurgeEncounter.ts:1138-1140`), fazer o botão `"Exportar progresso"` realmente copiar o save Base64 para a área de transferência e/ou iniciar download `.txt` com feedback visual claro ao jogador.

- [x] **`T-03` · Alinhar popup e textos de `"Relembrar Duelo"` (revanche acumula Maldição na derrota)**
  - **Arquivos:** `src/features/gnose/BossBattleModal.ts`, `GDD.md`, `README.md`.
  - **O que fazer:**
    - Manter o incremento de `bossCurseStacks` na derrota em revanche em `src/systems/bossCombat.ts:1019-1031` (necessário para conquistas `ach_curse_*`).
    - Em `presentBattleResultPopup` (`src/features/gnose/BossBattleModal.ts:1765-1769`), remover a mensagem enganosa `"Revanche sem novo acúmulo"` / `"Revanche sem Maldição"` e exibir o acúmulo real de `Maldição dos Guardiões` (`X/5`) igual às demais derrotas elegíveis (respeitando chefes isentos como Anúbis).
    - Atualizar `GDD.md:182` e `README.md:57` para refletir que revanches não repetem recompensas, mas acumulam Maldição na derrota.

- [x] **`T-04` · Impedir que trocas rápidas de aba (`visibilitychange`) abortem duelos e abram modal bloqueante**
  - **Arquivos:** `src/systems/sessionPersistence.ts`, `src/systems/offlineRecovery.ts`.
  - **O que fazer:**
    - Em `SessionPersistenceController` (`src/systems/sessionPersistence.ts:80-141, 186-207`), evitar abrir o `<dialog>` modal `"Reunindo a Fé acumulada"` e chamar `retreatBossBattle()` em ausências curtas (ex.: abaixo de um limiar mínimo de segundos ou quando há combate ativo e a ausência foi breve), aplicando recuperação silenciosa/rápida sem interromper duelos por `Alt+Tab` ou notificações rápidas.
    - Na linha `111` de `sessionPersistence.ts`, descontar `elapsedSeconds` real de `relicConvertCooldown` (`Math.max(0, cooldown - elapsedSeconds)`) em vez de zerá-lo incondicionalmente em qualquer troca de aba.
    - Quando `demiurge.phase` estiver ativo (`announced`, `walking`, `draining`) e houver ausência relevante (`>= 60 s`), informar ao jogador que a presença do Demiurgo congelou os ganhos offline em vez de descartar o período silenciosamente.

- [x] **`T-07` · Reduzir `readinessGnose` do Caos Primordial pós-Revisão 11 (preservando o Demiurgo)**
  - **Arquivos:** `src/config/bosses.ts` (e calibração via `scripts/calibrate-progression.mjs` / `src/benchmark/ProgressionSimulator.ts`).
  - **O que fazer:**
    - Com os 14 nós dos Tiers I–III somando `17.253` Gnose na Revisão 11, reduzir `readinessGnose` de `boss_tiamat` (`Caos Primordial`, `src/config/bosses.ts:110`) de `500_000` para um patamar condizente com o fim do Tier III (ex.: faixa `20.000`–`25.000`, seguindo a mesma razão `~1,15×–1,45×` usada em Hades `30/30` e Odin `450/303`), eliminando a zona morta abaixo dos `80%` de prontidão defensiva.
    - Definir explicitamente `readinessGnose: 500_000` em `DEMIURGE_BOSS` (`src/config/bosses.ts:119-125`), pois hoje ele herda `...GNOSE_BOSSES[3]` e exige os 18 nós (`502.253` Gnose).
    - Rodar simulação rápida para confirmar a cadência do Tier III → Tier IV → Demiurgo.

---

## Fase 2 — Importantes (`P2`)

- [x] **`T-05` · Desacoplar Conclusão/Leaderboard do estágio transitório da Encarnação, ativar `'dying'` do Demiurgo e polir cerimônia final**
  - **Arquivos:** `src/core/GameState.ts`, `src/systems/bossCombat.ts`, `src/features/ending/CampaignEnding.ts`, `src/features/ending/EndingRitual.ts`.
  - **O que fazer:**
    - Em `isCampaignComplete` (`src/core/GameState.ts:1355-1360`), remover a dependência transitória `this.incarnationStage >= 5` (que volta a `1` após Ascensão Gnóstica e esconde o botão `'✧ Conclusão / Leaderboard'` no `freeplay` ou atrasa o final se o jogador vencer o Demiurgo após ascender).
    - Em `completeBossBattle` (`src/systems/bossCombat.ts:993-996`), transicionar a primeira vitória contra `boss_demiurge` para `state.demiurge.phase = 'dying'` (`elapsed = 0`), ativando a animação de `1,7 s` já pronta em `demiurge.ts:57-58` e `DemiurgeEncounter.ts:255-267` (garantindo que a checagem de conclusão dispare ao fim ou considere `'dying' | 'defeated'`).
    - Em `CampaignEnding.open` (`src/features/ending/CampaignEnding.ts:69`), usar a música ambiente contemplativa (ou trilha apropriada) em vez de `playBossBattleMusic()`, e respeitar `prefers-reduced-motion: reduce` nos flashes e tremores de câmera de `EndingRitual.ts`.

- [x] **`T-06` · Blindar persistência de preferências, validação de save e reset completo**
  - **Arquivos:** `src/main.ts`, `src/ui/SettingsModal.ts`, `src/ui/BoardLayout.ts`, `src/systems/saveSystem.ts`, `src/systems/sessionPersistence.ts`, `src/core/GameState.ts`, `src/config/gnose.ts`, `src/features/gnose/GnoseTab.ts`, `src/features/fervor/FervorTab.ts`, `src/features/relics/RelicsTab.ts`, `src/features/followers/FollowersTab.ts`, `src/features/incarnation/IncarnationTab.ts`.
  - **O que fazer:**
    - Persistir `isHapticsEnabled` no save/preferências, sincronizar `#haptics-toggle` ao carregar e usar o helper de vibração em `BoardLayout.ts:180` em vez de `navigator.vibrate?.(12)` direto.
    - Chamar `saveProgress()` imediatamente ao alternar `Nerds`, `Confirmar Ascensão`, `Pular procissão`, modos `Máximo` e `AutomationToggle`.
    - Adicionar `'sphereAutoAccumulatorSec'` na validação de `gnose` em `isValidSaveData` (`src/systems/saveSystem.ts:103-104`).
    - Resetar `this.targetFps = 30` em `GameState.resetToDefaults()` (`src/core/GameState.ts:158-214`).
    - Mover a reavaliação de conquistas em `applySaveDataToState` (`src/systems/saveSystem.ts:474-480`) para depois da restauração completa de `gnose` e `relicUpgrades`, preservando conquistas já desbloqueadas.
    - Adicionar fallback `cost` em `RETIRED_GNOSE_UPGRADES` (`src/config/gnose.ts:246-247`: `gn_relic_refinement: 26_000`, `gn_fu1_boost: 30_000`).
    - Limpar `cult_board_card_positions_v7` e `cult_seen_changelog_version` em `confirmHardReset` (`src/systems/sessionPersistence.ts:164-177`) sem apagar preferências de áudio no menu de testes se não desejado.

- [ ] **`T-08` · Corrigir `CHANGELOG.md` quanto ao `Gnosis Suprema` e Avatar do Eclipse**
  - **Arquivos:** `CHANGELOG.md` (e revisão de `docs/progression/gnose-impacto-e-proposta-2026-11-26.md` se aplicável).
  - **O que fazer:**
    - Manter o custo do Avatar do Eclipse em `10^25` Fé no código e atualizar `CHANGELOG.md:11` para refletir apenas o desconto de `20%` nos Ritos de `Gnosis Suprema`. (Pode ser executado em conjunto com `T-18`.)

- [ ] **`T-09` · Reserva opcional de Fé em `Culto e Ruptura Autônomos` e melhoria de `Auto-Ritos`**
  - **Arquivos:** `src/core/GameState.ts`, `src/config/gnose.ts`, `src/features/followers/FollowersTab.ts` (se exposto na UI), `src/systems/saveSystem.ts`.
  - **O que fazer:**
    - Evitar que `Culto e Ruptura Autônomos` (`src/core/GameState.ts:864-866`) drene 100% da Fé quando o jogador precisa preservar saldo (para Ascensão, Encarnação manual, sinergia `fu_synergy` e geração passiva de Fragmentos), introduzindo reserva configurável ou orçamento seguro (padrão compatível).
    - Em `Auto-Ritos` (`src/core/GameState.ts:870-902`), remover a lógica/descrição morta de reserva de Fervor para Selos (`src/config/gnose.ts:118`, já que todo Selo custa Fé) e, no modo em lote (`bulkFervorEnabled`), reavaliar o Rito de melhor eficiência marginal a cada compra em vez de comprar até 100 níveis cegamente no mesmo Rito.

- [ ] **`T-11` · Ergonomia de combate (travar pan do tabuleiro, tecla de aparo e ajustes mobile)**
  - **Arquivos:** `src/ui/BoardManager.ts`, `src/features/gnose/BossBattleModal.ts`, `src/styles/boss-battle.css`.
  - **O que fazer:**
    - Bloquear arrasto manual e pinch/wheel zoom em `BoardManager` enquanto um duelo (`activeBossBattle` / `bossBattleModal.isOpen()`) estiver ativo.
    - Adicionar atalho de teclado claro para aparar fendas / Corvo de Odin / Dial do Demiurgo (ex.: `Enter` / `E`, ou priorizar aparo ativo quando houver janela de timing) e documentar na legenda da luta.
    - Corrigir o corte do card de Odin e do Dial do Demiurgo em landscape compacto (`< 760px`) e viewports quase quadrados (`900–960 × 800`) em `BossBattleModal.ts:1051-1057, 1190-1193` e `boss-battle.css`.
    - Aumentar a área mínima de toque (`min-height` / hit area `>= 40–44px`) de `.boss-miracle-target`, `.btn-world-retreat`, `.btn-rematch-guardian` e `.btn-purify-curse`.

- [ ] **`T-12` · Corrigir Onboarding, `Escape` em modais sobrepostos e saldo de Gnose disponível no card**
  - **Arquivos:** `src/ui/OnboardingGuide.ts`, `src/main.ts`, `src/ui/SettingsModal.ts`, `src/ui/SaveDataModal.ts`, `src/features/demiurge/DemiurgeEncounter.ts`, `index.html`, `src/features/gnose/GnoseTab.ts`, `src/styles/gnose-layout.css`.
  - **O que fazer:**
    - No passo `guidance-settings` (`src/ui/OnboardingGuide.ts:397-403`), apontar o recorte/âncora para `#settings-btn` (ou liberar clique na engrenagem) e permitir `Escape` também nos 2 passos iniciais da introdução (`OnboardingGuide.ts:164-168`).
    - Em `src/main.ts:257-260`, ao desmarcar `"Ocultar dicas e tutoriais"`, reativar apenas dicas futuras ainda não vistas em vez de chamar `onboardingGuide.restart()` (que apaga `seenCardTutorials`).
    - Coordenar `Escape` entre `SaveDataModal` e `SettingsModal` para fechar apenas o modal do topo; impedir que `Escape` no diálogo de anúncio do Demiurgo (`DemiurgeEncounter.ts:271-288`) cause loop de fechar/reabrir.
    - Exibir no cabeçalho de `#card-gnose` (`index.html:410`, `GnoseTab.ts:481-483`) tanto a **Gnose disponível** (`gnosePoints`) quanto a **Gnose total** (`totalGnoseEarned`).

- [ ] **`T-13` · Limpar textos internos `(MU6)`/`(MU10)`, literais `'1e0x'`, spoilers de atalhos e dessincronia da Bênção**
  - **Arquivos:** `src/config/gnose.ts`, `src/config/incarnation.ts`, `src/config/relics.ts`, `src/ui/ShortcutsHelp.ts`, `src/core/GameState.ts`, `src/ui/HUDController.ts`, `src/features/stats/StatsTab.ts`, `src/systems/purchaseFormulas.ts`.
  - **O que fazer:**
    - Remover `(MU6)` e `(MU10)` de `src/config/gnose.ts:139, 161`; formatar `'1e0x'`, `'1e2x'`, `'1e4x'` em `src/config/incarnation.ts:28-46` (e `'1.5e0'` em `src/config/relics.ts:35`); ajustar o texto de `Vigília Perpétua` (`gnose.ts:129`) sobre Fé por clique.
    - Atualizar `ShortcutsHelp` dinamicamente conforme Selos/Fênix forem abertos, sem revelar mecânicas trancadas nem o 6º Rito oculto logo no início.
    - Em `buyUnlock('unlock_incarnation')` (`src/core/GameState.ts:1100-1113`), definir `incarnationBoostTimer = BLESSING_MAX_SECONDS` se `gn_bencao_eterna` estiver ativo, e unificar helper `isBlessingActive()` para HUD/Stats/Fórmulas.

- [ ] **`T-15` · Reduzir bundle JS inicial (`503,5 kB` → `~270 kB`) com code-splitting (`import()`)**
  - **Arquivos:** `src/main.ts`, `src/features/gnose/GnoseTab.ts`, `src/ui/ChangelogModal.ts`, `src/ui/FormulaTooltip.ts`, `src/config/changelog.ts`.
  - **O que fazer:**
    - Carregar sob demanda via `import()` os módulos pesados tardios/opcionais: `BossBattleModal` (ao abrir Gnose/combate), `DemiurgeEncounter` (quando `demiurge.phase !== 'dormant'` ou Gnose avançada), `CampaignEnding` + `EndingRitual` (quando elegível), `CHANGELOG.md?raw` (ao abrir `ChangelogModal`) e `purchaseFormulas.ts` (quando `Nerds` estiver ativo), eliminando o alerta de chunk `> 500 kB` no `npm run build`.

- [ ] **`T-16` · Lazy-load de spritesheets, bounds estáticos nos chefes, `IntersectionObserver` em canvas e compressão de áudio**
  - **Arquivos:** `src/features/followers/followerVisuals.ts`, `src/features/incarnation/incarnationSprites.ts`, `src/features/incarnation/IncarnationAltar.ts`, `src/features/sphere/AutoclickSatellite.ts`, `src/features/gnose/battle/BossSprites.ts`, `src/systems/audio.ts`, `public/assets/*.mp3`.
  - **O que fazer:**
    - Carregar apenas os spritesheets necessários para os tiers/estágios ativos de Fiéis e Encarnação (evitando 54 decodes simultâneos no boot).
    - Substituir a varredura `ctx.getImageData` em runtime de `BossSprites.ts:101-139` por bounds pré-calculados estaticamente.
    - Pausar os loops `requestAnimationFrame` de `IncarnationAltar` e `AutoclickSatellite` via `IntersectionObserver` e estado minimizado do card.
    - Comprimir `background_music.mp3` (`18,1 MB`) e `boss_battle.mp3` (`2,8 MB`) para Opus/WebM (`64–96 kbps`) com fallback MP3 leve, reduzindo ~`21 MB` para ~`3 MB`.

- [ ] **`T-18` · Sincronizar documentação (`CHANGELOG.md`, `GLOSSARY.md`, `README.md`, `GDD.md`, `FormulasJogo.md`, `docs/progression/README.md`) com a `0.16.0` (Revisão 11)**
  - **Arquivos:** `CHANGELOG.md`, `GLOSSARY.md`, `README.md`, `GDD.md`, `FormulasJogo.md`, `docs/progression/README.md`, `index.html:559,615`.
  - **O que fazer:**
    - Em `CHANGELOG.md`: corrigir `0.16.0` (aposentadoria de *Fogo Hermético* e *Alquimia Hermética*, 18 nós `5/5/4/4`, Revisão 11, e remoção da menção ao desconto do Eclipse em `Gnosis Suprema` conforme `T-08`) e remover a menção inexistente a *Riposte Gnóstica*.
    - Em `GLOSSARY.md`: atualizar/remover **Ressonância dos nós** (o multiplicador global de Gnose vem de `totalGnoseEarned`, não da quantidade de nós comprados).
    - Em `README.md`, `GDD.md`, `FormulasJogo.md` e `docs/progression/README.md`: atualizar versão `0.16.0`, 18 nós da Gnose, 40 conquistas (e `index.html:559,615`), 5 chefes incluindo Demiurgo, custo de `25B` Fé no Selo das Relíquias, `+3 s` por clique na Bênção, fórmulas atuais de clique/milagres/críticos/Maldição/Prontidão e parâmetros reais de `src/benchmark/behavior.ts`.

- [ ] **`T-19` · Higiene de repositório e conformidade com `AGENTS.md` (remover `.test.ts`, `vitest` e código morto)**
  - **Arquivos:** `src/**/*.test.ts` (8 arquivos), `package.json`, `vite.config.ts`, `src/features/gnose/BossBattleModal.ts`, `src/core/GameState.ts`, `src/systems/bossCombat.ts`, `src/main.ts`, `src/features/followers/FollowersTab.ts`, `src/features/sphere/SphereMotion.ts`.
  - **O que fazer:**
    - Deletar os 8 arquivos `.test.ts` reintroduzidos em `src/` (`ShortcutsHelp.test.ts`, `BoardLayout.test.ts`, `OnboardingGuide.test.ts`, `BoardManager.test.ts`, `RelicsTab.test.ts`, `SpriteIntegration.test.ts`, `bossCombat.test.ts`, `gnoseTree.test.ts`).
    - Remover `vitest` e scripts `"test"` / `"test:watch"` de `package.json` e o bloco `test` / `/// <reference types="vitest/config" />` de `vite.config.ts` (atualizando `package-lock.json` se pertinente) e renomear `"name"` em `package.json` de `"idle-game-template"` para `"cult-of-the-sphere"`.
    - Remover métodos mortos/de teste expostos no bundle de produção (`stepSceneForTest`, `defeatBossForTesting`, `isDevMode`, `FollowersTab.updateRealtime`, `ringPoint`).

---

## Fase 3 — Polimento, Balanceamento Fino e Limpeza Visual (`P3`)

- [ ] **`T-10` · Revisar curva casual inicial (Ato I / Tier I), salto da `Congregação Esférica` e política `comfort` do simulador**
  - **Arquivos:** `src/benchmark/ProgressionSimulator.ts` (e, se aprovado em rodada de balanceamento, `src/config/unlocks.ts`, `src/config/incarnation.ts`, `src/config/gnose.ts`).
  - **O que fazer:**
    - Ajustar `COMFORT_GNOSE_IDS` em `ProgressionSimulator.ts:650-655` para não esperar `200.000` Gnose do `Olho do Infinito` antes de nós de `75k–115k` no Tier IV.
    - Avaliar no simulador suavizações para o perfil `casual` no Ato I / Tier I e para o degrau de `Congregação Esférica` sem prejudicar a campanha ativa.

- [ ] **`T-14` · Acessibilidade por teclado em cards/modais e organização de pílulas flutuantes no mobile**
  - **Arquivos:** `src/features/fervor/FervorTab.ts`, `src/features/relics/RelicsTab.ts`, `src/features/incarnation/IncarnationAltar.ts`, `index.html`, `src/ui/SettingsModal.ts`, `src/ui/SaveDataModal.ts`, `src/features/achievements/AchievementsTab.ts`, `src/styles/board.css`, `src/styles/responsive.css`, `src/features/demiurge/demiurge.css`, `src/styles/campaign-ending.css`.
  - **O que fazer:**
    - Adicionar `tabindex="0"`, `role="button"`, `aria-disabled` e suporte a `Enter`/`Space` nos cards de Ritos, Relíquias e no Altar da Encarnação (habilitando também `FormulaTooltip` via foco).
    - Adicionar `role="dialog"`, `aria-modal="true"`, `aria-labelledby` e restauração de foco nos modais `.modal-overlay` (e revisar `user-scalable=no` em `index.html:6`).
    - Reorganizar o empilhamento inferior no mobile (`<= 860px`) quando `.quicknav-ribbon`, zoom, Demiurgo e botão de conclusão coexistem.

- [ ] **`T-17` · Limpar download oculto de imagem, DOM morto, `shippedAssets.ts` e CSS legado sobreposto**
  - **Arquivos:** `index.html`, `src/config/shippedAssets.ts`, `src/styles/*.css`.
  - **O que fazer:**
    - Remover `<img src="/assets/relics_monument_art.png">` (`index.html:356`), `.bg-landscape-layer` (`index.html:15`), anéis DOM legados da esfera (`index.html:150-152`) e overlays `.dodeca-card-locked-overlay` mortos.
    - Adicionar as artes substituídas não utilizadas (`relics_monument_art.png`, `cult_bg_landscape.jpg`, `patio_fieis_bg.jpg`, `hud/parchment.png`, `hud/wood-frame.svg`, SVGs antigos de `hud/`, `procession/follower-0.png`, `board/armillary-sphere.svg`) à lista `LEFT_OUT` de `src/config/shippedAssets.ts` após remover referências CSS mortas.
    - Podar seletores CSS órfãos (`#card-pantheon`, `#card-achievements`, `.mobile-bottom-nav`, `.intro-modal-card`, etc.) preservando integralmente o visual atual do tema cósmico.

---

## Encerramento

- [ ] **Validação final completa (`nix-shell --run "npm run build"`) e exclusão deste arquivo `TASKS_EXECUCAO.md`.**
