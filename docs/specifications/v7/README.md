# V7 — Regras de jogo

Fonte executável: `packages/game-content/src/{moves,foes,progression-v6}.ts` e `packages/game-core/src/{combat,capture,foes,pois}.ts`.

## Golpes

- Do clique ao acerto: 3 a 6 ticks no básico, 6 a 13 na técnica. Brasa, Jato d'água e o básico de Fuecoco e Arboliva são projéteis.
- Preparar técnica reduz o passo a 55%. A esquiva cancela o que ainda não saiu e devolve a recarga.
- Nada atravessa parede. Quem está esquivando deixa o tiro passar.

## Selvagens

| Espécie | Jeito de lutar |
|---|---|
| Arboliva | Corpo a corpo, círculo de 2,1 m |
| Quaxly | Corpo a corpo rápido, círculo de 1,9 m |
| Fuecoco | Atira de até 7 m e recua |
| Sprigatito | Investe em linha |
| Kleavor (guardião) | Corte em volta e investida a distância; abaixo da metade da vida, mais rápido e mais amplo |

- Percebem a 9 m com visão, ou a 4 m de qualquer jeito. Avisam por 0,4 s, chamam quem está a 5 m e desistem longe de casa.
- O aviso no chão é um compromisso: acerta quem estiver na área no fim, e só.
- Risco: +25% de vida e +12% de dano por ponto acima de 1. Em grupo, o guardião ganha 60% de vida por jogador a mais.
- Entrada e círculo de extração não recebem reforços a menos de 7 m.

## Captura

| Etapa | O que acontece |
|---|---|
| Recusa | Muita vida, longe, obstáculo, exclusivo, sem alvo ou sem esfera. Não custa nada |
| Lançamento | Gasta uma esfera e prende o alvo, que não age nem sofre dano |
| Contenção | 82 ticks. Nada revela o resultado, porque ele não existe |
| Desfecho | Sorteio único: garantida com 35% de vida ou menos, 90% até 70% |
| Falha | O alvo volta a lutar depois de um instante e pode ser tentado de novo |
| Saída encerrada antes | Expira: esfera gasta, nada registrado |

## Mundo

- Cada região tem três amostras (+8 de pesquisa cada) e um baú (um suprimento), uma vez por saída. Só contam se a equipe extrair.
- Na Base Âmbar, os quatro prédios abrem os serviços do menu, com as mesmas regras. Só no jogo local.
- Cap. 5: a relíquia só responde depois que o guardião cai.
- Defesa e Guardiões terminam pelas próprias regras, nunca pela extração.

## Primeiros passos

Sete dicas que se completam quando a ação acontece, em qualquer ordem. Também marcam as lições do manual. Dá para dispensar e pedir de novo.
