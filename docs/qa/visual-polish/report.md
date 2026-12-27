# Visual Polish — relatório da rodada RV01–RV09

- **Data:** 2026-12-26. **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Ambiente:** Linux, 2 núcleos, Chromium headless com SwiftShader, PostgreSQL 16, Blender 5.2.5 pelo pacote `bpy`. **Sem GPU física e sem teste no Windows do proprietário.**
- **Leia junto:** [baseline e backlog](baseline.md) · [direção visual](../../design/visual-direction.md) · [ADR 005](../../architecture/adr/005-unified-terrain-and-render-pipeline.md)

## Evidência inspecionada

| Arquivo | Conteúdo |
|---|---|
| [mapas-antes-depois-1.jpg](evidence/mapas-antes-depois-1.jpg) | Floresta (entrada e ruína), Trilha Norte, Trilha Sul |
| [mapas-antes-depois-2.jpg](evidence/mapas-antes-depois-2.jpg) | Costa, Base, Caldeira, Observatório |
| [menus-antes-depois.jpg](evidence/menus-antes-depois.jpg) | Título, preparação, coleção, resultado |
| [acoes-quadro-a-quadro.jpg](evidence/acoes-quadro-a-quadro.jpg) | Captura com sucesso e falha, evolução, folha, fogo, água, golpe básico, esquiva, telegraph |

As três primeiras vêm do jogo operado por teclado e mouse. A última é evidência de laboratório: núcleo e renderer reais avançados tick a tick, porque o navegador sem GPU roda a 5–12 quadros por segundo. A captura com sucesso e a evolução também foram reproduzidas no jogo normal. A falha de captura foi vista em laboratório e coberta por teste, não capturada em jogo normal.

## Medição comparável

`tools/qa-render-ab.mjs`, 1280×720, mesma máquina e equipe, 6 s por região. p50 / p95 / p99 em ms.

| Região | Antes | Depois | Draw calls por quadro |
|---|---|---|---|
| Floresta | 200 / 217 / 250 | 117 / 133 / 150 | 20,5 → 12,9 |
| Costa | 167 / 183 / 183 | 100 / 117 / 133 | 20,1 → 12,8 |
| Base | 150 / 167 / 183 | 100 / 133 / 133 | 20,0 → 9,0 |
| Caldeira | 167 / 233 / 233 | 83 / 100 / 150 | 19,5 → 12,8 |
| Observatório | 200 / 233 / 283 | 100 / 133 / 167 | 18,1 → 11,8 |

O ganho vem da troca de PBR por shaders próprios e de menos draw calls, apesar de cerca de 7× mais triângulos (de ~20 mil para ~70–160 mil). Em GPU física a proporção pode ser outra. O heap ficou estável após 8 trocas de região (42,1 MB antes e depois). Os GLBs cresceram de 0,6–1,7 MB para 2,4–5,7 MB cada.

## Coop

`tools/qa-coop-protocol.ts`, contra API, WebSocket e PostgreSQL reais, sem renderização.

| Clientes | Resultado | Captura simultânea | Reconexão | Persistência |
|---|---|---|---|---|
| 2 | Extração | 2 tentativas, 1 captura, 1 esfera | Estado atual recuperado | Igual para todos |
| 4 | Extração | 4 tentativas, 1 captura, 1 esfera | Estado atual recuperado | Igual para todos |

`qa:coop` e `qa:coop4`, que abrem 2 a 4 navegadores, **não concluíram nesta máquina** por falta de quadros: o robô passava do alvo. Os scripts foram adaptados (rota do núcleo, passos proporcionais), mas a conclusão deles não foi demonstrada. O E2E com dois navegadores entrando na mesma sessão passa.

## Scorecard

Avaliação por evidência, não medição objetiva nem playtest humano.

| Eixo | Antes | Depois | Evidência / limitação |
|---|---|---|---|
| Identidade e composição dos mapas | 1 | 3 | Sete layouts, marcos e trilhas com destino |
| Qualidade de geometria/materiais 3D | 1 | 2 | Kit próprio e chão pintado; copas ainda facetadas de perto |
| Luz, vegetação, água e animações ambientais | 1 | 2 | Sombra assada, vento, espuma, chuva; sombra não acompanha a hora do dia |
| Grounding, câmera e oclusão | 1 | 3 | Fonte única testada; erro de contato < 1e-5 m; trama sobre o líder |
| Animações e formação de personagens | 1 | 2 | Clipes sincronizados; só existem Idle, Walk e Attack autorizados, sem Hurt ou KO dedicados |
| Combate e resposta das ações | 1 | 2 | Forma por elemento, telegraph, números; sensação em 60 fps não avaliada |
| Captura e evolução | 1 | 2 | Sequências completas; aprender e equipar golpes segue aberto |
| Menu e UI de preparação/serviços | 1 | 3 | Telas revistas; cooperação e laboratório herdaram o estilo sem redesenho próprio |
| HUD de gameplay e acessibilidade | 1 | 2 | Contraste alto, foco preso, teclas em português; sem teste com leitor de tela |
| Performance e estabilidade | 1 | 2 | Quadro 33–50% mais rápido em software; GPU física pendente |

## Testes

| Comando | Resultado |
|---|---|
| `qa:boundaries`, `typecheck`, `lint` | Aprovados |
| `qa:unit` | 75 aprovados (eram 54; 21 novos em `tests/visual-polish.test.ts`) |
| `test:integration` | 2 aprovados com PostgreSQL |
| `assets:validate`, `qa:sprites`, `qa:docs`, `build` | Aprovados |
| `QA_SLOW=4 pnpm test:e2e` | 16 aprovados na execução final (6,2 min); campanha e economia repetidas 3 vezes cada, 6 de 6 |

**Retentativas.** Com os prazos originais, campanha, economia e combate falharam aqui; no baseline, a mesma seleção também falha nesta máquina. Com o prazo ampliado, a campanha ainda travou: o robô tentava cruzar o rio fora da ponte. A investigação revelou três defeitos reais, corrigidos: um vão de 20 cm no fim da ponte, atores grudando em pedras redondas e o rótulo do volume apontando para o elemento errado.

Depois disso houve duas falhas intermitentes, ambas do robô de teste. Na economia, a janela de melhoria abriu entre a leitura do estado e o clique em "Interagir", e o clique esperou atrás dela; agora ele desiste e reavalia. Na campanha, a rota em grade de 2 m oscilava entre pilares; passou a usar um campo de distâncias de 1 m. Uma varredura de pontos dos sete mapas mostrou que não há beco sem saída a partir da entrada. A margem norte da Trilha Sul é cenário inacessível de propósito.

**Asserções alteradas.** As teclas em Configurações aparecem em português (`Espaço`, `B`). Combate espera o estado mudar em vez de tempo fixo. Os robôs usam a rota do núcleo.

## Pendências

1. **GPU física** no Windows: roteiro em [gpu-runbook.md](../v6.1/gpu-runbook.md).
2. **B17:** ligar `learnset` e `equippedMoves` ao núcleo. A coleção não promete isso ao jogador.
3. **Playtest humano:** legibilidade da luta com quatro ou mais inimigos e ritmo da captura (1,5 s).
4. **Soak de 90 min** com quatro clientes.
5. **B18 e B19:** função da clínica e plinto da relíquia.
6. Sons continuam sintéticos e simples; não foram revistos.
