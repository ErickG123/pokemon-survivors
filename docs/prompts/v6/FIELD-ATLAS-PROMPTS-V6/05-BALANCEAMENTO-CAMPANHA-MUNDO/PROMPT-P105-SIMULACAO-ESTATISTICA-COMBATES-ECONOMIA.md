# P105 — Simulação automatizada e calibração de balanceamento

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P104  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Quantificar e corrigir desequilíbrios de dano, XP, captura, drops e economia usando simulação e gameplay real.

## Implementação da fase
- Use runner P104 para matriz de níveis/tier, papéis e composições, tipos/imunidades, moves/gear, status/abilities, single/elite/boss/hordas e grupo 1–4. Seeds fixas e variadas, amostras adequadas (meta inicial 100+ por cenário viável, registrar contagem real), cenários extremos/edge cases. Modele estratégias automatizadas simples distintas (não jogar sempre ideal); declare limitações.
- Medir DPS/TTK, dano tomado, survival, cooldown uptime, heal/support/contribution/XP, acerto/esquiva/capture success, tempo objetivo/extração, XP/time, drop distributions e incoming/outgoing currency, preço de supplies e tempo de upgrade. Não inventar estatísticas de jogadores humanos. Relatório com min/median/p95/outliers, seed/config, comparação por tipo/role; sinalizar content gaps.
- Ajustar configs versionadas por evidência: stats/perfil/power/defense/cooldown/hit/crit/status caps, XP thresholds/sources, loot weights/quantity, shop price/stock, captura chance, diretor/tiers e boss. Preserve especialização e counterplay, não nivelar tudo para igual. Proteger duplo XP/replay farm, custo/estoque/overflow, não exigir item raro ou coop na história. Evitar inflar HP/nerfar todas espécies arbitrariamente.
- Compare antes/depois mesmas seeds e condições, testes property invariants/edge cases e holdout seeds; avalie efeitos cruzados e regressões (imunidade, weak species, damage quadrático, economia infinita, support XP). Registre cada alteração com rationale/version, alvo e impacto. Fixe tolerâncias de tuning por capítulo baseado em dados; não declarar “balance ideal”.
- Execute playthrough real de builds contrastantes e capítulo/contrato, com visual/feel e tarefas humanas se participantes reais. Ajuste com base em achados, reexecute regressões. Atualize docs de balance/Manual e versão pin por run.

## Testes específicos e evidências
- Simulação reproduzível com resultados, seeds, stats e before/after; teste invariantes em extremos, contentVersion rollback e fixtures antigas.
- Browser dois ou mais papéis jogáveis por missão, comparar dificuldade/tempo, ataques/captura/XP/shop realmente ocorrem; review visual e benchmark. Humano separado.

## Critério de aceite
Balanceamento fundamentado em dados e jogabilidade, parâmetros versionados e sem regressão de progressão/economia; limitações transparentes.

## Entregas e continuidade
Atualize SPEC de P105 (docs/specifications/p105/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
