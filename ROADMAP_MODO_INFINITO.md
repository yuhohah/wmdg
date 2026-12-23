# Roadmap & Decisões Consolidadas — Modo Infinito Pós-Demiurgo

> **Status:** **Fase 1 implementada** (Provação do Pleroma + 5 Arautos do Culto em `src/config/heralds.ts`, `src/systems/bossCombat.ts`, `src/core/GameState.ts` e `src/features/gnose/HeraldModal.ts`). Fases 2–4 aguardam consolidação prática.
> **Escopo:** Evolução do `freeplay` após a derrota do Demiurgo (`src/features/ending/CampaignEnding.ts`).

---

## Resumo das Decisões Fechadas

1. **Quantidade e Troca de Arautos:** São **5 Arautos selecionáveis** (`Anúbis`, `Hades`, `Odin`, `Caos Primordial` e `Demiurgo`), correspondendo aos 5 chefes de `COMBAT_BOSSES`. Apenas **1 Arauto** pode ficar ativo por vez, mantido através de Ascensões Gnósticas. Qualquer troca de Arauto, inversão de voto ou novo sorteio exige **vencer a Boss Rush novamente**.
2. **Arauto de Anúbis (Opção B — Voto Selado na Boss Rush):** Ao entronizar Anúbis, o jogador crava **Voto Ativo** (foco total em clique na Esfera) **ou** **Voto Passivo** (trava cliques manuais na Esfera e multiplica a produção passiva, sem interferência negativa do autoclicker de conquistas). Só é possível inverter o voto vencendo a Boss Rush outra vez.
3. **Arauto do Demiurgo (Troca 1-para-1):** O jogador escolhe **1 recurso para ser drenado/suprimido** e **1 único recurso distinto para receber todo o buff** concentrado (`recursoDrenado -> recursoBuffado`), em vez de buffar todos os demais recursos.
4. **Arauto do Caos Primordial (5º Arauto — Entropia com Cauda Longa):**
   - Sorteia um multiplicador dentro de um **intervalo (range) muito amplo**, com **probabilidade concentrada nos valores baixos** e **baixa probabilidade (raridade crescente / power-law) para valores altos**.
   - **99% de chance:** o buff aplica-se a **1 única moeda** sorteada.
   - **1% de chance:** anomalia primordial — sorteia **2 moedas distintas** simultaneamente, gerando o buff aleatório (na mesma curva de amplitude alta e chance baixa de topo) para cada uma delas.
   - Para tentar um novo roll ou buscar o `1%` de duas moedas, o jogador deve vencer a Boss Rush novamente.
5. **Selo das Esferas Planetárias (`X` Fé):** O número `X` de Fé para desbloquear a mecânica das Esferas Planetárias **fica em aberto até a consolidação e medição real da Fase 1** (Boss Rush + 5 Arautos). Quando for adicionado na Fase 2, entrará inicialmente apenas como o número/desbloqueio, sem implementar os sistemas internos das esferas.
6. **Provações Herméticas / Pactos de Arconte:** Guardadas para fase posterior, entrando somente após uma ou duas mecânicas novas estarem consolidadas.

---

## Fase 1 — Provação do Pleroma (Boss Rush) & Os 5 Arautos do Culto *(Implementada)*

### 1.1 Estrutura da Boss Rush
- **Acesso:** Disponível após concluir a campanha (`isCampaignComplete()` em `src/core/GameState.ts`).
- **Sequência contínua:** `Anúbis` → `Hades` → `Odin` → `Caos Primordial` → `Demiurgo` (`COMBAT_BOSSES` em `src/config/bosses.ts`), sem retornar ao tabuleiro entre duelos.
- **Sobrevivência:** Integridade da Esfera persistente entre as 5 lutas, restaurando `+25` de Integridade (limitada a `100`) a cada vitória intermediária (`1..4`). Derrotas ou recuos na Provação do Pleroma **não** aplicam acúmulos de Maldição dos Guardiões nem removem o Arauto atual.
- **Registros ao vencer:**
  - `bestBossRushTimeSec`: menor tempo total da sequência para o Placar Final e Câmara da Gnose.
  - `bestBossRushParries`: maior total de aparos bem-sucedidos numa execução vitoriosa.
  - `pendingHeraldEntitle`: concessão única (`{ parries, durationSec }`) consumida no **Altar de Entronização** (`HeraldModal.ts`) para consagrar ou reconfigurar **1 dos 5 Arautos**.

### 1.2 Especificação Implementada dos 5 Arautos (`src/config/heralds.ts`)

| Arauto | Regra Central | Valores e Fórmulas Implementadas |
| --- | --- | --- |
| **1. Anúbis** · *Balança de Maat* | **Opção B (Voto Selado):** escolha fixa ao entronizar entre **Ativo** ou **Passivo**. | • **Voto Ativo:** `250×` `Fé/Clique`, `+25%` chance crítica na Esfera, pausa o autoclicker orbital (`sphereAutoAccumulatorSec`) e aplica `0,10×` (`-90%`) sobre `Fé/s` passiva.<br>• **Voto Passivo:** bloqueia cliques manuais na Esfera (`addClick` manual retorna `0`, mantendo o autoclicker orbital normal) e aplica `35×` sobre `Fé/s`, `Fervor/s` e `Fragmentos` (`Fragmentos/s` e Transmutação). |
| **2. Odin** · *Presságio dos Corvos* | Escala com **Aparos Selados da Boss Rush** × **Ressonância de Milagres**. | • Crava `lockedParries` da execução vitoriosa que entronizou Odin.<br>• Incrementa `miraclesCollectedThisRun` e `totalMiraclesCollected` em milagres do Pátio e de combate.<br>• Multiplicador sobre `Fé/s`, `Fé/Clique`, `Fervor/s` e `Fragmentos`: `(1 + 0,35 × lockedParries) × (1 + 0,5 × √miraclesThisRun + 0,1 × ln(1 + totalMiracles))`. |
| **3. Hades** · *Tributo do Tártaro* | Consome Fiéis continuamente **sem reduzir o preço** de novos Fiéis. | • A cada `1s` fora de combate, drena `max(1, floor(0,02 × vivos))` Fiéis acima do piso mínimo de `1` Fiel vivo, somando a `sacrificedFollowersThisRun` (reiniciado na Ascensão Gnóstica).<br>• `calculateItemCost` e `calculateMaxAffordableFollowers` (incluindo chave de memoização) usam `N_custo = count + sacrificedFollowersThisRun`.<br>• Multiplicador sobre `Fé/s`, `Fervor/s` e `Fragmentos`: `(1 + 0,12 × sacrificedFollowersThisRun)^0,85`. |
| **4. Caos Primordial** · *Roleta do Abismo* | Buff aleatório `[1,5× .. 500×]` enviesado para baixo; **1 moeda (99%)** ou **2 moedas (1%)**. | • Na entronização, sorteia `1` moeda (`99%`) ou `2` moedas distintas (`1%`) entre `Fé`, `Fiéis`, `Fervor`, `Fragmentos` e `Gnose`.<br>• Fórmula por moeda: `round2(1,5 + 498,5 × u^4,5)` com `u ∈ [0, 1)`.<br>• Em `Fiéis`, multiplica a produção da congregação por `M` e divide o custo em Fé de recrutamento por `M`. |
| **5. Demiurgo** · *Usurpação Focalizada* | **1 moeda drenada (`0×`)** → **1 moeda distinta exaltada**. | • Moeda drenada fica suprimida a `0×` (se `Fiéis`, bloqueia recrutamento e zera produção dos Fiéis; se `Gnose`, `getGnoseToGet()` retorna `0`).<br>• Moeda exaltada recebe `120×` (`Fé`, `Fiéis`, `Fervor` ou `Fragmentos`) ou `4,5×` (`Gnose`). |

---

## Fase 2 — Gate das Sete Esferas Planetárias *(Pós-Consolidação da Fase 1)*
- **Condição de entrada:** Só definir o custo **`X` de Fé** após consolidar e calibrar as mecânicas e multiplicadores reais dos 5 Arautos da Fase 1.
- **Escopo estrito da Fase 2:** Implementar **apenas o requisito/desbloqueio de `X` Fé** (Selo das Esferas Planetárias), sem implementar mecânicas internas além do desbloqueio neste passo.

---

## Fase 3 — Mecânica das Sete Esferas Planetárias *(Futuro)*
- Expansão espacial externa do tabuleiro (`BoardLayout.ts`) com as 7 órbitas herméticas, consumindo os patamares de produção acima de `X` Fé.

---

## Fase 4 — Provações Herméticas / Pactos de Arconte *(Guardada)*
- Ciclos especiais de Ascensão com restrições severas em troca de recompensas "quebradoras de limite" (ex.: elevar tetos de dano percentual em bosses, retenção de 100% nas Relíquias eternas, contra-ataque em aparos), posicionados após a consolidação das novas mecânicas anteriores.
