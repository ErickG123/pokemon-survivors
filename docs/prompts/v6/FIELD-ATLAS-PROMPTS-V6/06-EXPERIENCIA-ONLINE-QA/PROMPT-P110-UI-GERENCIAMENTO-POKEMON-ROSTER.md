# P110 — Redesign do gerenciamento de Pokémon e builds

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P109,P98  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Criar interface de coleção/equipe/moves/evolução digna de jogo, clara e baseada em regras reais.

## Implementação da fase
- Audite telas de coleção/Pokédex/roster/team/prepare e moves/gear e flows novos, problemas de usabilidade/screenshots. Defina design tokens/componentes originais, cards com portrait autorizado legível, espécie/forma, nível/HP, type/role, stats canônico vs efetivo, habilidades/status/equipamentos, diferenças entre mesma species instance. Evitar dashboard genérico e interfaces indistinguíveis de outro jogo.
- Interface de seleção e composição: filtros/search/type/role/level/favorite, slots ativos e parceiros, comparar membros, botão add/remove com requisito visível, preview de stats e habilidades sem fake, foco/keyboard e d-pad se suportado. Detalhe membro com learned/equipped 4 slots propostos, descrição e cooldown, preview efeitos, swap/learn/relearn e evolução candidatos/condições, gear/equip e treino contextual. Use stores/selectors/commands atuais, sem lógica de cálculo duplicada.
- Preparar expedição: região/mode/contrato e requisitos (preview original), equipe/loadout/bolsa/supplies e risco/reward; CTA Iniciar sempre visível, sem scroll global/clipping; disabled reasons, loading/cancel/error. Use layout responsivo/tabs ou passos, preserve dados ao voltar/sair.
- Resultado/registro: XP permanente/run, level ups, técnicas aprendidas, capturas/loot pendente→consolidado, perda/derrota, conquistas e unlocks, explicação clara. Direcionar para bag/shop/roster/manual sem duplicar ações, evitar modal excessivo. Integração offline/online e save versions.
- Acessibilidade, remap controls, font/contrast, reduced motion, state loading/empty/error/missing asset, sem placeholder enganoso. Verificar performance com roster grande (virtualização somente se medida), imagens/cache e no render loop por tick. Reuse design V2 e melhorar com before/after review.

## Testes específicos e evidências
- Component/selectors e commands tests equip/team/locked/filter, loading/error, version state; E2E buscar/selecionar/equipar/substituir/aprender/evoluir, preparar expedição e usar move real, resultado e reload.
- Screenshots em viewports alvo, CTA e focus/accessibility/keyboard, inspeção real, compare antes/depois; coop loadout eligibility e no stale UI.

## Critério de aceite
Gerenciamento de Pokémon e builds moderno, legível e acionável, todas opções executam regras reais e persistem.

## Entregas e continuidade
Atualize SPEC de P110 (docs/specifications/p110/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
