# P95 — Experiência, níveis e curvas de crescimento

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P94  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Criar progressão permanente satisfatória e builds de run separadas, sem farming obrigatório ou duplicação de XP.

## Implementação da fase
- Audite grants/curvas/XP source, nível máximo, run upgrades e persistent profile atuais. Defina growth profile versionado (referência canônica quando disponível e curva própria), thresholds inteiros monotônicos e cumXP vs XP-to-next. Teste level-up múltiplo e cap, não zerar progresso residual. Separar campos RunXP/RunLevel/temporaryUpgrade e PermanentXP/Level/Training/learned moves; UI identifica claramente.
- Modele XP source policies: combate/KOs com atribuição participation (dano, suporte, proteção, objetivo) e team share; captura/descoberta/quest com evento real; recompensas de campanha/extração únicas, modo treino sem farm; diferença de nível/tier, anti-farm e cap por encounter/seed/replay conforme design. Sem XP de NPC/targets inválidos, status kill duplicate; não incentivar grind.
- XP de run alimenta escolhas temporárias: menu/feedback legível, respeita pause solo e coop individual, escolha válida/idempotente; reset após fim. XP permanente pendente e ledger consolida conforme resultado de modo, perda parcial explicitada; grant atômico por run/player/claim, migration/save backup e old curve mapping sem apagar conquistas.
- Derived stats recalculados por nível com health state proporcional ou policy explícita, nenhum cooldown reset grátis. Hooks/evts LevelUp/Milestone para moves/evo/conquistas posteriores, sem dependência cíclica. HUD XP e resultados breakdown, Manual e tutorial.
- Simule curvas por capítulos, tempo de expedição, níveis esperados, low/high performance, XP/hour, replay e suporte; definir hipótese de faixa de nível confortável por região sem gate artificial. Não fixar números só para parecer cânone; P104/105 calibra.

## Testes específicos e evidências
- Unit/property thresholds, max/multi-level, negative/duplicate, grant condition, team share, run resets e migration; tests DB rollback/retry/idempotency.
- Browser real: combate/objetivo/extrair→XP/level/upgrade, derrota/replay/reload, progresso permanente vs temporário; coop participante suporte/abandono, no dup. Relatório curva com simulações reais.

## Critério de aceite
Progressão clara e equilibrável, ganhos e níveis reais, temporário e permanente consistentes e persistentes.

## Entregas e continuidade
Atualize SPEC de P95 (docs/specifications/p95/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
