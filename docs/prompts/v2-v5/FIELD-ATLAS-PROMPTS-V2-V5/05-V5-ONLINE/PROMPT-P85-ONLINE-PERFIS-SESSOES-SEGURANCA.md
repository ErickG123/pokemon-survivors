# P85 — Revisão e maturidade do backend, contas e sessões

**Marco:** V5 · Expansão opcional (após aceite de escopo)  
**Dependências:** P84  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Opcional V5: fortalecer o coop já implementado, sem reimplementar contas/API ou migração indiscriminada.

## Implementação da fase
- Audite API/WS/Fastify ou stack real, auth/session, perfil cloud, env, PostgreSQL/migrações, contratos, lobby e reconnect. Threat model de autorização por recurso, token/session revocation, CORS/origin, schema/size/rate, replay e uso de ID alheio; logs seguros.
- Preserve modos offline e online separados, políticas de export/import, downtime e migrações; transação atômica e constraints, índices por queries medidas, health/ready e status coerente. Não exigir auth para modo local.
- Endpoints e WS handlers enxutos, casos de uso tipados, revisão dos ports/infra, timeout/retry, rate e error mapping; autorização e versionamento (aplicação/content/protocol). Proteja rotas/dev driver/admin.
- Testar autenticação/refresh/logoff conforme implementação, rollback de migrações de fixture antiga e concorrência, backup/restore isolado. Sem cloud pago, envio de dados reais ou mudança de identidade do usuário.

## Validação específica
- Integration HTTP/WS com DB real: auth/revoke/malformed/forbidden/stale/replay/oversize, concorrência/reward e rollback; security scan disponível e threat report.
- E2E conta/lobby/run/reconnect, solo offline após indisponibilidade e logs sem segredo; regressão campanha.

## Critério de aceite
Backend e perfis preservados e seguros, contrato e operação testáveis sem criar infraestrutura desnecessária.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p85/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
