# P00 — Consolidação do GDD, SDD e escopo

**Pré-requisitos** · Nenhuma

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Transformar o GDD V0.1 em decisões de produto verificáveis antes da implementação. Preservar o diferencial de expedições com extração, equipes de Pokémon, combate e exploração. Não congelar decisões de desempenho antes do spike.
## Implementação da fase
- Criar/atualizar o documento de visão, regras de jogo, mapa da jornada, escopo do vertical slice, V1 local e expansão online. Documentar metadados, parâmetros iniciais e decisões pendentes.
- Refinar o contrato de expedição: preparação, exploração, evento, combate, captura, extração, vitória, derrota, resultados e consolidação. Definir claramente perda/retorno e progressão. Elaborar exemplos de uma partida concreta e tabela de estados.
- Definir codinome ou nome provisório, contexto narrativo, tom, região piloto, elenco candidato inicial (três famílias Kanto, cobertura a verificar), estilo de câmera, controles, modos e limites de conteúdo. Escolher parâmetros reversíveis indicando que serão calibrados.
- Criar fluxos e wireframes de tela de título, equipe, missão, gameplay, level-up, pausa, resultados, coleção, base e configurações. Especificar linguagem visual própria, navegação por teclado e estados carregando/vazio/erro.
- Revisar fontes e direitos dos recursos, mapear PokéAPI, PMD SpriteCollab e assets de ambiente. Identificar conteúdo que exige autorização adicional. Registrar ADRs preliminares de WebGL2, Babylon.js, React, Node TS e Blender.
- Especificar invariantes, requisitos funcionais e não funcionais, critérios de aceitação, QA e marcos. Documentar catálogo de sistemas, versões e suas dependências.
## Validação e conclusão
- Revisar rastreabilidade entre requisitos, fases e critérios. Conferir se cada fluxo tem entrada, feedback, conclusão e falha; se regras de perda/recompensa não conflitam.
- Publicar especificação revisada, wireframes legíveis, decisões e riscos no repositório. Sem prometer aprovação do usuário ou testes inexistentes. Se houver decisões reversíveis, registre hipótese e siga a Fase 01 quando autorizado pelo prompt mestre.
- **Critério de aceite.** GDD refinado, escopo do primeiro combate/vertical slice e da V1 definidos, fontes/condições inventariadas, roadmap e QA claros. Nenhum código de gameplay é exigido nesta fase.

## Entrega e continuidade

Registre em `docs/specifications/p00/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
