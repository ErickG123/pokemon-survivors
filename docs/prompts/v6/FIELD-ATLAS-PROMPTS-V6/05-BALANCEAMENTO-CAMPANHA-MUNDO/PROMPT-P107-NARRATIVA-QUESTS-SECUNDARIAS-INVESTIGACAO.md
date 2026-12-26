# P107 — Expansão narrativa, missões secundárias e pesquisa

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P106B,P106  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Enriquecer a campanha com conteúdo autoral, objetivos variados e razões para voltar às regiões.

## Implementação da fase
- Inventarie capítulos/NPCs/quest engine existentes. Crie ou refine pequenas histórias relacionadas a biomas/pesquisa, resgate, observação de habitat, anomalias/ruínas, desafios de combate e coleta não aleatória obrigatória. Diálogos/personagens/arte autorais; não reproduzir história, NPC ou níveis de Pokémon existente.
- Modele SideQuestDefinition com graph/preconditions/triggers/POIs/dialogues/objectives/reward/bounds, optional/branch/replay, no softlock e no spoiler; reuse motor de missão e run result, objetivo validado por evento, extração se aplicável. Ao menos 2–3 tipos diferentes entregues com loop real em regiões relevantes (quantidade meta ajustada por qualidade/evidência), não centenas de quests textuais.
- NPC recorrente e serviços com estado atualizado, reputação regional se agregue função (ex.: reconhecimento/cosmético, stock/atalhos opcionais), caps/eligibility, não obrigar side quests para história nem farm de drop raro. Pesquisa e descoberta alimentam fichas/registros do Manual e conquistas, rewards moderados P105.
- Campanha/journal mapa sinaliza objetivo, pré-requisito, tracking e retorno; escolhas narrativas têm consequências explícitas e sem perder progresso anterior; replay/derrota/cancel/retry claro. Coop eligibility por perfil e recompensas unique, solo completo.
- Use locais P106B e POI sockets, adicionar interações por script de mundo validado, possíveis pistas visual/áudio original/permitido e acessibilidade. Content validator graph/ref/region/entrance/loot/reward; docs e rule.

## Testes específicos e evidências
- Unit/content side quest graph/lock/cycle, event objective, unique/replay/rewards, reputation gates/no softlock, save/migration.
- E2E aceitar e concluir quests distintas em mapa real, interagir NPC/POI/combate/extrair, rewards/journal/reload e side quest abandonada, main unaffected. Review visual e coop optional.

## Critério de aceite
Campanha tem conteúdo secundário funcional e autoral, variedade e progressão sem bloating ou gates indevidos.

## Entregas e continuidade
Atualize SPEC de P107 (docs/specifications/p107/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
