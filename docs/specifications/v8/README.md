# V8 — Regras de jogo

Mundo vivo, itens, Pokédex, conquistas, incursões e eventos. Vale junto com as regras da [V7](../v7/README.md) e da [V6.2](../v62/README.md). Os números citados moram no código; aqui está o porquê.

## Elenco

- Uma espécie só existe no jogo com sprite licenciada: `sprites.json` define o elenco e `reference.json` traz os dados.
- Golpes, papel, passiva e estilo de selvagem saem de tipo e atributos. Linhas iniciais, Kleavor e Arboliva têm valores escritos à mão.
- Raridade em campo: total de atributos até 330 é comum, até 430 incomum, acima disso rara. Formas fortes exigem região de risco maior.
- Cada saída sorteia até 11 espécies do habitat. O **sal** da partida muda fauna e recompensas; o mapa não muda.

## Raridade restrita

`restricted(id)` recusa lendário, mítico, ultracriatura, paradoxo e espécie desconhecida. Guardiões e chefes de incursão também ficam fora dos sorteios. Um encontro restrito só nasce pela etapa de um evento com `exclusive`.

## Acesso

| Lugar | Exige |
|---|---|
| Floresta de Âmbar, Trilha Sul, Base Âmbar | nada |
| Trilha Norte, Memorial das Lanternas | Cap. 1 |
| Porto das Marés | Cap. 2 |
| Torre do Véu | Cap. 2 e Memorial |
| Vila da Caldeira, Gruta dos Ecos | Cap. 3 |
| Observatório | Cap. 4 |

A regra é `regionProblem`, lida pela tela, por `createExpedition` e pela sala cooperativa. No coop vale o progresso do anfitrião; quem não abriu o lugar ajuda, mas não conclui por si.

## Contadores

| Contador | Dura | Serve para |
|---|---|---|
| Nível da saída (Nv) | uma expedição | melhorias; evolução em campo nos níveis 3 e 6 |
| Nível de técnica | para sempre | aprender golpes; exigência do Cristal de Linhagem |
| Treino | para sempre | sair já na segunda forma |
| Domínio | para sempre | sair já na última forma: treino, técnica 5 e 1 cristal |

A evolução em campo é automática e acontece quando a melhoria é escolhida. Com mais de um ramo, vale o primeiro da fonte.

## Itens

- Todo item faz algo: usar em campo, valer na partida, ser vendido, ser estudado ou evoluir. `validateItems` recusa o resto.
- Frutas e tônicos vão para a barra (Z, X, C, V). Uso sem efeito é recusado e não gasta. O que sobrar volta na extração; na derrota, tudo se perde.
- Coleta e queda vão para a bolsa pendente e só viram estoque com a extração.

## Drops

- `rollLoot` é o único sorteio. Cada fonte tem semente própria (`lootSeed` + identificador), então reabrir, reconectar ou mudar a ordem não troca o resultado.
- Cada sorteio decide: há drop, qual raridade, qual item, quanto. Raridade sem item elegível no habitat cede o peso às demais, e `oddsOf` mostra as chances já corrigidas.

| Fonte | Sorteios | Rende | Comum | Incomum | Raro | Épico | Lendário |
|---|---|---|---|---|---|---|---|
| Baú de campo | 2 | 100% | 45% | 42% | 11% | 1,8% | 0,2% |
| Baú de incursão | 3 | 100% | 20% | 42% | 30% | 7,3% | 0,7% |
| Selvagem | 1 | 26% | 76% | 21% | 2,8% | 0,2% | — |
| Guardião | 2 | 100% | 20% | 44% | 30% | 5,6% | 0,4% |
| Fruteira | 1 | 100% | 82% | 16% | 2% | — | — |
| Ervas | 1 | 100% | 50% | 45% | 5% | — | — |
| Veio mineral | 1 | 100% | 68% | — | 27% | 4,8% | 0,2% |
| Pesca | 1 | 100% | 52% | 40% | 7,4% | 0,6% | — |

As colunas de raridade são condicionais: um selvagem rende item raro em 26% × 2,8% ≈ 0,7% das derrotas.

## Efeitos

Agilidade, Couraça, Regeneração, Foco, Lentidão, Veneno, Queimadura, Atordoado e Fragilidade. O relógio é o da simulação. Reaplicar renova; só o veneno acumula, até 3. Atordoar dá 4 s de imunidade e não afeta guardião. Contido na esfera, o tempo do efeito para. Cair limpa tudo.

Ordem do dano: atributos, passivas, efeitos, tipo, um arredondamento. A imunidade de tipo vale para a técnica; o golpe básico sempre causa ao menos metade.

## Campo

- **Fruteira, erva e veio:** uma vez por saída.
- **Pesca:** lance, espere a boia afundar, puxe na janela. Sair do lugar ou errar o tempo solta a linha, e o ponto continua livre.
- **Capim alto:** agita antes de alguém sair. No máximo três vezes por área, com espera.
- **Teto da gruta:** área marcada 1,2 s antes da queda.

## Incursões

Etapas de quatro tipos: investigar, acender na ordem, ressoar no prazo e vencer o chefe. Portões são colisão real. Caindo depois do primeiro portão, a equipe recomeça dele uma vez, com 60% da vida. A primeira conclusão paga uma recompensa única; repetir rende o baú de incursão.

| Lugar | Diferencial | Chefe |
|---|---|---|
| Memorial das Lanternas | ordem escondida nas inscrições | — |
| Torre do Véu | três salas em linha | Chandelure |
| Gruta dos Ecos | anel com prazo de 40 s e teto instável | Gigalith |

## Eventos

Pista na aba Desafios → marcos → material → investigação → chefe. São individuais e não expiram.

| Evento | Onde | Custo | Encontro | Captura |
|---|---|---|---|---|
| Vigília da Sombra | Memorial | 3 Essências do Véu | Marshadow | até 25% da vida, 45% por esfera |
| Vigília do Vento Alto | Observatório | 1 Estilhaço Celeste | Tornadus | até 25% da vida, 40% por esfera |

Vencer sem capturar resolve o evento. Para tentar de novo, é preciso outro material.

## Pokédex e conquistas

- **Avistada:** a até 9 m e à vista, uma vez por criatura. Vale mesmo na derrota.
- **Registrada:** capturada, evoluída ou usada em uma saída com extração.
- **Estudada:** 12 de pesquisa depois do registro.
- O total mostrado são as espécies que vivem nas regiões e suas evoluções. Encontros especiais não aparecem antes de vistos.
- Conquista lê um fato do progresso (`metricOf`), nunca a tela. Alcançar é permanente; o resgate paga uma vez.
