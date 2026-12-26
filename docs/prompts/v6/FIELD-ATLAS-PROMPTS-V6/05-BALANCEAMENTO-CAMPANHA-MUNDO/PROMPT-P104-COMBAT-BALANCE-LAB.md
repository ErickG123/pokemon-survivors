# P104 — Laboratório de combate e balanceamento integrado

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P103D,P100,P102  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Criar ferramenta de desenvolvimento para testar de forma reproduzível stats, moves, evolução, dano, IA, XP, economia e combate visual.

## Implementação da fase
- Reuse grounding/attack/content labs existentes; crie painel dev/test isolado, não exposto em build público. Seletores species/form/level/role/moves/gear/passive/status, alvo(s), terreno/bioma, modo/grupo/tier, seed/tick/camera, density, RNG e configVersion. Config validada e não modifica perfil real, fixtures descartáveis.
- Implemente simulator/runner usando o mesmo game-core/authority logic, clock/tick/seed controláveis, start/pause/step/reset/replay; UI permite testar auto/manual/dodge/capture, projéteis e status, não clicar fake para produzir dano. Observabilidade: hit intent/motivos de rejeição, HP/damage breakdown, cooldown/target/range, TTK/DPS/uptime, heal/support, status/crit/immune, xp/grant/loot/capture chance e reason. Screenshot/video/timeline para efeitos, overlay dev hitboxes/anchors/collider/telegraph.
- Comparação A/B de parâmetros/versões com mesma seed e config, export JSON/CSV/Markdown sanitizado de resultados e conteúdo, não aplicar tuning automaticamente em produção. Integre scripts headless para simulação em lote P105, game content validator e data provenance/manifest. Registre ambiente e hardware.
- Bench cenários representativos por role, nível/tier, combinações tipo/dano, inimigo comum/elite/chefe, swarm, defesa/controle, coop e esquiva; metas sugeridas por evidência (tempo para kill/início, dificuldade, progress), documente intervalos e limitações. Evite escolher só seeds favoráveis, não confundir simulação com experiência humana.
- Audite performance e lifecycle da ferramenta, não renderizar dados de debug na partida. Workflow e skill balance lab com comandos reais.

## Testes específicos e evidências
- Tests do harness: core parity com gameplay real em seed/tick equivalente, replay/deterministic quando apropriado, export/schema/invalid params, não vazar debug ou gravar save.
- Browser lab real: selecionar vários profiles e moves, step, vídeo/frames hit/FX, dano idêntico à spec, performance; reporte exemplos de dados reais e instruções.

## Critério de aceite
Laboratório utilizável e reproduzível para validar regras, visual e tuning, usando lógica real e isolado de progresso.

## Entregas e continuidade
Atualize SPEC de P104 (docs/specifications/p104/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
