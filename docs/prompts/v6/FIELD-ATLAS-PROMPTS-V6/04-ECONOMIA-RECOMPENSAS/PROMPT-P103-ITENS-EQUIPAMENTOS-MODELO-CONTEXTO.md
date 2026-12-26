# P103 — Modelo de itens, equipamentos e progressão RPG

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P102,P96  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Estabelecer o domínio de itens para bolsa, drops e loja, com efeitos funcionais e regras seguras.

## Implementação da fase
- Inventarie itens/inventário/loja/gear já existentes e referências PokéAPI permitidas (dados de referência), outcomes e storage. Defina ItemDefinition versionado com categoria capture/consumible/training/evolution/material/equipment/key/quest, stack/quantities, effect/use/target/context/slot/compat/rarity/trade/sell/discard, provenance, description própria. Não confundir fatos canônicos com economia de ARPG nem aplicar texto como código.
- Implemente Equipment/EquipItem/UseItem policies que chamam stats/status/evolution/capture e aprendizados já definidos; slots compatíveis, efeito real calculado pelo core, uso em campo vs base, cooldown e custo idempotente, remove sources quando desequipar/KO/expiry conforme policy. Buff persistente vs temporário, não duplicar item por troca/evo.
- Defina inventory ownership e ledger (bag permanente, run satchel/pending, equipped, consumido, loja stock), fonte e sink; caso de uso atomic quantity mutation e typed errors, capacidade/overflow policy, key item protegido. Preserve itemIds/migração; validar save fixtures antigas e dados inválidos. Sem reset/duplicação, desnormalização só com motivo.
- UI de item detail e equip atual (P103A completa bolsa), tooltip com stats efetivos, requisitos, confirmação, erro claro. Conteúdo de item funcional mínimo para capturar, curar, treinar, evoluir, equipar e pesquisar conforme jogo; não criar centenas de itens dummy.
- Online autoridade e Postgres constraints, local offline, event facts para loot/shop/achievements; ADR ownership e compatibilidade. Não incluir comércio entre jogadores ou dinheiro real.

## Testes específicos e evidências
- Unit/schema/invariant quantity/stack/capacity, incompatible/equip swap, use/reject/status, key item protect, consume idempotence; DB rollback/retry/old save.
- E2E equip/consumir item real e stats/HP/capture alterados, HUD e persistência em base/run, sem duplicate.

## Critério de aceite
Catálogo de itens real e domínio de efeitos/inventário preparado para bolsa, drops, loja e conquistas, sem abstrações vazias.

## Entregas e continuidade
Atualize SPEC de P103 (docs/specifications/p103/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
