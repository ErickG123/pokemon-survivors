# P101 — IA, estratégias, companheiros, hordas e chefes

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P100,P92  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Melhorar diversidade dos inimigos e aliados, comportamentos estratégicos e posicionamento adaptados ao mundo.

## Implementação da fase
- Audite spawns, habitats, director e encounter restrictions P54A. Preserve lendário/mítico/unknown restrito fora de pool comum. Distribuição por zona, progress+tier, habitat/horário/clima/raridade e mode, cap/densidade/distância de spawn, não empilhar sprites. Nav/ground/LOS e leash, nenhum spawn em colisor ou saída inacessível.
- Modele behavior profiles por role (neutro, patrulha/territorial, melee/ranged, controle, suporte, tanque, elite e boss) com estados de decisão, prioridade, threat/retreat/return e telegraph. Use mesma skill/move/cooldown/authority do jogador. Ajuste pathfinding/avoidance e target selection deterministic quando possível; sem atravessar obstacles, rubberband ou horda toda colada.
- Companheiros com follow formation, combate/cobertura e proteção, swap respeita membro/control, reação a perigo, recua/recupera caminho com teleporte somente recovery permitido/visualmente explicável, sem gerar exploração. Comandos simples e IA de suporte/heal/aggro.
- Balancear director por duração, área, objetivo, tamanho de grupo e dificuldade; variação de pressão e respiro, limites spawn e budgets. Boss/elite com fases, pattern telegraph, janela de resposta/esquiva e risco/recompensa; evitar apenas inflar HP. Defina limite de chain CC, fairness e accessible effects. Logs do AI inspector e spawn reasons.
- Modo solo/coop escalado por regra documentada, não confiar em client. Optimiz use spatial grid, update relevance e caches somente se benchmark. Teste seed e path graph, manter P53 grounding.

## Testes específicos e evidências
- Tests de spawn/encounter policy, route/LOS, target, behavior states, boss phases/leash/despawn, ally formation e recovery, cap 1–4. Lote de seeds e histogramas, pool normal zero restritos inclusive fallback.
- E2E inimigos realmente aparecem, perseguem/atacam/counter, companheiro acompanha e troca, boss/elite telegraph+esquiva, screenshot de densidade/posição, modo coop real. Bench actors.

## Critério de aceite
Encontros variados, justos e vivos, aliados úteis, sem spawns incoerentes, AI travada ou horda visual empilhada.

## Entregas e continuidade
Atualize SPEC de P101 (docs/specifications/p101/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
