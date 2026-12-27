# RV01 — Baseline independente e backlog priorizado

- **Data:** 2026-12-26. **Base:** commit `3dbe847` (V6.1) mais as alterações locais do World Overhaul V2, ainda sem commit.
- **V7 (P128–P144):** não existe no repositório. Não há prompt, código ou relatório. A revisão partiu do estado V6.1 + World Overhaul V2.
- **Método:** percurso por teclado e mouse em Chromium 1280×720 nos sete mapas, seeds dos manifestos, equipe 906/909/912, save de QA importado pela tela de Configurações (`tools/qa-visual-journey.mjs`). O estado foi apenas lido.
- **Renderer:** SwiftShader, sem GPU física. Serve para comparar antes e depois, não para certificar FPS.
- **Resolução típica do proprietário:** não informada. Foram usadas 1280×720 e 1920×1080.

## Sintomas dos snapshots antigos

| Sintoma | Classificação | Observação |
|---|---|---|
| Faixa de fundo no rodapé | Já corrigido | World Overhaul V2 |
| Barra de elite no spawn | Já corrigido | Aparece por proximidade ou dano |
| Céu/vazio no limite do mapa | Reproduzido | Água terminava em retângulo com corte seco sobre um plano liso |
| Árvores primitivas repetidas | Reproduzido | Icosaedros e cones sem ramificação; mesma receita em todos os biomas |
| Trilhas que acabam no nada | Reproduzido | Continuação norte de todos os mapas; desvios cruzavam o rio sem ponte |
| Terreno plano | Reproduzido | Havia relevo na malha, mas o apoio lógico era plano: pés dentro dos morros |
| Ruína cinza sem detalhe | Reproduzido | Duas pilhas de cubos e uma laje |
| Marcador enorme | Reproduzido | Disco amarelo chapado na extração, igual em qualquer estado |
| Sprite sobreposto/flutuando | Reproduzido | Companheiros sobre o líder; no spawn, sombra sem sprite enquanto o atlas carregava |
| UI verde com texto pequeno | Reproduzido | Texto de 9–11 px; rótulos internos visíveis (`forest`, `Requer ch3_cleared`, `Space`) |
| Recorte à direita | Não reproduzido | 1280 a 2560 px sem recorte |
| Efeitos pouco legíveis | Reproduzido | Mesmo anel para golpe, ataque, captura, esquiva e item |
| Captura estranha | Reproduzido | Sem arremesso nem desfecho; a escolha de melhoria abria no mesmo instante |

## Backlog

| ID | Prio | Problema | Causa e path | Aceite | Estado |
|---|---|---|---|---|---|
| B01 | P0 | Rio e lava atravessáveis a pé | Água sem regra em `packages/game-core/src/movement.ts` | Líquido bloqueia, pontes passam | Corrigido e testado |
| B02 | P1 | Relevo desenhado diferente do apoio | `supportAt` plano com trilhas antigas fixas (`grounding.ts`) | Uma fonte para malha, apoio, navegação e minimapa | Corrigido e testado |
| B03 | P1 | Botão "Ataque" do HUD disparava a técnica | `HudRoot.tsx` chamava `skill` | Botão ataca | Corrigido |
| B04 | P1 | Tônico de Pesquisa vendido sem efeito | Nenhum código lia `research_tonic` | +20% na extração, como descrito | Corrigido e testado |
| B05 | P1 | `Auto` no coop não chegava ao servidor | Comando sem `autoAttack` em `main.tsx` e `room.service.ts` | Toggle vale online | Corrigido |
| B06 | P1 | Alvo sob captura seguia agindo e apanhando | `captureSuspend` só filtrava o auto-ataque do líder | Contenção por criatura, válida para todos | Corrigido e testado |
| B07 | P1 | Captura recusada por causa do selvagem mais próximo | `resolveCapture` não procurava elegíveis | Prioriza o elegível mais próximo | Corrigido e testado |
| B08 | P1 | Evolução sem efeito visual | Evento emitido no tick já consumido e fora da lista de efeitos | Sequência própria visível | Corrigido e testado |
| B09 | P1 | Melhoria cobria a captura; Esc abria pausa escondida | `step` e atalhos em `main.tsx` | Uma janela por vez | Corrigido e testado |
| B10 | P1 | Sete mapas com a mesma aparência | `generate_scene.py` | Topologia, marco e paleta próprios | Corrigido |
| B11 | P1 | Interface de sistema administrativo | `style.css`, componentes | Linguagem visual de jogo | Corrigido |
| B12 | P1 | Ataque começava no meio do clipe; inimigo sem preparação | Quadro calculado por `tick % total` | Clipe começa no golpe e segue o windup | Corrigido |
| B13 | P2 | Ator gruda em pedra redonda | `moveActor` por eixos separados | Contorna quinas | Corrigido e testado |
| B14 | P2 | Companheiros lentos, empilhados e girando com a mira | Seguidor direto sem desvio | Formação estável, rastro e separação | Corrigido e testado |
| B15 | P2 | GLB, manifesto e JSON copiados à mão | `generate.mjs` não publicava | Um comando publica e valida | Corrigido |
| B16 | P2 | Mundo inteiro em cada snapshot coop | `room.service.ts` | Enviado só em start/lobby | Corrigido |
| B17 | P2 | `learnset` e `equippedMoves` sem uso no jogo | Dados em `progression-v6.ts` sem ligação com o núcleo | Aprender, equipar e usar | **Aberto** |
| B18 | P2 | Clínica é apenas narrativa | Vida sempre começa cheia | Serviço com efeito ou texto honesto | Texto ajustado; regra aberta |
| B19 | P3 | O líder pode subir no plinto da relíquia | Objetivo precisa continuar alcançável | Plinto sólido com alcance de interação | **Aberto** |
