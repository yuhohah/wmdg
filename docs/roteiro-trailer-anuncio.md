# Cult of the Sphere — Roteiro & Esquema do Trailer de Anúncio (40 s)

## 1. Direção Criativa e Apelo para Jogadores de Idle

Diferente do trailer contemplativo anterior ([roteiro-trailer.md](./roteiro-trailer.md)), este vídeo foi desenhado como **peça de anúncio de alta retenção (40 segundos)** voltada diretamente ao que faz um fã de **jogos idle / incrementais** clicar para jogar:

1. **Contraste imediato de escala ("Numbers Go Up"):** Nos primeiros 4,5 segundos, o espectador vê o salto real de `1 Fé (0/s)` para `90,3Q Fé (29,1T/s)` com todos os 5 recursos pulsando no HUD e a Esfera evoluída em anéis armilares.
2. **Diferencial espacial imediato:** Em vez de menus estáticos em abas comuns, a câmera passeia com *pan & zoom* pelo **santuário astral navegável**, mostrando os altares interconectados no tabuleiro.
3. **Gatilhos clássicos do gênero incremental em evidência:**
   - **Compra em massa e vida na tela:** `Converter Máximo`, dezenas de Fiéis Devotos caminhando no Pátio e coleta de **Pedidos de Milagre**.
   - **Economia sem punição ao gastar (*Pico do Ciclo*):** Destaque explícito para os **6 Ritos de Fervor** e **6 Relíquias do Opus Magnum** (*gaste Fervor e Fragmentos mantendo a força do pico alcançado*).
   - **Prestígio profundo + Automação real:** **Câmara da Gnose** com **18 nós permanentes** na Árvore Hermética (`ASSIMILADO`), **Ressonância dos nós**, desbloqueio de **Auto-Fiéis, Auto-Ritos, Auto-Relíquias, Ruptura Automática**, **Cripta Eterna** e **até 24h de produção offline**.
   - **Payoff ativo para a economia idle:** Toda a produção construída alimenta duelos ativos no próprio tabuleiro contra **Anúbis, Hades, Odin e o Caos Primordial** (aparos em tempo real + multiplicadores permanentes de até `10×`).
4. **Zero imagens de conceito para transições:** Todas as pontes narrativas e destaques de mecânicas são **quadros escritos renderizados com o próprio CSS/SVG do jogo** (`theme-cosmic.css`).

---

## 2. Identidade Visual dos Quadros Temáticos Escritos

Nenhum asset externo ou ilustração conceitual será gerado. Existem dois formatos de quadro escrito, ambos construídos diretamente com os tokens visuais oficiais de `src/styles/theme-cosmic.css`:

### A. Quadro de Ato (Intertítulo de Transição · `1,7 s – 1,8 s`)
Tela cheia sobre o próprio céu astral do jogo, funcionando como respiro rítmico e anúncio direto das camadas do sistema:
- **Fundo:** Vazio obsidiana (`--void: #0c0a08`) + camadas estelares oficiais (`/assets/board/void-stars-a.svg` e `void-stars-b.svg`) + diagrama astrolábico sutil ao fundo.
- **Moldura:** Placa sólida (`--plate-solid: #0f0c0a` / `--plate-raised: #1a1511`) com a borda dupla dourada oficial `border-image: url('/assets/ui/astral-frame.svg')` e filetes `--line-strong: rgba(201, 154, 78, 0.8)`.
- **Tipografia & Ícones:**
  - Kicker superior em caixa-alta dourada (`--gold: #c99a4e`) com ornamento `✦`.
  - Título principal em `Georgia` serif (`--bone: #ece2c8` com palavras-chave em `--gold-light: #f6dc9a` ou `--astral-light: #c3baf0`).
  - Linha inferior com *chips* retangulares no estilo `.ach-buff-chip` / `.resources-hud-card` usando os ícones reais de `/assets/hud/` (`star`, `followers`, `fervor`, `gem`, `gnose`).
- **Animação limpa:** Entrada rápida de `180 ms` (leve escala `0.97 → 1.00` + opacidade), sem *blur* ou efeitos plásticos.

### B. Placa de Mecânica em Gameplay (Callout Overlay)
Durante as tomadas de gameplay, um quadro compacto com `astral-frame.svg` fica ancorado em zona segura (rodapé acima da barra de navegação ou lateral livre), explicando em uma linha objetiva o que está acontecendo na tela sem cobrir o HUD superior nem o altar em foco.

---

## 3. Roteiro Completo e Decupagem (Duração Total: `40,0 s`)

| Tempo | Duração | Bloco | Visual (Gameplay Real / Quadro) | Texto Escrito no Quadro Temático | Áudio / Efeitos |
| :--- | :---: | :--- | :--- | :--- | :--- |
| **00,0–02,2 s** | 2,2 s | **Tomada 01A · A Centelha** | Jogo abre direto no **Altar da Esfera** inicial (`1 Fé · 0/s`). Três cliques rápidos geram `+1 FÉ` flutuante e ondas no Relicário. | **Placa sobreposta:**<br>`TUDO COMEÇA COM 1 DE FÉ`<br>*Toque a Esfera. Desperte um deus esquecido.* | Toques cristalinos da Esfera + entrada de `background_music.mp3`. |
| **02,2–04,5 s** | 2,3 s | **Tomada 01B · Salto de Escala** | *Match-cut* no mesmo enquadramento para o santuário avançado: Esfera Armilar completa girando, HUD no topo disparando em **`90,3Q Fé · 29,1T/s`**, Fervor em bilhões e Fragmentos em milhares. | **Placa sobreposta:**<br>`ESCALA EXPONENCIAL ATÉ O INFINITO`<br>*De 1 Fé aos Quatrilhões — e além.* | Pulso grave de transição + som de desbloqueio. |
| **04,5–06,2 s** | 1,7 s | **Quadro Escrito 01** | **Quadro Temático de Tela Cheia** (`astral-frame.svg` sobre céu de obsidiana e astrolábio). | `✦ SANTUÁRIO ASTRAL NAVEGÁVEL ✦`<br>**6 Camadas de Sinergia Conectadas**<br>`[✦ Fé]  [👥 Fiéis]  [🔥 Fervor]  [💎 Relíquias]  [👁 Gnose]` | Subida rítmica da trilha. |
| **06,2–12,5 s** | 6,3 s | **Tomada 02 · Culto Vivo & Tabuleiro** | **Pátio dos Fiéis** repleto de devotos caminhando; coleta ao vivo de um **Pedido de Milagre** + clique em **Converter Máximo** → *pan/zoom* fluido pelo tabuleiro espacial até o **Altar da Encarnação**, ativando **Bênção 2× Fé/s** e evoluindo o Avatar (`10.000× Fervor/s`). | **Placa em gameplay:**<br>**PÁTIO DOS FIÉIS & ENCARNAÇÃO**<br>*Compra em massa · Milagres ativos · 5 Avatares até 1e15× Fervor/s* | Passos/coro sutil, coleta de milagre e pulso da Bênção 2×. |
| **12,5–19,0 s** | 6,5 s | **Tomada 03 · Motor Exponencial** | No altar **Fervor Sagrado**, compras rápidas em sequência nos **6 Ritos** elevando multiplicadores (`×21,7` → `×85+`) → *pan* curto para **Opus Magnum**, acionando **Transmutar Fé** em Fragmentos e restaurando **Relíquias** (*Anel de Draupnir* e *Arca da Aliança*). | **Placa em gameplay:**<br>**6 RITOS & 6 RELÍQUIAS MÍTICAS**<br>*Transmute Fé em Fragmentos · Gaste sem perder o bônus do pico* | Cliques rápidos de upgrade + som alquímico de Transmutação. |
| **19,0–20,8 s** | 1,8 s | **Quadro Escrito 02** | **Quadro Temático de Tela Cheia** com destaque em violeta astral (`--astral-light: #c3baf0`) e dourado. | `✦ ASCENSÃO GNÓSTICA & AUTOMAÇÃO ✦`<br>**Reinicie o Ciclo. Eternize o Poder.**<br>*18 Nós Permanentes · Automações Independentes · 24h Offline* | Acorde místico de Ascensão. |
| **20,8–27,5 s** | 6,7 s | **Tomada 04 · Árvore Hermética** | **Câmara da Gnose** aberta: assimilação ao vivo de nós permanentes (cards virando violeta `ASSIMILADO`: *Culto Autônomo*, *Ruptura Automática*, *Cripta Eterna*), ativação dos seletores **Auto-Fiéis / Auto-Ritos / Auto-Relíquias** e bônus global saltando (`×8,5` → `×34+`). | **Placa em gameplay:**<br>**ÁRVORE HERMÉTICA DE GNOSE**<br>*Auto-Fiéis, Auto-Ritos, Auto-Selos e preservação de Relíquias* | Selos gnósticos assimilados em sequência. |
| **27,5–29,2 s** | 1,7 s | **Quadro Escrito 03** | **Quadro Temático de Tela Cheia** com filete âmbar/carmim (`--ember` / `--danger`). | `✦ O JULGAMENTO DOS DEUSES ✦`<br>**Sua Economia Alimenta o Combate**<br>*Enfrente Anúbis, Hades, Odin e o Caos Primordial no tabuleiro* | Corte dramático para `boss_battle.mp3`. |
| **29,2–36,0 s** | 6,8 s | **Tomada 05 · Duelo dos Guardiões** | **29,2–32,4 s:** Arena de **Anúbis** com círculo de Fiéis; surgem os dois pratos da Balança, aparo certeiro no prato mais pesado.<br>**32,4–36,0 s:** Corte seco para o **Caos Primordial**; os 3 selos orbitais surgem em arco e são aparados em sequência rápida (`COMBO!`). | **Placa em gameplay:**<br>**DUELOS ATIVOS & APAROS DE PRECISÃO**<br>*Subjugue os 4 Guardiões por até 10× Fé e Fervor permanentes* | Clímax de `boss_battle.mp3` + impactos dos aparos orbitais. |
| **36,0–40,0 s** | 4,0 s | **Quadro Final · Call to Action** | **Quadro Monumental de Encerramento** integrado à Tela Inicial com a Esfera Armilar viva ao centro e moldura `astral-frame.svg`. | `✦ CULT OF THE SPHERE ✦`<br>**Tudo é Mente. Toda devoção alimenta a Esfera.**<br>`[ INICIAR CULTO — JOGUE GRÁTIS NO NAVEGADOR ]`<br>*Desktop & Mobile · Save Local · Progresso Offline de 24h* | Impacto final + cauda reverberante nos últimos 1,2 s. |

---

## 4. Esquema Técnico de Produção (Como Vamos Criar o Vídeo)

Em vez de depender de gravação manual quadro a quadro com OBS ou compartilhamento de aba, podemos construir um **pipeline 100% automatizado, determinístico e reproduzível** dentro de `scripts/trailer/`, aproveitando o `chromium`, o `node` e o `ffmpeg` já instalados na máquina:

```mermaid
flowchart LR
    A["1. Perfis de Save & Cenas<br/>(scripts/trailer/cenas-anuncio.js)"] --> B["2. Overlay de Quadros HTML/CSS<br/>(theme-cosmic.css + astral-frame.svg)"]
    B --> C["3. Captura Headless Determinística<br/>(Vite + Chromium CDP @ 30/60 FPS)"]
    C --> D["4. Montagem & Mixagem de Áudio<br/>(FFmpeg: música + boss + SFX -> MP4)"]
```

### Etapa 1 — Coreografia Programática no Motor do Jogo (`scripts/trailer/cenas-anuncio.js`)
Criaremos perfis dedicados usando `SaveSystem.save(...)` e `window.cultGame` (sem alterar nenhuma regra do jogo em `src/`):
- **Tomada 01A / 01B:** Save limpo (`faithPoints: 1`) disparando `jogo.sphere.onSphereClicked()` nos milissegundos exatos, seguido de save avançado (`90.3Q Fé`, todos os Selos abertos, alta taxa `/s`) centralizado em `card-altar-sphere` no mesmo nível de zoom para um *match-cut* perfeito.
- **Tomada 02:** Save com Pátio populado + pedido de milagre ativo → coleta programática → clique em `Converter Máximo` → interpolação suave de câmera (`board` pan/zoom) de `card-followers` até `card-incarnation` → `incarnationTab.handleAltarClick()` ativando a barra `2×`.
- **Tomada 03:** Save focado em `card-fervor` disparando compras reais nos Ritos (fazendo as tags `xN` e o HUD subirem ao vivo) → pan suave para `card-relics` → clique em Transmutar + compra de Relíquias.
- **Tomada 04:** Save focado em `card-gnose` com saldo de Gnose calculado para clicar e assimilar 3 nós seguidos ao vivo (`Culto Autônomo`, `Ruptura Automática`, `Cripta Eterna`), exibindo a mudança imediata de cor para violeta (`ASSIMILADO`) e a ativação dos checkboxes de automação.
- **Tomada 05:** `bossBattleModal.openForBoss('boss_anubis')` e `openForBoss('boss_tiamat')` com `skipProcession()`, `spawnBossRift({ forceSpecial: true })` e cliques automáticos sincronizados no prato correto da balança e nos 3 selos orbitais.

### Etapa 2 — Quadros Temáticos Nativos em HTML/CSS (`scripts/trailer/quadros-anuncio.css` + DOM Overlay)
- Os **Quadros de Ato** e as **Placas de Mecânica** serão injetados em uma camada HTML sobre o próprio app (carregando `src/style.css`, `/assets/ui/astral-frame.svg`, `/assets/board/void-stars-*.svg` e `/assets/hud/*.svg`).
- Isso garante **100% de fidelidade tipográfica e cromática** com a interface real do jogo — a mesma textura obsidiana, o mesmo dourado `#c99a4e`, o mesmo violeta `#a99be0` e zero arte conceitual externa.

### Etapa 3 — Captura Limpa via Chromium + Chrome DevTools Protocol (`scripts/trailer/gerar-trailer-anuncio.mjs`)
- O script sobe o Vite localmente (`http://127.0.0.1:4177`), abre o `/run/current-system/sw/bin/chromium` em modo headless na resolução alvo exata (`1920×1080` para horizontal `16:9` e/ou `1080×1920` para vertical `9:16`), oculta cursores/menus de dev (`#test-menu-launcher`, tutoriais) e grava cada bloco com temporização exata.
- Além do gerador automático em `.mp4`, também podemos deixar as cenas registradas no painel de `npm run trailer` para inspeção visual a qualquer momento.

### Etapa 4 — Edição, Transições Curtas e Masterização (`ffmpeg`)
- Concatenação exata dos 10 blocos totalizando **40,0 s** com cortes secos nas batidas e *fades* curtos de `150 ms` na entrada/saída dos Quadros de Ato.
- **Trilha sonora em duas fases:**
  - `00,0 s – 27,5 s`: `public/assets/background_music.mp3` (fade-in suave, crescendo conforme a economia escala).
  - `27,5 s – 40,0 s`: Crossfade energético na entrada do Quadro 03 para `public/assets/boss_battle.mp3` acompanhando Anúbis, Caos Primordial e a tela final.
  - Camada de efeitos sonoros sincronizados nos timestamps das ações (cliques da Esfera, upgrades, assimilação de Gnose e aparos).
- **Saída final:** `gravacoes/trailer/anuncio-cult-of-the-sphere.mp4` (`H.264 High`, `CRF 18` para preservar linhas finas de gravura e texto dourado sem artefatos de bloco, `30` ou `60 fps`, `AAC 192 kbps`).
