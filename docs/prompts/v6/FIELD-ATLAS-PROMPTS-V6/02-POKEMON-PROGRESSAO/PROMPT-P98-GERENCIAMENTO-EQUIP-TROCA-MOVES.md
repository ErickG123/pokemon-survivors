# P98 — Gerenciamento de técnicas equipadas e Move Relearner

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P97  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Permitir ao jogador configurar builds diferentes e trocar técnicas de modo funcional e seguro.

## Implementação da fase
- Audite hotbar atual e roster; defina slots equipáveis configuráveis (proposta 4), ataque básico separado e opção auto-cast conforme P90A, aprendidas/disponíveis/bloqueadas/ativas. Valide compatibilidade species/form, owner, duplicata de slot/move, prerequisites, requisito de local seguro/treino e contexto de run. Não substituir move silenciosamente.
- Implementar EquipMove/ReplaceMove/Unequip/Relearn cases com atomic update e expected version/idempotency, persistência profile, sync local/online. Cooldown histórico por instância/move/run não reset por swap; restrinja equip durante run salvo regra explícita com carryover. Equip slot vazio vs basic/required slots claros; regressão mode startup.
- UI gerenciamento: cards de Pokémon e tipo/role, espaço move learned e equipped, filtro categoria/tipo, preview de efeito atual, comparison e condição locked, confirmação de troca, drag/drop opcional com alternativa teclado, slot/hotkey real e indicação auto. Treino prévia de técnica no lab sem grant. Não arrastar move bloqueado, mostrar motivo.
- HUD/read selectors refletem carga real ao entrar em expedição, troca de membro preserva slots e cooldown, indique técnica indisponível/recarga/custo. Atualiza Manual/controle, fluxo base↔preparação↔treino↔expedição. Se não existe 4 slots, ampliar gradual com assets/executors válidos e migrar defaults.
- Online server controla loadout snapshot por run e owner, invalid client equip durante combate rejeitado, reconnect restaura. Não confundir temporary skill acquisition com learned permanent, preservar progress.

## Testes específicos e evidências
- Unit/property learned/equip constraints, slot uniqueness, locked/form mismatch, unsafe swap, version conflict, preserve cooldown/XP; DB concurrent changes/reload.
- Playwright aprender/filtrar/equip/substituir/confirmar, entrar run e executar habilidade via hotkey, toggle auto allowed, swap membro/reload, comparar HUD e state real, tentativa inválida em combate. Coop reconexão.

## Critério de aceite
Builds de movimentos gerenciadas e persistidas, interface realmente executa técnicas equipadas, sem abuso de cooldown ou falso botão.

## Entregas e continuidade
Atualize SPEC de P98 (docs/specifications/p98/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
