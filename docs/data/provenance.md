# Dados e proveniência

O catálogo local em packages/game-content/data/catalog.json é uma fotografia da PokéAPI. tools/import-catalog.mjs registra a importação. Dados de referência e balanceamento próprio ficam separados em packages/game-content/src/index.ts.

O importador tools/import-sprites.mjs usa a revisão fixada do PMD SpriteCollab. Ele verifica créditos de cada animação, preserva os PNG e grava hashes, dimensões e âncoras extraídas das sombras de origem. Os créditos exibidos na ajuda vêm de credits.json. A licença das contribuições não transfere direitos sobre Pokémon.

Não há consulta externa durante gameplay. Atualizações de catálogo e sprites são operações explícitas de desenvolvimento e exigem revisão de direitos e testes qa:sprites.
