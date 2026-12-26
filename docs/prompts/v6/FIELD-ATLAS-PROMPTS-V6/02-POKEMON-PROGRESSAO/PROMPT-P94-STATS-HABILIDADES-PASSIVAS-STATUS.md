# P94 — Atributos, passivas, status e sinergias de efeitos

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P93  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Adicionar profundidade às builds com efeitos controláveis, sem empilhar modificadores ilimitados.

## Implementação da fase
- Revise StatsResolver e status/passivas existentes, diferenciar permanent stats, equipment, temporary run buff, field/status e derived values; pipeline de ordem/stacking com source ID, tags e caps, remove ao expirar/trocar/final run segundo policy. Alteração HP max e current explícita.
- AbilityDefinition/data-driven com trigger (on-hit/take damage/enter/debuff/dodge/low HP/team/etc), conditions/cooldown internal/target/scope, effetor podado por whitelist; preservar fonte de referência (dados disponíveis) vs implementação própria. Suporte progressivo apenas passivas com efeito/testes reais; não anunciar todas.
- StatusDef: duration/tick/tags/stack/max/refresh/immune/cleanse, debuff/DoT/buff/CC/slow/defense/heal, telegraph e counterplay; regras de interação elementar limitadas e documentadas, evitar recursion loops (event budget, depth/once per event). Stun não trava jogo perpetuamente. Remoção em KO/retomada conforme modos.
- HUD e Manual mostram ícone/texto, tempo e efeito real, feedback de imunidade/resistência e passiva, reduced motion & legibilidade de combate. Não gerar partículas pesadas por tick; renderer responde a transição.
- AI e coop usam mesmas regras, snapshot e dedup, ticks fixos e pausas. Testar que status não avança/duplica incorretamente por tab blur/reconnect, owner runtime vs persistent.

## Testes específicos e evidências
- Unit/property order, stacking/cap/refresh, immune/cleanse, timeout, repeated trigger/loop, damage+status, source removed, switch, KO, run reset, save/reconnect.
- Playwright treino/expedição com exemplos de passiva e estado, status icons/timers/dano e counterplay; multiplayer comparativo snapshot. Benchmark eventos e effects.

## Critério de aceite
Passivas/status reais, configuráveis, legíveis e limitados, reforçam diferenças sem loops, stunlock ou divergências.

## Entregas e continuidade
Atualize SPEC de P94 (docs/specifications/p94/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
