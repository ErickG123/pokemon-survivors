# P103A — Bolsa, inventário, hotbar e gerenciamento de itens

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P103  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Entregar uma bolsa utilizável dentro do jogo, distinta do loot pendente na expedição.

## Implementação da fase
- Reuse inventory profile atual, audite fluxo de visualização e consumo. Implemente BagView/RunSatchelView com fontes de verdade claras: stored/equipped/available/pending/consumido, bag capacity/stack limits/overflow; itens usados em run descontados de reserva conforme política, não de duas bolsas ao mesmo tempo. Tooltip resultado/derrota mostra o que mantém/perde.
- Interface game-like original, categorias tabs/filtros/pesquisa por nome, lista/grid ícones originais/autorizados legíveis, qty/rarity, detail/use/equip/move/organizar/favorito/descartar quando permitido, confirm ações destrutivas, stack split somente se útil. Key/quest items não vendáveis/descartáveis para evitar softlock. Empty/full/error/loading states e feedback de espaço.
- Acesso pelo hub/menu/pause e atalho remapeável em gameplay; hotbar utilitários (captura/recuperação conforme regra), item selecionado/qty e action availability -> intent real, target, cooldown; não abrir modal bloqueante quando combate intenso, pause local e coop não congela outros. UI lê owner/projection, seleção não altera inventário. Ação reduzir movimento e focus/keyboard.
- Integre captura P90B, uso/equip P103, evolução/moves/service e rewards atuais, atomic amount/capacity, overflow sem perda silenciosa (recusar, deixar no mundo ou stash suportado, mensagem). Persistência quantity constraints, version/reload/old save e offline/online.
- Prepare adapter/contract pickup/drop e loja P103B/C; reaproveitar schemas e DTO, sem concessão arbitrária de itens, server validate target/owner/qty/context. Atualize Manual/tutoriais e regras.

## Testes específicos e evidências
- Unit/integration stack split/merge/full, invalid qty/item, equip/consume insufficient, protected item, duplicate intent, save migration/rollback.
- E2E abrir bolsa no hub/partida, selecionar item de captura e capturar, usar cura legal, mover/equipar, slots/quantidades, reload, overflow/error e UI/viewport, coop sem pausar sessão.

## Critério de aceite
Bolsa funcional, legível e persistente com itens realmente utilizáveis, distinção clara de pendentes e equipados.

## Entregas e continuidade
Atualize SPEC de P103A (docs/specifications/p103a/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
