# P88 — Deploy técnico, observabilidade e recuperação

**Marco:** V5 · Expansão opcional (após aceite de escopo)  
**Dependências:** P87,P85  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Preparar operação controlada e reproduzível do jogo web/online, sem publicar ou gastar sem autorização.

## Implementação da fase
- Audite configuração runtime, compose/container/CI, web static e API/WS, PostgreSQL migrations, health/readiness, dependências e env templates sem segredos. Prepare ambiente staging isolado com dados fixture e rollback; não substituir serviço do usuário.
- Runbook start/stop/restart, build artifact contentVersion, deploy/rollback, schema migrate/backup/restore, health check, websocket compatibility e fallback de assets, CORS/TLS conforme ambiente. Se rede/infra ausente, validar local e registrar limitação staging.
- Logs estruturados e correlação request/session/run, métricas tick/frame/latency/error/DB/queue/players, alert thresholds baseados em baseline e dashboard somente se stack real suporta. Redact secrets, retenção e minimização de dados, debug prod protegido.
- Drill de falha DB/API/realtime, reconnect e shutdown graceful de sessão/ledger conforme política, restore backup fixture e version rollback, sem rollback destrutivo de user DB. Verificar permissões, dependency audit, cache/security_headers e build.

## Validação específica
- Execute instalar/build/compose/staging real quando disponível, smoke health/web/WS/DB, backup+restore de fixture, restart/reconnect e integridade.
- Evidências de drill, alert/log sem segredo, procedimento reproduzível Windows/CI e limites; nenhum deploy público.

## Critério de aceite
Operação e staging técnico reproduzíveis e recuperáveis, permissões e autorização de publicação explicitamente separadas.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p88/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
