# P112 — Validação cooperativa, netcode e persistência V6

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P111,P109,P103D  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Garantir que as novas mecânicas funcionem em 2–4 jogadores sem duplicação, cheats, desync ou perda de progresso.

## Implementação da fase
- Audite realtime, rooms, commands/snapshots/seq/ack e autoridade existente, integrações Fastify/Postgres. Mapear novos intents (auto toggle, manual attack, dodge, capture, equip/learn/evo, use/pickup/loot, shop, achievement claim, mission result), validação de profile/actor/mode/ownership/auth/contentVersion/protocol/cache, erros typed, size/rate/timeout e reconciliação.
- Amplie schemas e versionamento compatível; servidor resolve cooldown/hit/protection/status/XP/drop/capture/quest, client prediction só visual, loaded/stale events dedup. Local engine e servidor compartilham regras onde apropriado; sem confiar no cliente para chance/dano/XP/loot/currency/milestone, nem importar offline como ranking verificado. Pause/tutorial/level-up individual não congela time; cooldown/target/FX preservados após reconnect, move snapshots por run.
- Preservar integridade: Postgres constraints, transações atômicas e ledger IDs por participant/run/event/intent, optimistic compare/version ou row lock quando apropriado, rollback/retry, duplicate message e concurrency (dois jogadores capturam/coletam, duas requisições shop/claim, equip/evo/item simultâneos). Migration fixture old→new, backup/restore seguro; não tocar base real, secrets/logs.
- Revalidar coop da campanha/cidades/serviços, party eligibility por perfil, mapa/loading/reconnect no portal ou estado de combate, desconectado/abandono/derrota/extração, loot ownership e partial reward policy, progressão de XP/gear/achievement e flags legítimas. Feedback ally/status/dodge/capture/drop/latência e snapshots completos ao rejoin.
- Execute 2, 3 e 4 clientes independentes Playwright contra server/DB reais isolados; soak meta 90 min com 4 clientes em runs repetidas, combate/horda/boss, captura concorrente, pickup/extração, recompensa e reconnect antes/depois commit. Aplicar latência/jitter/perda/ordem/replay quando harness suportar (evidência de aplicação), comando inválido/forjado/stale/oversize e autorização negativa. Métricas tick p50/p95, RTT/bytes, memória/CPU, divergence, disconnect e ledger; compare baseline P90.
- Priorize correção de duplicação/perda/softlock/security, benchmark otimização se necessário (relevance/batching/delta/queries), reexecute suite e versão solo. Diferencie 4 browsers de 4 humanos; se não houver duração/hardware, gate PARCIAL explícito. Atualize runbook, skill coop e docs.

## Testes específicos e evidências
- Integration HTTP/WS/Postgres real, schema/auth/ownership/replay/invalid/duplicate, transactions/failure/rollback/migrations; ledger e snapshot invariants, local offline regression.
- E2E 2/3/4 clientes, soak real report, screenshots/trace e state de cada client/servidor, commit/reconnect em momentos críticos; mede rede efetiva, duração e limites. GPU física quando disponível.

## Critério de aceite
Coop mantém novas mecânicas e recompensas consistentes e autoritativas, quatro clientes comprovados por soak (ou pendência explícita), sem invalidar modo solo.

## Entregas e continuidade
Atualize SPEC de P112 (docs/specifications/p112/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
