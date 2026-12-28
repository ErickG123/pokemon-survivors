# Dados e proveniência

| Arquivo | Origem | Ferramenta |
|---|---|---|
| `packages/game-content/data/sprites.json`, `sprite-index.json`, `credits.json`, `sprite-coverage.json` | PMD SpriteCollab, revisão fixa | `pnpm sprites:import` |
| `packages/game-content/data/reference.json`, `reference-manifest.json` | PokéAPI, pelo espelho oficial `PokeAPI/api-data`, revisão fixa | `pnpm reference:import` |
| `packages/game-content/data/types.json` | PokéAPI, relações de dano por tipo | herdado do catálogo da V1 |

Rode os sprites antes dos dados: o elenco é definido pelos sprites. As duas ferramentas usam cache em `.cache/` e repetem o mesmo resultado. O relatório de cobertura está em [Dados importados da V8](../qa/v8/import.md).

O importador de sprites confere o crédito de cada animação, recusa o que não tem licença comunitária, preserva os PNG e grava hashes, dimensões e âncoras tiradas da sombra de origem. A licença das contribuições não transfere direitos sobre Pokémon.

Não há consulta externa durante o jogo. Atualizar é operação de desenvolvimento e exige revisão de direitos, `pnpm qa:sprites` e os testes.
