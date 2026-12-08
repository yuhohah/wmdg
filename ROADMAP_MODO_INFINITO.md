# Roadmap & Decisões Consolidadas — Modo Infinito Pós-Demiurgo

> **Status:** Planejamento registrado (aguardando ordem de execução — **não iniciado**).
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

## Fase 1 — Provação do Pleroma (Boss Rush) & Os 5 Arautos do Culto

### 1.1 Estrutura da Boss Rush
- **Acesso:** Disponível após concluir a campanha (`isCampaignComplete()` em `src/core/GameState.ts`).
- **Sequência contínua:** `Anúbis` → `Hades` → `Odin` → `Caos Primordial` → `Demiurgo` (`COMBAT_BOSSES` em `src/config/bosses.ts`), sem retornar ao tabuleiro entre duelos.
- **Sobrevivência:** Integridade da Esfera persistente entre as 5 lutas, com restauração parcial na transição entre Guardiões para compensar o dano obrigatório das ondas de fase II (`15`) e III (`30`) ao longo da maratona, preservando os Milagres de combate como fonte principal de cura.
- **Registros ao vencer:**
  - `bestBossRushTimeSec`: menor tempo total da sequência para o Leaderboard local.
  - `bossRushParries`: total de aparos bem-sucedidos na execução vitoriosa (usado pelo Arauto de Odin).
  - Abertura do **Altar de Entronização**, permitindo manter o Arauto atual ou consagrar/reconfigurar **1 dos 5 Arautos**.

### 1.2 Especificação dos 5 Arautos

| Arauto | Regra Central | Detalhes de Implementação Futura |
| --- | --- | --- |
| **1. Anúbis** · *Balança de Maat* | **Opção B (Voto Selado):** escolha fixa ao fim da Boss Rush entre **Ativo** ou **Passivo**. | • **Voto Ativo:** penaliza/suprime a produção passiva e hiper-multiplica `Fé/Clique`.<br>• **Voto Passivo:** bloqueia cliques manuais na Esfera e hiper-multiplica a produção passiva (tratando separadamente `sphereAutoAccumulatorSec` para não invalidar nem sabotar o voto).<br>• Inverter o prato exige nova vitória na Boss Rush. |
| **2. Odin** · *Presságio dos Corvos* | Escala com **Aparos da Boss Rush** × **Contador de Milagres**. | • Usa os aparos contabilizados na vitória da Boss Rush (`bossRushParries`).<br>• Cria o contador `miraclesCollected` incrementado em `FollowersArena.acceptMiracle` (manual, atalho `M` e auto-coleta) e em `clickBossMiracle`.<br>• Ambos multiplicam a produção de recursos do culto. |
| **3. Hades** · *Tributo do Tártaro* | Consome Fiéis continuamente **sem reduzir o preço** de novos Fiéis. | • Desacopla `followers[0].count` (fiéis vivos produzindo) de `sacrificedFollowersThisRun` (fiéis consumidos no ciclo).<br>• O cálculo de custo em `calculateItemCost` e `calculateMaxAffordableFollowers` passa a usar `count + sacrificedFollowersThisRun`, mantendo o preço atual sempre subindo/preservado.<br>• Cada fiel consumido alimenta o multiplicador de Hades no ciclo; `sacrificedFollowersThisRun` reinicia na Ascensão Gnóstica. |
| **4. Caos Primordial** · *Roleta do Abismo* | Buff aleatório de **range alto** enviesado para baixo; **1 moeda (99%)** ou **2 moedas (1%)**. | • Na entronização, sorteia `1` moeda (`99%`) ou `2` moedas distintas (`1%`).<br>• Para cada moeda contemplada, sorteia o multiplicador usando distribuição enviesada $u^k$ ($k > 1$, $u \in [0,1)$) sobre um intervalo amplo `[minMult, maxMult]`, tornando rolls baixos frequentes e rolls próximos do teto muito raros.<br>• Rerolar exige vencer novamente a Boss Rush. |
| **5. Demiurgo** · *Usurpação Focalizada* | **1 recurso drenado** → **1 recurso buffado**. | • Na entronização, o jogador define `drainedResource` (suprimido/drenado a zero, estendendo `demiurgeProductionMultiplier`) e um `buffedResource` distinto (que recebe o hiper-multiplicador concentrado).<br>• Alterar o par de recursos exige vencer novamente a Boss Rush. |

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
