# P90 — Auditoria pós-V5, reprodução real e baseline

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** —  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Verificar o estado real do jogo após a execução anterior e priorizar os problemas observados pelo proprietário. Definir o baseline de combate, progressão, economia, campanha e mundo.

## Implementação da fase
- Localize repositório real, branch/diff, stack/core/renderer/API/WS/DB, scripts e docs. Leia phase-status P00–P89, handoff, final-checks, relatório Full Game QA e rules/skills. Compare commit/version contra reports; não marcar PASS por relato. Faça inventário das funcionalidades existentes, código, flags e testes.
- Abra o jogo real em Chromium, com perfil QA novo e migrado, use a jornada de menu→base→expedição. Reproduza ausência de autoataque (até ter alvo em range e observar tentativas/HP), captura não funcional (contexto, key, tentativa, item, feedback, resultado/coleção) e esquiva seca (input, deslocamento, anim/FX/cooldown). Capture vídeo/trace/screenshots, logs sanitizados e seed/conf. Identifique cada causa raiz sem supor que é só UI. Se reprodução não ocorrer, teste condições/versões e registre evidência/limitação.
- Trace fluxo input→core→evento→renderer/HUD→persistência; inspecione clocks/RNG, cooldown/target, policy capture, habilidades, moves, status, damage/XP/evo e lifecycle. Trace handlers Fastify/WS/database/reconnect para ações cooperativas.
- Audite loja/bolsa/drops/conquistas/serviços, content tables e catálogo; descreva existente/ausente/placeholder/bug por requisito. Faça lista de localidades e assets Blender (capítulos, base, cidades, rotas, interiores, procedural), screenshots e inventário de grounding/nav/colisão/água/iluminação. Pontue impacto jogável/visual e priorize locais.
- Execute scripts de lint/typecheck/build/unit/integration/Playwright smoke e ambiente isolado; benchmark comparável do menu e pior combate/bioma, frame/tick/entidades/erros; GPU física vs software, sem inventar métrica. Defina mapa de contexto DDD, ownership real, bugs críticos, debt e dependências. Atualize status anterior por evidência sem apagar histórico.
- Escreva plano P90A–C de hotfix com casos RED de reprodução, e matriz V6 requisito→feature→fase→teste→evidência; critérios de baseline de TTK, duração, dano, XP, drops, captura, loja e UX para refinar P104/105.

## Testes específicos e evidências
- Relatório baseline com ambiente, versão real e seeds, videotests/trace, reprodução e severidade; critérios de auditoria de todos sistemas incluindo cenários.
- Verifique suite atual no browser e o que o código faz de fato. Liste limitações de acesso à GPU, DB, 4 clientes, pessoas; nunca inferir teste passado. Testes de reprodução para os 3 defeitos e passos acionáveis.

## Critério de aceite
Baseline reproduzível, backlog priorizado e evidência real dos requisitos existentes/faltantes, sem mudanças destrutivas no projeto.

## Entregas e continuidade
Atualize SPEC de P90 (docs/specifications/p90/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
