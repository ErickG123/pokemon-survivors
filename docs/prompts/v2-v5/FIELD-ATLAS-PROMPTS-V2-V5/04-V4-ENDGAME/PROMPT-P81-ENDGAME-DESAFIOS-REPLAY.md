# P81 — Pós-campanha, desafios e expedições avançadas

**Marco:** V4 · Expansão opcional (após aceite de escopo)  
**Dependências:** P80  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Opcional V4: oferecer rejogabilidade significativa após o arco principal.

## Implementação da fase
- Audite modos Survivors/Endless/Boss Rush e contratos repetíveis, não duplicar. Defina desafios com modificadores data-driven, dificuldade/tempo/objetivos, pré-requisitos, regras de derrota/extração, seeds e recompensas por política (sem regrantar recompensas de história).
- Desenvolva tiers de expedição avançada, encontros de elite e guardiões originais com counterplay, rotas e build variety; lendários/míticos apenas encontros exclusivos autorizados pela política P54A, nunca waves comuns.
- Integrar desbloqueio pós-campanha, UI/registro/replay, equipe e manual; escolha de riscos/recompensas legível e opção de treino sem ranking. Evite grind obrigatório, loops de poder infinitos, gacha/monetização.
- Instrumente duração, taxa de falha, uso de técnicas e progressão com fixtures locais, respeitar privacidade; balancear com dados observados, não inventar telemetria ou participantes.

## Validação específica
- Teste unlock/replay/regra de modo, reward/leaderboard segregation, seed e modifiers; jogar desafio completo e derrota/return, coop se suportado.
- Performance/visual, encontros restritos e balanceamento; regressão campanha final e saves.

## Critério de aceite
Endgame rejogável integrado e distinto, sem duplicação de recompensa ou regressão de campanha.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p81/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
