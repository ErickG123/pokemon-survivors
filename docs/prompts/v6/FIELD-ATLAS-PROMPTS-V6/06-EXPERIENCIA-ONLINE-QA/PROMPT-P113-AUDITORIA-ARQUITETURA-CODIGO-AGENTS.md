# P113 — Auditoria DDD, API Fastify, Clean Code e skills V6

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P112  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Garantir que a V6 tenha código organizado e manutenção sustentável, sem criar dívida arquitetural pela expansão.

## Implementação da fase
- Releia auditoria P49–P51 e auxiliar API/organização docs no repo; atualize context map AS-IS (combat, catalog, moves, progress, capture, inventory/loot/shop, achievements, campaign/world, realtime, UI). Ownership de estado, dependencies/import graph/cycles, domain events e app use cases, data contracts e versioning. Verificar núcleo não importa infra/UI, renderer/HUD não resolve regras, Fastify routes/hooks/schema/controllers enxutos e modular encapsulation, transaction ports e Postgres constraints.
- Identifique duplicação de fórmulas/loot/eligibility, dead code/placeholders, any/ts-ignore/assert unsafe, mega modules multi-responsibility, event leaks/timers, wrong lifecycle, hot path allocation/cycles/side effects, erro/auth/PII logs. Corrija por impacto com caracterização e regressões, sem trocar stack ou criar abstração por estética; ECS data-oriented pode continuar. Tests arquitetura e allowlist explícita dívida com prazo/owner, CI fail em novas violações.
- Revisar security de API/WS, CORS/rate limit, input, auth/ownership, dev testdriver, env config, dependencies/license/provenance, graceful shutdown/health e database migration/backup. Sem update major não relacionado ou push/custo/publicação. Scripts reproduzíveis e lockfile. CI lint/format/strict/typecheck/build/unit/integration/content/boundaries/E2E smoke, suites externas com evidências; no-op scripts proibidos.
- Atualize documentação em docs/specifications, docs/architecture/ADR, GDD, APIs/contracts, content version, runbook e qa; organize docs/prompts/v6 com links para fases; revise links relativos existentes, não mover docs de histórico sem corrigir referências, manter índice e evitar duplicatas. .gitignore inclui *.log/log dirs/artifacts temporários relevantes, remove rastreamento após inspeção (não apagar relatórios Markdown/provas seletivas). Não reescrever Git history/force push.
- Revise AGENTS.md raiz/escopado e .agents/rules/workflows/checklists/skills. Atualize regras impactadas e workflows de auto/capture/dodge/combat, move/XP/evo, economy/loot/shop/achievements, balance lab, Blender/world/grounding, HUD/tutorial/manual, authority/QA. Skills locais conforme formato realmente suportado e descoberta explícita; nome/description, gatilho, entrada/prereq, scripts reais, saída/gate/test. Se runtime não suporta, workflow equivalente; não baixar skill de terceiros automaticamente. Teste descoberta/links/task segura.

## Testes específicos e evidências
- G-CODE/DOMAIN/IO: lint/typecheck/format, boundaries/cycles, build, unit/integration DB/API/WS, content validation e regressão de hot paths/performance; relatórios antes/depois e debt restante.
- Revisão AGENTS/skills/links/commands e CI real ou pipeline local, .log rastreados zero conforme regra sem destruir evidências. Smoke browser e coop affected. Atualizar matriz phase status.

## Critério de aceite
Código e arquitetura sustentáveis e verificáveis; docs, regras e skills agem como ferramentas reais, sem regressões ou dívida oculta.

## Entregas e continuidade
Atualize SPEC de P113 (docs/specifications/p113/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
