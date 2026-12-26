# P82 — Eventos ambientais, desafios periódicos e variantes de contratos

**Marco:** V4 · Expansão opcional (após aceite de escopo)  
**Dependências:** P81  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Aumentar variedade de exploração com eventos verificáveis e repetíveis.

## Implementação da fase
- Defina event definition, critérios bioma/clima/horário/região/dificuldade, seed, pool de ações e cooldown/limite por perfil/sessão. Eventos de pesquisa, resgate, encontros raros legítimos e exploração, com warnings e rota/saída sempre possível.
- Separe agenda online autoritativa de desafio local/clock simulado; timezone UTC e janelas explícitas, catálogo versionado, replay eligibility. Nunca confiar em relógio cliente para ranking, não incentivar logging artificial ou manipular tempo.
- Integrar journal/mapa/Manual e resultados; eventos elegíveis e recompensas idempotentes por eventId/windowId/playerId. EncounterPolicy P54A governa restritos por gatilho explícito e missão, não sorteio genérico.
- Ferramentas content authoring/preview/validator, fixture de schedule/seed, não requerer deploy para cada evento se schema suportar; flags/rollback seguro e observabilidade.

## Validação específica
- Tests de schedule/expiração/seed/retry, timezone, restart/duplicate, jogador offline, evento sem spawn permitido ou saída inválida; teste em servidor real.
- E2E evento aparece corretamente, inicia/termina/extrai, recompensas/journal e coop; revisão visual e performance.

## Critério de aceite
Eventos variados e controlados que enriquecem exploração sem quebrar história ou economia.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p82/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
