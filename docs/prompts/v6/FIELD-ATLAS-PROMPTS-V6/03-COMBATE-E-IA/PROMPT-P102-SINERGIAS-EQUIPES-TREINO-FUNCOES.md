# P102 — Equipes, sinergias, vínculo e especialização

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P101,P98,P94  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Tornar composição de equipe e treinamento escolhas significativas, com cooperação entre papéis.

## Implementação da fase
- Audite roster, slots, seleção/control swap, companions IA e XP shares. Defina role recommendations, sinergias (proteção, cura, combo status/tipo, posicionamento), team buffs limitados com source/stack/cooldown; não obrigar time “ideal” para campanha nem conceder bônus oculto. Abilities/moves do P94/98 são fontes.
- Implementar TeamComposition/SetActive/CompanionCommand cases com ownership, slots permitidos, regras de derrota/recovery, troca cooldown/position/HP/status preservados; seleção em base/contexto seguro. UI compara papéis, stats/tipos e necessidades de contrato sem inventar cálculo de "score" enganoso.
- Treino em hub com cenários variáveis de role, aprendizagem de move e prática sem risco; domínio/vínculo (se adotado) cresce por participação/used move/evoluções elegíveis, caps e requisitos legítimos, sem grind compulsório. Não reproduzir sistema de outro RPG; se natureza/variação individual acrescentar valor, modele modifiers pequenos, fonte e regras próprias, preservar saves e opções; sem RNG pay-to-win.
- Coop cada jogador controla próprio roster/companion com budgets; validação server e snapshot, buffs aliados por alcance/time/effects. Evite double share XP/benefits ao entrar/sair ou spawn clones. Atualize tutorial/manual.

## Testes específicos e evidências
- Unit/team constraints, synergies/stack caps/expiry, active swap/no cooldown reset, defeated ally, XP role contribution, training no permanent exploit, save migration.
- E2E montar 2–3 membros conforme limites, escolher moves e testar sinergias, trocar durante combate, retorno/retomar, coop dois perfis/4 budgets e performance. Review UI legível.

## Critério de aceite
Composição oferece estratégias reais e cooperação útil sem buffs infinitos, duplicação ou bloquear progressão.

## Entregas e continuidade
Atualize SPEC de P102 (docs/specifications/p102/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
