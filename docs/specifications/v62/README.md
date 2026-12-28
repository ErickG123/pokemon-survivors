# V6.2 — Regras de estabilização

Fonte executável: `packages/game-content/src/{campaign,moves,passives,worlds}.ts` e `packages/contracts/src/progress.ts`. Se este texto divergir do código, o código vale e o texto está errado.

## Missão de campanha

- Uma missão só vale com a região, o modo Expedição e o contrato dela, com o capítulo anterior concluído, e só conta com extração.
- Mudar qualquer um dos três na tela tira a missão da seleção e avisa.
- O bônus é pago uma vez. Repetir a missão paga a recompensa comum.
- Capítulos liberados sem extração compatível no histórico são apontados em Configurações. **Nada é revogado.**

## Suprimentos

| Item | Por saída | Estoque | Efeito |
|---|---|---|---|
| Esfera de Campo+ | 5 | 99 | +2 esferas cada |
| Kit de Primeiros Socorros | 3 | 99 | +15 de vida máxima cada |
| Tônico de Pesquisa | 1 | 99 | +20% de pesquisa se extrair |
| Preparo clínico | 1 | 1 | O primeiro a cair se levanta com 40% da vida, uma vez |

- O jogador escolhe quanto levar. O que leva é gasto na partida, com sucesso, derrota ou abandono. Só um erro ao carregar a região não gasta.
- Os antigos limites de compra (5 e 3) viraram limite de mochila, válido para qualquer origem. Estoques acima de 99 são preservados e só deixam de crescer.
- Treino livre não leva nem gasta.
- Em cooperação, as esferas somam ao grupo; kit, tônico e preparo valem para quem levou. A coleta é de quem pegou. Se o servidor for encerrado no meio da sessão, a mochila volta.

## Golpes

- Um golpe de técnica por criatura, na tecla de técnica. A pesquisa de cada saída (sem bônus) vira experiência para as linhas que participaram. Nível 2 aos 40, nível 3 aos 120.
- No nível 3, as linhas de Sprigatito, Fuecoco, Quaxly e Arboliva aprendem o segundo golpe para sempre.
- Equipar só fora de campo. A evolução mantém o golpe e a recarga.

## Passivas

Valem para a equipe, nunca para selvagens. Ordem: poder → atributos → passiva de ataque → passiva de defesa → tipo → um arredondamento.

## Pesquisa

- `research` é o total histórico e nunca diminui. O saldo é `research - researchSpent`.
- Relatório de habitat (30, 45, 60 e 75): mostra raridade, lugar, horário, clima e nível das espécies comuns. Nunca mostra guardiões.
- Estudo de técnica (30): 40 de experiência. Só é oferecido a quem ainda tem golpe a aprender.

## Cooperação

- O anfitrião escolhe região, modo (Expedição, Defesa, Guardiões) e contrato, dentro do que ele liberou. Treino e Sem fim são só locais: o primeiro não tem recompensa, o segundo não tem fim.
- Cada jogador avança a própria campanha. Quem não tem o capítulo anterior ajuda e recebe a recompensa comum.
- Melhoria: oferta individual por 20 s; sem resposta, vale a primeira. Quem volta de uma queda recebe a oferta ainda aberta.
- Três segundos sem conexão: a criatura passa a acompanhar o grupo e deixa de travar a extração. Quem ficou conectado menos da metade da sessão não recebe recompensa.
- O progresso da conta é separado do save do navegador.

## Mundo

- A base da relíquia é sólida nos sete mapas (`kind: "relic"`), e a investigação alcança por qualquer lado. O guardião nasce ao lado dela.
- A Base Âmbar é segura: aceita Pesquisa e Treino.
