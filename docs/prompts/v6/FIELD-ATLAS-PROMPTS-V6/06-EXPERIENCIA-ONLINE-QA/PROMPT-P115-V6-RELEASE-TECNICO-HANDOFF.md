# P115 — Consolidação V6, release técnico e handoff

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P114  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Entregar versão V6 jogável, documentada, reproduzível e pronta para continuidade, com certificação honesta.

## Implementação da fase
- Reconciliar estado P00–P115 incluindo subfases, relatórios anteriores, P90 reprodução e fixes AUTO/CAPTURE/DODGE, novo catálogo/moves/XP/evo, effect/AI, bag/drops/shop/achievements, campanha e mundos/Blender, balance e QA. Leia evidências reais; reabra status por regressão. Liste escopo implementado/parcial/ausente, severidade e owner/próxima ação. Preserve histórico.
- Valide preparação build limpo e comando local/staging existente, iniciar jogo offline sem conta, API/WS/Postgres online de QA, migrations/backups/version pin, rollback em fixture, health/ready/security, content/assets provenance/licenças, docs links/AGENTS/skills. Smoke artefato de produção (não só dev), release note versão/commit/dataVersion e mudanças/compatibilidade. Não publicar nem executar push sem autorização, não gastar, não confundir direitos com staging ok.
- Revise gates e testes P114/112; exija evidência GPU física e soak 4 clientes pertinente ao build, revisão visual real e fluxo campanha completo. Human usability separados; se não houver ambiente/humanos, procedimentar execução futura (hardware config, comandos, duração, evidência requerida), marque status. Não reduzir critério para fechar. Fix/retest bloqueadores; não declarar “zero bugs”.
- Entregar README/runbook Windows/ambiente real, comandos qa:all/release e suites por contexto, screenshots/metadata de cenários e técnicas, balance report, data schema/provenance, mapa de arquitetura e docs, backlog, handoff. Mantenha .log temporários fora do Git, resultados Markdown e evidências sanitizadas. Defina recomendações próximas baseadas em problemas reais, não inventar feature.

## Testes específicos e evidências
- Gate QA completo na versão/candidato efetivo: recompilação, smoke/tests reais, status por critérios, review evidence/report, checksums/manifests se projeto usa, instalação/rollback fixture, no perda de save/authority.
- Classifique PLAYABLE_RELEASE somente gates obrigatórios comprovados; PLAYABLE_WITH_LIMITATIONS se jogável mas validações externas/dívida não bloqueadora pendentes; PARTIALLY_PLAYABLE/NOT_PLAYABLE quando problemas importantes/bloqueadores. Atribua limitação de distribuição à autorização/direitos separadamente.

## Critério de aceite
Versão técnica V6 verificável, experiência realmente jogável nos escopos comprovados e handoff completo com limitações claras.

## Entregas e continuidade
Atualize SPEC de P115 (docs/specifications/p115/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
