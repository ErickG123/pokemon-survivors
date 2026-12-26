# P97 — Learnsets e aprendizado de moves por progressão

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P96,P91  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Permitir aprender técnicas reais por nível, evolução, treinamento e itens, com rastreabilidade e compatibilidade.

## Implementação da fase
- Audite learnsets/data versions de espécies/formas e moves implementados; escolha referência e normalize method/level/item/training/quest/evolution condition, game adaptation/source IDs. Não misturar versões sem política; unknown rules não desbloqueiam por fallback. MoveDefinition schema com kind, target, executor/FX/requires e availability; apenas moves funcionais ativos.
- Separar learnedMoveIds por instance e unlocked candidates/eligibility de equippedSlots; evento level/evolution/treino aplica desbloqueio idempotente (inclusive múltiplos níveis), preserva aprendido, sem equip automático silencioso. Default básico e moves iniciais garantem jogabilidade; migrar saves e reconcile aliases/removidos de modo seguro.
- Caso de uso LearnMove/ClaimMove: validar owner/mode/eligibility, comprovante de item/training/quest e custo, consume+grant atômico; duplicate/retry e cancel. Reaprendizado preserva histórico/pré-requisitos, custo/serviço configurável; sem ensinar move que espécie/forma não pode usar, nem liberar por client flag.
- NPC/área de treino no hub ou UI existente, modal de nova técnica e preview real (tipo/categoria, alcance, poder/cooldown, efeitos, condições). Escolher aprender agora ou depois conforme regra; se slots cheios, aprendido fica na lista até P98 equip. Manual/Pokédex mostra disponibilidade sem spoiler.
- Conteúdo mínimo de variedade de moves por perfis ativos; P99/P100 ampliar FX/archetypes, validator falha em moves equipáveis sem executor/metadata. Logs/inspector por espécie/move e reason. Online servidor valida grant, local offline.

## Testes específicos e evidências
- Unit/data: eligibility/method/level multi, evolution/branch, item insuficiente, repeat, version/form compat, save migrations, locked reason; transação concorrente.
- E2E ganhar XP/nível real → técnica aprendida, evolução → unlock quando aplica, treino/item, cancel e retorno, reload; UI sem movimento fake. Teste servidor/cliente.

## Critério de aceite
Aprendizado real, persistido e explicável; técnicas desbloqueadas por regras válidas e prontas para equipamento.

## Entregas e continuidade
Atualize SPEC de P97 (docs/specifications/p97/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
