# P89 — QA final V1–V5, arquitetura, multiplayer e handoff

**Marco:** V5 · Expansão opcional (após aceite de escopo)  
**Dependências:** P88,P84,P80  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Consolidar o estado completo do jogo, corrigir regressões e classificar release técnico honestamente.

## Implementação da fase
- Reconciliar matriz P00–P89 incluindo as subfases, pendências originais, expansões realmente executadas e documentação/ADR/rules/skills. Auditoria DDD/Clean Code: boundaries, cycles, testes, fluxos e contratos, dependências, migrações, segurança, debt e performance. Não reabrir sem motivo módulos funcionais.
- Execute suite integral em build real: menu→tutorial/manual→cinco capítulos→pós-campanha→modos/loja→coop/ranking/resultado, perfis novo/migrado/retomar, offline; todo checklist de QA, G-GPU real, G-COOP4 soak, review visual, human usability somente se real. Não reduzir gates para finalizar.
- Valide dados/construções/grounding/nav/encounters, nenhum lendário/mítico em pool normal; UI HUD/CTA/controls, conteúdo e direitos. Reproduza bugs e corrija bloqueadores, reexecute suite afetada; documente o que não foi medido.
- Prepare release notes/README, runbook e handoff, artefatos, matriz cobertura e desempenho, bugs conhecidos e backlog. Certificação por versão e critérios; staging/local apenas, distribuição depende autorização e direitos, não afirmar licença.

## Validação específica
- Gate P89 inclui G-CODE/DOMAIN/IO/E2E/WORLD/VIS/GPU/COOP4/UX e G-RIGHTS conforme distribuição; relatório final com comandos/medidas reais, screenshots/trace e flags por gate.
- Teste instalação/build limpo, recovery/rollback em fixture e launch, confirme nenhum dado do usuário perdido e V3 funcional.

## Critério de aceite
Entrega técnica verificável e jogável nos escopos realizados; PASS somente mediante evidência total, limitações e autorização de publicação claras.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p89/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
