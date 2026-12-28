# V6.2 — Relatório de estabilização (ST01–ST12)

- **Data:** 27/12/2026. **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Ambiente:** Linux, 2 núcleos, sem GPU (SwiftShader), Chromium headless pelo Playwright 1.66.1, PostgreSQL 16, Node 22, Blender 5.2.5 (`bpy`). Nada foi rodado no Windows do proprietário.
- **Leia junto:** [regras](../../specifications/v62/README.md) · [ADR 006](../../architecture/adr/006-single-progress-domain.md) · [matriz funcional](matrix.md) · [prompt](../../prompts/stabilization/PROMPT-V6.2-ESTABILIZACAO.md)

## Achados F01–F12

| ID | Antes | Depois |
|---|---|---|
| F01 | 154 arquivos só no disco | Commit `0a78e2b`, enviado e na `main` |
| F02 | Defesa em outro mapa liberava capítulo (reproduzido) | Partida recusa a combinação; o resultado é conferido de novo |
| F03 | Estoque inteiro valia em toda saída, sem gasto | Mochila de 5, 3 e 1, gasta uma vez na partida |
| F04 | Coop sem campanha, itens, mapa ou escolha | Os quatro funcionam, provados com 2 e 4 clientes |
| F05 | Golpes só em dados | Aprender, equipar e usar; 9 golpes com comportamento |
| F06 | Passivas só em texto | 6 passivas lidas pelo núcleo; o texto sai dos mesmos números |
| F07 | Pesquisa sem uso | Relatórios de habitat e estudo de técnica |
| F08 | Clínica só diálogo | Preparo clínico: o primeiro a cair se levanta uma vez |
| F09 | Dava para subir no pedestal | Sólido nos sete mapas; relíquia alcançável por todos os lados |
| F10 | Sem favicon | ICO e SVG próprios; 200 em dev e no build |
| F11 | E2E 7 de 16 | E2E 19 de 19 no mesmo navegador; o favicon era a única causa |
| F12 | Sem comprovação | Coop em navegadores reais comprovado. GPU física e pessoas seguem pendentes |

## Falhas extras encontradas na auditoria

1. **Vitória grátis na Base Âmbar.** Guardiões terminava em 3 ticks com 20 créditos, porque a base não tem inimigos. Modos de combate agora são recusados ali. O treino na base também não tinha alvo; agora tem.
2. **Ondas de guardiões puladas.** Ficar em cima do ponto de nascimento impedia o guardião de nascer e a onda contava. Agora ele nasce ao lado.
3. **Bônus dos desafios pós-campanha** existia nos dados e nunca era pago.
4. **Jogador desconectado travava a extração** do grupo.
5. **Coleção não era salva na conta online.** Capturas de extrações antigas foram recuperadas pela migração.
6. **Nível sem melhorias a oferecer** pulava a evolução.
7. **Manual** dizia 1,5× e 0,75× para tipos; o combate usa 2× e 0,5×.
8. Botão selecionado sob o cursor ficava com texto branco em fundo branco.

## Situação por etapa

| Etapa | Situação | Prova |
|---|---|---|
| ST01 | PASS | Hash remoto igual ao local; busca por segredos sem ocorrência |
| ST02 | PASS | 7 testes de regra, E2E das três trocas, protocolo com jogador inelegível |
| ST03 | PASS | Estoques 0, 1, 5, 6 e 99; compra concorrente e pedido repetido no PostgreSQL |
| ST04 | PASS | E2E 19 de 19 sem nenhum filtro de erro de console |
| ST05 | PASS | Duas sessões seguidas em mapas distintos com compra entre elas |
| ST06 | PASS | Cada golpe testado no alcance e fora dele; E2E pela interface |
| ST07 | PASS | Caso com e sem para cada passiva jogável |
| ST08 | PASS | Unitários, integração e E2E |
| ST09 | PASS | Compra, gasto, uma reanimação e derrota na segunda queda |
| ST10 | PASS | 16 direções com esquiva nos sete mapas. GLBs idênticos byte a byte; só o manifesto mudou |
| ST11 | PASS | [Matriz](matrix.md), com limites declarados |
| ST12 | PARCIAL | Soak de 90 min concluído; faltam GPU física e pessoas |

## Comandos

| Comando | Resultado |
|---|---|
| `qa:boundaries`, `typecheck`, `lint`, `assets:validate`, `qa:sprites`, `qa:docs`, `build` | Aprovados |
| `qa:unit` | 132 (eram 75; 57 novos) |
| `test:integration` | 2, com 4 recompensas, 5 compras e 3 partidas concorrentes |
| `QA_SLOW=4 pnpm test:e2e` | 19 de 19, duas vezes (8,5 e 7,9 min) |
| `qa:coop:protocol` 2 e 4 | Aprovado |
| `qa:coop` e `qa:coop4` | Aprovado pela primeira vez: 56 s e 254 s, com queda e volta |

**Retentativas.** A primeira versão do protocolo com quatro clientes reprovou 5 de 10 execuções. Uma foi o limite de cadastros por minuto; três foram a checagem da captura simultânea; a primeira ficou sem mensagem registrada. Com o detalhe impresso, a causa apareceu no próprio teste: ele exigia uma única esfera gasta, mas outro jogador pode lançar em um alvo vizinho. A regra do teste passou a ser uma captura por alvo e uma esfera por lançamento.

**Asserções alteradas.** O teste da clínica deixou de clicar no descanso, que não existe mais. Os testes que passavam a missão por fora passaram a gravá-la no resultado. O Tônico agora precisa ter saído na mochila.

## Soak

**90,9 minutos, 88 rodadas, 176 sessões completas, zero falhas.** Quatro clientes ativos por protocolo, sem renderização, contra o mesmo processo da API, no commit `e2004e9`. Memória entre 212 e 223 MB, simulação entre 59,5 e 61,6 ticks por segundo, 136 s de CPU no total. São robôs, não pessoas, e não há navegador nem GPU nesta medição. Dados em [coop4-soak.json](coop4-soak.json).

Uma tentativa anterior foi descartada aos 12 minutos: a API estava em modo de desenvolvimento e reiniciou quando um arquivo foi editado.

## Evidência visual

- [telas.jpg](evidence/telas.jpg): preparação com aviso de missão, laboratório, golpes e sala cooperativa.
- [golpes-quadro-a-quadro.jpg](evidence/golpes-quadro-a-quadro.jpg): os quatro golpes novos. Laboratório, avançado tick a tick.
- [coop-melhoria-e-pedestal.jpg](evidence/coop-melhoria-e-pedestal.jpg): oferta de melhoria com a luta em andamento.
- [coop-2-resultado.png](evidence/coop-2-resultado.png) e [coop-4-resultado.png](evidence/coop-4-resultado.png): fim das sessões em navegadores reais.

## Decisões tomadas

As regras não definiam estes pontos. Todos são números em `campaign.ts`, `moves.ts`, `passives.ts` e `worlds.ts`.

- O que sai na mochila é gasto na partida, não no uso. É simples de entender e igual no solo e no coop.
- Uma técnica por criatura. Uma barra com quatro golpes exigiria novo balanceamento e é assunto da V7.
- Campanha individual em cooperação: ajudar é permitido, avançar exige o capítulo anterior.
- A clínica não cura, porque a vida já começa cheia. Criar desgaste só para justificá-la pioraria o jogo.

## Pendências

1. GPU física no Windows e playtest humano.
2. Cap. 3 a 5 jogados em sequência.
3. Balanceamento dos golpes e passivas novos com pessoas.
4. Liberação da Trilha Norte e do Porto: ver a divergência na matriz.
