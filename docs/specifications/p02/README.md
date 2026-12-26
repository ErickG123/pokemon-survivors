# P02 — Importação PokéAPI e pipeline de sprites permitidos

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P02-POKEAPI-SPRITES-CATALOGO.md)

## Objetivo

Construir catálogo local versionado e pipeline de conteúdo para sprites e retratos, com direitos, créditos, qualidade e disponibilidade rastreáveis. O gameplay não deve depender de API externa.

## Resultado local

Estado **PARCIAL**. Catálogo local e 36 animações verificadas por hash em qa:sprites.

## Continuidade

Cobertura limitada ao elenco autorizado.

## Escopo solicitado

- Inventariar endpoints Pokémon, species, forms, evolution-chain, move, type, ability, item, habitat, locations/encounters, generation/version. Mapear referências e IDs estáveis, idioma, dados ausentes e cobertura. Não confundir espécie e forma.
- Implementar importador Node TS com cache de GET, resiliência, controle de frequência, retry/backoff e atualização explícita. Gerar snapshot canônico com schema e manifest, diff de importação e hashes. Normalizar catálogo e manter overrides de gameplay separados.
- Verificar termos e proveniência de PMD SpriteCollab, PokéAPI Sprites e recursos específicos. Utilizar somente materiais compatíveis com o uso autorizado, registrar versão/URL/autor/licença/status. Identificar materiais de direitos incertos como indisponíveis para distribuição, sem baixar recursos exclusivos de outros jogos.
- Criar mapeamento speciesId/formId para recursos aprovados. Processar XML e metadados de frames/duração/offset/pivot/direções quando fornecidos, sem assumir atlas uniforme. Validar transparência, estado, variantes, qualidade de imagem e cobertura. Gerar atlas/manifest e uma galeria de inspeção.
- Criar catálogo de disponibilidade do elenco piloto. Importar dados abrangentes conforme fonte e custo, ativar apenas espécies que passam checks. Tratar sprites ausentes em laboratório com marcador claramente identificado; não criar imitação de assets específicos faltantes.

## Critérios originais

- Rodar testes de schema, referências, duplicatas, árvore evolutiva sem ciclos, matriz de tipos, normalização de formas, imports idempotentes/cached e snapshots. Testar ausência de rede após conteúdo disponível.
- Renderizar recursos permitidos no viewer, verificar direções, pivots, frames e crédito. Gerar relatório de cobertura por espécie/forma/animação. Testar rejeição de conteúdo inválido.
- **Critério de aceite.** catálogo versionado e carregável offline, importador executado, pipeline de sprites e créditos validado com elenco piloto; disponibilidade e limitações registradas.
