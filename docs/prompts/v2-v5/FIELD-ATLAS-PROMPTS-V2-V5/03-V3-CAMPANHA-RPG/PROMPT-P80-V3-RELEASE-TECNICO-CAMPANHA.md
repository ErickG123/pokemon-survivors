# P80 — Consolidação V3 e release técnico local/staging

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P79  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Entregar versão técnica de campanha e RPG com documentação de operação, testes e continuidade de expansões.

## Implementação da fase
- Congele versão e catálogo compatível para QA, verifique instalação limpa, build estático offline, API/WS/Postgres/staging de teste, migration backups e restauração em fixture, comandos de desenvolvimento reproduzíveis. Preserve configuração do usuário e segredos.
- Revise relatórios de P47–P79 e P00–P46, gates obrigatórios, issues P0/P1, dívida de arquitetura, dependências, asset provenance e README. Atualize changelog, ADR/GDD, Manual de Campo, mapas de módulos, skills/rules e handoff V4/V5.
- Rode suite final real e smoke do artefato build (não apenas servidor dev), fluxo solo/coop completo, revisão screenshots e performance. Se GPU física/soak 4 ainda pendentes, mantenha release candidate parcial, forneça comandos e não certifique público. Playtest humano separado.
- Prepare plano de rollback, known limitations, backlog e próximos prompts, passos para executar no Windows/repo, sem publicação ou infraestrutura paga. Direitos de distribuição não assumidos, originalidade e autorização por recurso.

## Validação específica
- Gates P80 do contrato, build/DB/API/realtime, validação de artefato local e staging quando disponível, comprovação de versão/contentVersion e release notes.
- Relatório final consolidado e status por fase; pendências externas explicitadas; não marcar V4/V5 concluídas.

## Critério de aceite
V3 é candidata jogável documentada; PASS técnico somente com gates reais, sem publicar nada.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p80/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
