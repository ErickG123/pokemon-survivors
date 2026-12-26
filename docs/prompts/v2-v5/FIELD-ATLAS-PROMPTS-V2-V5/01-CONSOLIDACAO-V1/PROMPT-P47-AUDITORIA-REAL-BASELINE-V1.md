# P47 — Auditoria do repositório e continuidade P00–P46

**Marco:** V1.1 · Consolidação  
**Dependências:** —  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Obter diagnóstico reproduzível do jogo atual antes de qualquer expansão, separando o relato do proprietário de resultados comprovados.

## Implementação da fase
- Localize repo real, git status/diff, AGENTS aplicáveis, workspace/lockfile/Node, UI/engine, core, API, WS, PostgreSQL, Blender e scripts. Não inicialize outro projeto. Leia phase-status.md, final-checks.md, relatórios anteriores e GDD; confira commit/versões.
- Trace o fluxo existente por arquivos/entry points: menu, perfil/equipe, run, spawn, combate/captura/evolução, objetivos, extração, resultado e persistência; compare local/coop, modos, grounding lab e integração de conteúdo. Execute o jogo real e capture os estados, inclua problemas de usabilidade.
- Construa matriz P00–P46 por requisito/status/evidência/lacuna, sem substituir históricos. Reexecute lint, strict typecheck, build, unit/integration e smoke E2E conforme scripts reais, API/DB isolados. Verifique quais P00–P46 estão realmente comprovadas, quais não.
- Levante dívida técnica por severidade/impacto (ciclos, dependências, arquivos grandes com muitas responsabilidades, duplicação de regras, leaks, saves, falha gráfica, segurança); inventarie docs, assets/proveniência e testes. Classifique bugs e bloqueios com reprodução/seed, ordem de correção; sem refatorar tudo nesta fase.

## Validação específica
- Artefatos: mapa de módulos e fluxos, baseline medido, relatório de QA/arquitetura preliminar, matriz P00–P46 e backlog com situação/impacto/evidência. Compare testes existentes com comportamento no jogo.
- Confirme disponibilidade de GPU física e quatro clientes, indique limitações reais e scripts/requisitos de P48. Não certificar GPU por headless nem supor que localhost do proprietário é acessível.

## Critério de aceite
Diagnóstico rastreável e próximo passo executável; nenhuma fase passada por presunção, nenhuma alteração destrutiva.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p47/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
