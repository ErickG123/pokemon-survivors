# P96 — Sistema de evolução V2: requisitos, formas e escolhas

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P95,P91  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Transformar evolução em sistema completo, seguro e visualmente satisfatório.

## Implementação da fase
- Revise cadeia/condições normalizadas e implementação atual. EvolutionRule com source, target form/species, método, requisito/adaptação e versão; nível, item/pedra, amizade/vínculo, horário, local, move conhecido, trade/alternativa local e ramificações quando suportados. Tratar dados faltantes, incompatibilidade e conteúdo não disponível explicitamente; não prometer todas condições.
- Validador eligibility para membro proprietário, contexto seguro, item/estado/flag; candidatos múltiplos com escolha explícita/preview, cancelar sem custo. Transação de consumível/requisito e update mesma instanceId, preserve XP/learned/history/roster, equipment compat e stats/HP proporcional policy, cooldown/status não reset por exploit. Não eliminar forma anterior do histórico. Temporária de run distinta, rollback ao resultado e sem duplicar registro permanente.
- Checar antes de desbloqueio: sprites/animações autorizadas em direções, anchor/pivot/scale/locomotion/collider, skill/ability/learnset, VFX e icon; integração em menu e ação de evolução, animação/FX originais e acessíveis (skip/reduced motion) sem alterar asset de terceiro para reproduzir efeito existente. Não evoluir para forma sem executor/asset.
- UI em roster/centro de pesquisa mostra requisitos reais, progresso e motivos bloqueados, confirmação e resultado, move unlocks para P97; Pokédex/Manual e achievement event. Migre perfis antigos e preserve escolhas legítimas/flags.
- Online authority valida eligibility e evento idempotente; race de evolução/item/shop e reconnect; modo local offline não depende de troca online obrigatória.

## Testes específicos e evidências
- Testes regras por método/suportado, branch, invalid item/time/region/move, cap, asset missing, duplicate/retry, temporary/permanent/save migration, DB concorrência.
- Playwright evolução por nível e item e branch onde conteúdo ativo permitir, preview/confirm/anim/cancel/skill/stat e reload; lab validate forma/ground/camera/ataque/esquiva. Se método não disponível, relate cobertura/lacuna, sem inventar.

## Critério de aceite
Evoluções funcionais e visualmente completas para cadeias ativas, condições transparentes e histórico/saves seguros.

## Entregas e continuidade
Atualize SPEC de P96 (docs/specifications/p96/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
