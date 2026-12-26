# P111 — Pokédex, tutoriais e Manual de Campo sincronizados

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P110A,P107  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Atualizar a aprendizagem e a documentação interna para as mecânicas realmente entregues na V6.

## Implementação da fase
- Audite P65/P66 e ajuda atual, páginas/links/lesson progress, conteúdos de Pokédex, controles e versionamento. Gerar referência a partir de contentVersion/rules/config IDs e source provenance, distinguir canonical facts de overrides e stats efetivos, sem copiar textos protegidos. Não explicar move/serviço inexistente como ativo.
- Atualize tutoriais progressivos em treino e campanha: auto/manual toggle e alvo, ações/slots/cooldown, esquiva com timing/perigo, captura item/HP/condição/resultado, drops/coleta e bag full, loja compra/venda/cura, XP duplo/level/move learning, troca de moves, tipo/status/sinergia, evolução/gear, conquistas, contratos/extração, mapas/chefes. Estados e progress por eventos reais; skip/replay/checkpoint sem prêmio repetido, ação fora de ordem, recovery e remap.
- Manual in-game index/search offline e páginas contextuais (mecânicas, moves/types, loot/loja/bolsa/serviços, evolução/XP/captura, roles, campanha/biomas, achievements e controles), links a Pokédex/treino/equip, FAQs de por que ataque não executa/como capturar/como esquivar. Filtros spoiler por discovery/eligibility e páginas secretas sem leakage. Custom localizações reais/PT-BR, fallback explícito e sanitize.
- UI menu principal/hub/pause, acessibilidade/focus/close/back, reduced motion, hints pouco intrusivos, pausa local e coop não interrompe outros. Persistir progress/descoberta versionada, migração perfil e no Internet external. Content validator refs/links e drift, atualização automática ao alterar regra/tuning.

## Testes específicos e evidências
- Unit/tutorial state events/out of order, skip/replay/duplicate, manual schema/search/acento/spoiler/locked/unknown, version drift e data update.
- Playwright novo jogador passa lições core com ações reais e usa páginas em contexto, aprende e executa move, captura, esquiva, compra/drop/evolução, conclui missão e retoma; perfil antigo skip/revisit. Screenshots e usabilidade humana somente se disponível.

## Critério de aceite
Jogador aprende a usar as mecânicas novas jogando; wiki e Pokédex explicam regras reais e permanecem sincronizadas/offline.

## Entregas e continuidade
Atualize SPEC de P111 (docs/specifications/p111/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
