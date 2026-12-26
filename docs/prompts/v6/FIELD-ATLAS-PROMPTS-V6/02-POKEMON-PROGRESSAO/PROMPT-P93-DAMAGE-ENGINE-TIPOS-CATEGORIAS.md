# P93 — Motor de dano, efetividade e ataques físicos/especiais

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P92  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Centralizar cálculo de dano e impacto com regras próprias de ARPG, previsíveis, seguras e compartilhadas local/online.

## Implementação da fase
- Mapear comportamento atual e fórmula por ataque/mode/renderer/servidor; capturar baseline de dano, HP, cooldown e TTK por perfis/nível. Unificar funções puras do contexto Combat (stats resolver, damage intent, mitigation, modifiers, apply) e remover duplicação em UI/WS. Não substituir fórmula se atende critérios; refine com documentação.
- Defina DamageInput com actor/target, move category/type/power, effective stats, crit/status/affinity, hit instance, RNG/tick. Físico vs especial usa stats correspondentes; utilidade/heal/status sem dano artificial. Matriz de tipo canonical/adapted separada, dual type, immune=0, misfire/critical bounded, clamp/rounding, scaling/caps próprios, damage mínimo só se não imune conforme regra. Fórmula candidata do contrato sujeita a simulação. Custo/cooldown e regra de hit/dano independentes de VFX.
- Validar monotonicidade (mais defesa não aumenta dano, mais ataque não reduz dano dentro da mesma regra), sem NaN/infinito/negative/overflow, zero/immune/HP clamp/KO único, invulnerability/dodge windows. Defina dano em área, múltiplos hits, projétil e tick de DoT com IDs/caps, knockback controlado. Friendly fire explícito por modo; online server resolve e UI apenas projeta.
- Registrar CombatEvent tipado (damage/heal/crit/immune/status/KO/position/tick semantic) para VFX/UI e XP/loot. Event dedup/replay; tabela de balanceamento versionada e pin por run. Log dev/lab de breakdown de cálculo e parâmetros sem dados pessoais.

## Testes específicos e evidências
- Testes unit/property de tipo simples/duplo/imune, classes, scaling, crit/seed, limites/extremos, cooldown, shield/dodge, AOE/DoT, KO/replay, online autoridade. Testar valores conhecidos derivados da spec, não asserts frouxos.
- E2E físico/especial resistido/imune em treino e expedição real, HP/eventos/FX/feedback coerentes, replay e benchmark. Compare baseline e registre tuning provisório e próxima P104.

## Critério de aceite
Dano centralizado, estável e compreensível, sem duplicação de lógica nem divergência visual/online.

## Entregas e continuidade
Atualize SPEC de P93 (docs/specifications/p93/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
