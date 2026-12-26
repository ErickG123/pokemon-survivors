# P84 — Gate V4 — pós-campanha, expansão e balanceamento

**Marco:** V4 · Expansão opcional (após aceite de escopo)  
**Dependências:** P83  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Validar V4 antes da expansão operacional online.

## Implementação da fase
- Execute testes por critérios V4, G-CODE/DOMAIN/IO/WORLD/VIS/UX/E2E/GPU e COOP4 aplicáveis, preserve V3. Playthrough campanha→endgame→evento→replay→recompensa, unlock/retorno, modo alternativo e saves migrados.
- Valide conteúdo novo, taxa de spawn restrito, graph/nav, assets, economia e cenários mais pesados. Corrija leaks/collision regressões e dificuldade injusta; compare dados de benchmark e jogo real.
- Revise regras/skills/spec/ADRs e manual, versões e arquivos de staging, relatório de problemas com severidades e reteste. Não marcar humano/GPU em ausência de evidência.

## Validação específica
- Suite real com artefatos e medidas, comparativo V3/V4, teste de rollback de content snapshot/test DB se aplicável.
- Gate de release P84, status e próxima etapa; sem distribuição automática.

## Critério de aceite
Endgame e novos mundos preservam campanha e qualidade, versão técnica classificada por evidência.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p84/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
