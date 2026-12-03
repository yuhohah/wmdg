# Cult of the Sphere — O peso da fé

Trailer vertical para quem ainda não conhece o jogo. Grave em 9:16, a 1080 × 1920. As cinco primeiras tomadas continuam animadas por dois segundos após a ação, antes do próximo corte. A voz começa baixa, como alguém tentando se lembrar de um deus esquecido. Ela ganha força quando surge o primeiro fiel. Deixe Anúbis, o Caos Primordial e os selos orbitais ocuparem a tela antes da última chamada.

| Montagem | Tomada | Gameplay e ponto de corte | Locução |
| --- | --- | --- | --- |
| 00–07 s | 01 · O primeiro toque | Abra direto na Esfera. Deixe o primeiro toque soar sozinho. Nos dois seguintes, mostre a Fé surgindo. | “Quanto vale um deus… quando ninguém se lembra dele?” |
| 07–15 s | 02 · O primeiro fiel | Corte para o Pátio vazio. Após um segundo, entra o primeiro fiel. Sustente o plano enquanto ele caminha e a Fé começa a subir. | “Basta um fiel. E sua fé continua crescendo.” |
| 15–23 s | 03 · A bênção | Salte para o Altar da Encarnação. No primeiro pulso aparece a bênção de 2×. No segundo, deixe o olhar acompanhar a barra. | “Agora, suas bênçãos têm um corpo.” |
| 23–33 s | 04 · A balança de Anúbis | Corte seco para o círculo de combate. Quando surgirem os dois pratos, clique no de maior peso. Segure o plano para mostrar a resposta do golpe. | “Mas, diante de Anúbis… quanto pesa a fé do seu culto?” |
| 33–43 s | 05 · O Caos Primordial | Corte para o círculo de combate do Caos Primordial. Quando surgirem os três selos orbitais, apare-os em sequência e sustente a resposta do impacto. | “E quando o próprio Caos despertar… sua Esfera imporá ordem ao infinito?” |
| 43–48 s | 06 · Iniciar culto | Volte à tela inicial. Deixe o título, a Esfera e o botão **INICIAR CULTO** visíveis por cinco segundos. | “Cult of the Sphere. Inicie seu culto.” |

**Som e legendas.** Preserve o som do primeiro toque e abra uma pausa na voz quando os pratos surgirem. Use a locução como legenda nas quatro primeiras tomadas. No duelo, mantenha a legenda longe dos pesos. Na última, o título e o convite já estão na interface. Deixe o segundo final só com a imagem e a cauda do áudio.

## Gravar ou repetir uma tomada

1. Na raiz do projeto, execute `npm run trailer`. O painel abre em `http://127.0.0.1:4177/scripts/trailer/`. Use essa origem exclusivamente para a demonstração. Cada tomada carrega seu próprio progresso preparado.
2. Ajuste a área da aba para 9:16, por exemplo 540 × 960 em uma tela com escala 2×. Selecione uma tomada e use **Ensaiar sem gravar** para conferir o enquadramento.
3. Clique em **Compartilhar esta aba para gravar**, selecione a própria aba do painel e marque a opção de compartilhar áudio. Verifique se o painel indica **Aba conectada com áudio**.
4. Clique em **Gravar tomada** e mantenha a aba em primeiro plano. Há dois segundos de preparação antes da captura. Na tomada 04, o script chama o ataque especial de Anúbis aos dois segundos. Você escolhe e toca no prato. Nas demais, os scripts executam as ações. O painel reaparece ao final da janela.
5. Baixe o clipe pelo link antes de fechar ou recarregar a página. Você pode repetir qualquer tomada em qualquer ordem. Na montagem, una os cinco arquivos em ordem numérica e grave a voz por cima.
6. Para usar o OBS, capture a janela, inicie a gravação antes de clicar em **Ensaiar sem gravar** e corte o painel e a preparação na edição. Use as durações da tabela.

Os tempos, os perfis de progresso e os comandos de gameplay ficam em [cenas.js](../scripts/trailer/cenas.js). A captura e a exportação ficam em [gravacao.js](../scripts/trailer/gravacao.js).
