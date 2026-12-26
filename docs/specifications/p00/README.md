# P00 — Consolidação do GDD, SDD e escopo

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P00-CONSOLIDACAO-GDD-SDD.md)

## Objetivo

Transformar o GDD V0.1 em decisões de produto verificáveis antes da implementação. Preservar o diferencial de expedições com extração, equipes de Pokémon, combate e exploração. Não congelar decisões de desempenho antes do spike.

## Resultado local

Estado **PARCIAL**. GDD e escopo consolidados em docs/specifications/p00.

## Continuidade

Revisão humana de escopo e critérios pendente.

## Escopo solicitado

- Criar/atualizar o documento de visão, regras de jogo, mapa da jornada, escopo do vertical slice, V1 local e expansão online. Documentar metadados, parâmetros iniciais e decisões pendentes.
- Refinar o contrato de expedição: preparação, exploração, evento, combate, captura, extração, vitória, derrota, resultados e consolidação. Definir claramente perda/retorno e progressão. Elaborar exemplos de uma partida concreta e tabela de estados.
- Definir codinome ou nome provisório, contexto narrativo, tom, região piloto, elenco candidato inicial (três famílias Kanto, cobertura a verificar), estilo de câmera, controles, modos e limites de conteúdo. Escolher parâmetros reversíveis indicando que serão calibrados.
- Criar fluxos e wireframes de tela de título, equipe, missão, gameplay, level-up, pausa, resultados, coleção, base e configurações. Especificar linguagem visual própria, navegação por teclado e estados carregando/vazio/erro.
- Revisar fontes e direitos dos recursos, mapear PokéAPI, PMD SpriteCollab e assets de ambiente. Identificar conteúdo que exige autorização adicional. Registrar ADRs preliminares de WebGL2, Babylon.js, React, Node TS e Blender.
- Especificar invariantes, requisitos funcionais e não funcionais, critérios de aceitação, QA e marcos. Documentar catálogo de sistemas, versões e suas dependências.

## Critérios originais

- Revisar rastreabilidade entre requisitos, fases e critérios. Conferir se cada fluxo tem entrada, feedback, conclusão e falha; se regras de perda/recompensa não conflitam.
- Publicar especificação revisada, wireframes legíveis, decisões e riscos no repositório. Sem prometer aprovação do usuário ou testes inexistentes. Se houver decisões reversíveis, registre hipótese e siga a Fase 01 quando autorizado pelo prompt mestre.
- **Critério de aceite.** GDD refinado, escopo do primeiro combate/vertical slice e da V1 definidos, fontes/condições inventariadas, roadmap e QA claros. Nenhum código de gameplay é exigido nesta fase.
