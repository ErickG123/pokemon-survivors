# P79 — Playthrough integral, saves, UX e qualidade V3

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P78  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Certificar o arco de cinco capítulos com evidências e regressões de tudo que já existia.

## Implementação da fase
- Execute playthrough completo com perfil novo pelo UI real, sem setState/atalhos debug para conceder vitória, todos capítulos 1–5, encontros, captura/evolução, serviço, journal/manual, extrações, retorno e desbloqueios. Teste perfil anterior/migrado e continuar de checkpoints, derrota e retry em cada região.
- Cobertura de objetivos/main/side/replay, graph, gates, transições, saves, inventário/economia, tutorial 12 lições, manual/versão/descoberta e regressão modos alternativos. Audite DDD boundaries, testes, SDD, rules/skills e código das novas features.
- Execute contrato QA: G-WORLD/VIS/UX/GPU, screenshots e trajetórias de cada capítulo, todas construções/biomas e menu/HUD, benchmark antes/depois, transições e stress. Corrija causas, sem mascarar ou reduzir opções. G-COOP4 e campanhas coop, ledger e reconnection; falhas/latência/versão.
- Revise playtests reais quando disponíveis, tarefas e problemas de compreensão; registre humano separado. Reduza bloqueadores, priorize outros com risco/owner. Informe pendências de GPU/4 humanos/direitos ou ambiente.

## Validação específica
- Relatórios/junit/traces, evidence map requisito→test, sucesso por capítulo e perfil, DB/ledger e saves, benchmarks comparáveis. Sem declarar fase completa se feature dependente ausente.
- Reexecutar jornada e regressões após correção; checklist de critério do V3, lista de problemas não fechados, status reais.

## Critério de aceite
Cinco capítulos realmente jogáveis e qualidade comprovada ou explicitamente parcial por evidência faltante.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p79/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
