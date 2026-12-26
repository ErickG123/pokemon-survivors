# P108 — Encontros especiais, lendários e míticos controlados

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P107,P101  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Criar encontros raros e únicos que façam sentido na campanha e preservem a política P54A.

## Implementação da fase
- Audite flags canônicas species/form e classificação especial P54A, todas fontes de spawn/waves/endless/fallback/events/boss/coop. Míticos/lendários e unknown restrito nunca em pool normal, forms herdam. Não remover capturas existentes. Centralize validator e encounter inspector; bootstrap exclusivo somente por allowlist explícita.
- Modele ExclusiveEncounterDefinition: encounterId/speciesForm autorizado, region/POI/arena/chart, chapter/story/research/environment/quest prerequisites, mode/party/tier, trigger e chance/garantia de evento após gate (sem chance em horda comum), single occurrence ou replay policy, boss phases/telegraph, capture eligibility/reward/ledger. Raridade não equivale capturable; no weapon/attack copy, original effects/arena/narrative.
- Implemente encontro piloto funcional usando criatura/asset autorizado existente se elegível (senão fixture isolada e declare falta, não inventar asset). Ex.: descobrir sinais numa ruína original, reunir registros, ativar POI e enfrentar guardião em condição prevista, possivelmente captura após requisito, saída e resultado. Novos lugares próprios P106B, spawn/arena/nav/hazards e fairness para solo/coop; sem forçar espécie rara para prosseguir.
- Journaling, pistas/Manual com spoiler filtering, mapa apenas após descoberta, UI aviso especial/HP boss e condição captura, reward unique/low abuse, replay separado de primeiro encontro. Server authoritative gates/trigger/facts, concurrent spawn/capture lock e reconciliation after reconnect; save flags/version.
- Balancear exclusividade e significado, não gerar dezenas de cópias nem farming global; decida cooldown/limited occurrence e regras de visita após falha explicitamente. Documente conteúdo e proveniência.

## Testes específicos e evidências
- Property/validator normal spawn zero restricted em todos selectors, modos/pools e ≥200 seeds alvo por preset quando viável; fallback/unknown/cycle, forms; event gate/POI/region wrong/eligible/limit/replay/concurrency/capture, DB reward.
- Playwright região comum e encontro exclusivo legítimo, requisitos antes/depois, fight/timing/telegraph/exit/reward/reload, coop, review arena/screenshots e logs spawn.

## Critério de aceite
Lendários/míticos nunca aleatórios em mapas comuns; apenas encontros especiais comprovados e narrativamente contextualizados, com integridade de progresso.

## Entregas e continuidade
Atualize SPEC de P108 (docs/specifications/p108/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
