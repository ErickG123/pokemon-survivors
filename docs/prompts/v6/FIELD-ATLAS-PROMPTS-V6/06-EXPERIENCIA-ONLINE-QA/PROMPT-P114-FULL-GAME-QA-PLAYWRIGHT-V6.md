# P114 — Full Game QA, Playwright e playthrough integral V6

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P113  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Executar todo o fluxo do jogador, automação real e regressão integral, corrigindo qualquer problema bloqueador da V6.

## Implementação da fase
- Leia contrato QA e P90 baseline/bugs; inventarie scripts reais (package manager existente) e suites. Prepare db QA fixtures/perfis/seed isolados, Playwright Chromium real e webServer/API/WS, reports HTML/JUnit/trace/vídeo/screenshots, console/network errors e timeouts baseados em estado. Não montar mock de engine/server. Testdriver dev/test observa estado, não concede vitória. Proteja dados reais.
- Gate estático/conteúdo: lint/format/typecheck strict/boundaries/cycles, unit/property, integration (local save/API/WS/Postgres), build web/backend, Blender/manifest/asset/content/learnset/evolution/loot/graph/world/spawn validators. Corrija falhas, reexecute, scripts retornam exit code não zero quando obrigatório. Liste status real inclusive suites longas/hardware.
- Full Campaign Playthrough: perfil novo pelo UI real→tutorial→base→NPC→organizar equipe/moves→loja/bag/treino→expedição→auto/manual comprovados, técnicas/cooldown e esquiva animada/colisão→captura sucesso/falha/item→drop visível/coleta→XP/run upgrades→objetivo/chefe→extração→resultado/captura/loot/XP permanente/conquista→retorno→trocar moves/evolução→próxima região→repetir capítulos reais e pós-campanha. Não usar setters/debug grants para vitória, não pular capítulo ausente fingindo PASS.
- Jornadas adicionais: perfil migrado/continuar e save/reload durante hub/tut/run conforme política, derrota/abandon/retry/extração parcial, treino/skip/replay, campanha/side/contract/exploração/survivors/endless/boss rush disponíveis, offline sem rede externa; compra/venda/conquista duplicate/reconnect e escolha skills/gear, captures/exclusives gate. Teste auto OFF/ON e no target/wall/ally, dodge blocked/hazard/latency, capture concorrente e sem item, bag full, stock/price stale, achievement secret. Assertions de estado real e evidência visual, não apenas DOM.
- Mundo/visual: todos mapas existentes e melhorias Blender P106A/B validados em carregamento, trajeto/portais/serviços/nav/grounding/collision/água/viewport, spawn distribution e zero restricted pools, screenshot referência/cada estado (menu/prep/HUD exploração/combate/VFX/chefe/captura/dodge/loot/shop/bag/achievements/roster/pause/manual/resultado/coop), 1280x720, 1366x768, 1920x1080, 2560x1440 e menor suportada, review visual real, corrigir clipping, efeitos fracos, posições, contraste e buttons/CTA. Regressão accessibility/remap/reduce motion/focus, world coverage e 10 transições. GPU física e benchmark 50/100/200/400 atores conforme suporte, frame/tick/mem/loading; software separado.
- Online: execute suites P112 com 2/3/4 clients, soak 90 min alvo, jitter/perda/reconnect, invalid/replay/authority, DB integrity e no dup, migration/backup restore fixtures. Performance e observability report, humano separado (roteiro newcomer + campanha/balance, se participantes disponíveis).
- Para cada bug reproduzir/causa/severidade/test RED/correção/GREEN/retest related; não só reportar ou esconder falhas. Centralize comandos qa:all/qa:release/qa:full-playthrough/qa:soak/qa:gpu conforme repo, suites longas externas explicitamente exigidas para release. Documente resultados e limitações.

## Testes específicos e evidências
- Evidence matrix por gate CODE, REAL-LOOP, AUTO, CAPTURE, DODGE, MOVE/XP/EVO, COMBAT, ECON, WORLD, ENCOUNTER, UX, COOP4, GPU, VISUAL; reports/trace, screenshots revisados, logs sanitizados, seed/version/hardware. Comparar P90→V6 e registrar pendências.
- Reexecute suite integral após correções de alta severidade; critério não executado = PARCIAL/BLOQUEADA, não PASS. Não considerar testes unitários substitutos de gameplay real.

## Critério de aceite
Todo ciclo real do jogo validado com Playwright e testes complementares onde aplicáveis; defeitos críticos corrigidos e status final por evidência.

## Entregas e continuidade
Atualize SPEC de P114 (docs/specifications/p114/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
