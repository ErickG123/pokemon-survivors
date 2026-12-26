# P106 — Revisão da campanha, ritmo, desafios e progressão

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P105  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Ajustar a campanha existente para comportar os novos sistemas e tornar cada capítulo interessante e concluível.

## Implementação da fase
- Releia specs e playthrough anteriores; inventarie capítulos reais, missões/objectives, gate flags, pré-requisitos, mapa graph, NPC/dialogue, nível/tier, recompensas/serviços, retorno e save. Execute campanha de perfil novo/migrado na ordem natural, identifique dificuldade/pacing, instruções, repetição, áreas vazias, objetivos inacessíveis, dependências de grind/prêmio raro/menu e softlocks.
- Defina progress milestones por capítulo (introduz auto/manual, esquiva, captura, aprendizado/troca, XP/evo, bag/shop, drops, status/tipos/roles, boss e coop opcional), pré-requisitos claros e alternativas legítimas. Tutorial contextual e treino, suporte a skip/replay. Curva de dificuldade/level/bioma e recompensas alinhada P105, sem farm obrigatório, time/perfil inicial viável e loja supplies acessível.
- Rebalance objetivos e contratos: pesquisa, resgate, coleta, defesa, caça/elite, descoberta, guardião; objetivos sequenciais/opcionais e pistas, ritmo de exploração e ação, variedade de encounters. Capítulo só avança com fatos válidos e extração quando aplicável; retry/derrota/replay claros, progresso persistido e dual XP, missão não conclui via diálogo falso.
- Reorganize story/journal/mapa e diálogos originais, desbloqueios, NPCs/serviços e checkpoints, ignorando spoilers; novas extensões em P107/P109. Validate graph reachability, reward idempotence, contentVersion, old saves e coop eligibility por participante. Não reescrever toda campanha se só problema pontual.
- Produza mapa de progressão: capítulo/nivel esperado (medido), duração/objetivo, mecânica ensinada, NPC/serviços, gatilhos/saída e recompensa; backlog de locais visualmente fracos alimenta P106A/B. Medir tempo e falhas por cenário, não inventar taxas de playtest.

## Testes específicos e evidências
- Unit/content graph conditions, flags, retry/replay, impossible gate, old/migrated profile, difficulty and encounter constraints.
- Playwright playthrough real capítulos disponíveis, iniciar→objetivo→extração→resultado→próxima região, derrotas e retomar, com XP/moves/loja/drop/conquistas. Record screenshots/seed e tempo observado, revisar falhas.

## Critério de aceite
Campanha coerente com o RPG aprofundado, acessível sem grind ou softlock, progresso e dificuldade fundamentados em evidências.

## Entregas e continuidade
Atualize SPEC de P106 (docs/specifications/p106/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
