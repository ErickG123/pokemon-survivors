# P91 — Catálogo Pokémon, dados normalizados e atributos efetivos

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P90C  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Aprimorar catálogo e dados para profundidade de espécie, moves, evolução e balanceamento, sem quebrar IDs/saves.

## Implementação da fase
- Audite importador e cache PokéAPI/dados existentes: species/form/IDs, base stats, type, abilities, growth, learnsets/method/version, move power/accuracy/category, evolução/requisitos, flags mythical/legendary, habitat e item. Verifique origem, precisão e autorização de recursos; snapshot versionado, atualização explícita/idempotente com diff, retries/cache; sem internet no runtime.
- Separe CanonicalCatalog read-only e GameSpeciesDefinition/config, derived stats e overrides de ARPG com fonte/versão/rationale. Trate dados ausentes/ambíguos (unknown, bloqueio de conteúdo ativo em vez de false/placeholder). Defina base/level/gear/run modifiers, clamp, arredondamento e normalização; HP max e current preservados conforme política, speed não implica cooldown infinito.
- Reconcile species/form/variant mapping, assets de direção/anim/escala/collision, moves suportados e evolução disponível, flags de encontro herdadas por forma; validator sem refs órfãs/duplicadas/chains inválidas, whitelist contentActive, separando catálogo colecionável/listado de jogável/spawn.
- Version pin em run e protocolo, migração de aliases e saves existentes sem apagar coleção; export provenance, schema e mapeamento, relatório de completeness por species/move. UI Pokédex exibe fatos vs regras próprias, ausência/exclusão sem prometer recurso futuro.

## Testes específicos e evidências
- Unit/schema/contract ingress unknown/null/malformed, type refs, learnset version, forms flags, duplicate IDs, cyclic evolution; import repeat/diff/offline and invalid content fail.
- Fixture de perfil antigo, migração/catálogo versão anterior e execução de espécie real com stats/skill compatível. Benchmark carga/cache, sem request externa em run.

## Critério de aceite
Fonte de dados consistente e auditável, valores do jogo separados e conteúdo ativo apenas funcional, compatibilidade de saves preservada.

## Entregas e continuidade
Atualize SPEC de P91 (docs/specifications/p91/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
