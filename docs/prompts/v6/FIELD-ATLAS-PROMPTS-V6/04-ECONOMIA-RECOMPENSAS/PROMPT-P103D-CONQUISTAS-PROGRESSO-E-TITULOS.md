# P103D — Conquistas, marcos, registros e recompensas

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P103C,P95  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Adicionar objetivos de longo prazo e reconhecimento por ações reais, sem recompensas duplicadas.

## Implementação da fase
- Audite stats/histórico/achievements existentes e fontes de eventos (captura consolidada, missão, extração, chefes, moves/evo, bioma/POI, compras, coop, treino separado). AchievementDefinition versionada com critério tipado (counter/unique/set/milestone/series), scope local/online, prerequisites/secret, title/icon original, reward/claim policy; validar referências/cycles e metas alcançáveis. Não executar expressões arbitrárias em conteúdo.
- AchievementProgress owner por perfil e eventId/fact; dedup, transação/ledger e claim once, retroativo somente a partir de histórico confiável (não inventar counters). Progress e unlock não concedidos por cliente ou debug/treino se não permitido; modo offline separado do progresso competitivo online. Eventos por resultado terminal vs ação de run conforme política.
- Exemplos metas: primeira captura consolidada, primeira extração, regiões descobertas, moves aprendidos, evolução, combo cooperativo, chefe/expedições por tier, pesquisa; evitar metas de grind excessivo, spoiler ou forçar coop para campanha. Prêmios cosméticos/títulos, recursos moderados e unlocks opcionais sem pay-to-win.
- UI menu/hub/journal: grade categorias, progresso, descobertas, bloqueadas/secret sem spoiler no nome/metadados, filtros, reward claim quando aplicável, toast de unlock não bloqueante, resumo de sessão, acessibilidade e Manual. Dados reais via query/projection, loading/empty/error.
- Transação de claim/prêmio/inventário, full capacity policy e retry, logs seguros. Migração de perfis e testes de policy version, NPC/serviço se útil.

## Testes específicos e evidências
- Unit/integration event dedup, progress/unique, secret filtering, claim once concurrent/reconnect, invalid event/mode/offline injection, save migration/old history.
- E2E desbloquear por captura/extração real, abrir conquistas, ver progresso, claim se usado e reload, tentar repetir mesmo reward; coop authority e UI toast/viewport.

## Critério de aceite
Sistema de conquistas com metas reais, progresso persistente e prêmios legítimos, sem duplicação nem spoilers.

## Entregas e continuidade
Atualize SPEC de P103D (docs/specifications/p103d/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
