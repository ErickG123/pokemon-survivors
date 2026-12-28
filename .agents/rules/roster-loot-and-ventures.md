# Elenco, recompensas e incursões

Leia antes de mexer em espécie, encontro, item, drop, efeito, Pokédex, conquista, masmorra ou evento. O detalhe está nas [regras da V8](../../docs/specifications/v8/README.md).

## Elenco e licença

- Espécie entra só por `pnpm sprites:import` e depois `pnpm reference:import`. Nunca adicione PNG à mão.
- Contribuição sem licença ou com crédito `CHUNSOFT` (extraída de jogo) não entra. Quadro ausente não é inventado.
- Não desenhe personagem, esfera ou logotipo existente. Itens e cenário são originais.
- Dado ausente na PokéAPI é ausência, não prova. Não o transforme em valor padrão.

## Encontros

- `restricted` falha fechado. Lendário, mítico, especial ou desconhecido só nasce em evento com `exclusive`.
- Toda espécie comum precisa de uma região onde apareça; o teste confere.

## Recompensa

- Só `rollLoot` sorteia item, com `lootRoll(run, fonte)`. O renderer e o cliente nunca sorteiam nem informam tabela.
- Informe chance por sorteio e chance condicional em separado. Depois de mudar tabela, some 10 000 e suba `revision`.
- Item sem função não entra no catálogo. Revenda nunca paga mais que a compra.
- Uso recusado não gasta. Coleta só vira estoque com a extração.

## Efeitos

- Aplique por `applyEffect` e leia por `modOf`. Não some nem subtraia atributos do ator.
- Dano contínuo passa por `wound`, a única porta de queda.

## Fatos

- Pokédex e conquistas leem fatos do núcleo (`tally`, `notice`), nunca a tela. Todo ganho é idempotente por saída ou por operação.

## Incursões

- Descreva em `ventures.ts` do conteúdo; pontos, portões e postos vêm de `tools/blender/dungeons.py`.
- Toda incursão nova precisa passar em `delve`, no teste, só com comandos de jogador.
