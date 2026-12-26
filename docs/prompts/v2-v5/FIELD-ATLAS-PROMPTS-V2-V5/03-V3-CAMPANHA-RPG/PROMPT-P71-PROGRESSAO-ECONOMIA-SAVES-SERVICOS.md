# P71 — Progressão RPG, economia, inventário e saves compatíveis

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P70,P56,P61  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Dar significado a serviços, preparação e recompensas, com persistência correta.

## Implementação da fase
- Audite perfis/XP/evolução/inventário/item/equipamento/créditos atuais, definições e fontes de recompensa. Defina economy sinks/sources e limites, preços/estoque e recuperação, unlocks reputação/região se útil, sem dinheiro real, gacha ou grind obrigatório.
- Implemente serviços reais de loja, clínica, pesquisa/treino e gestão de equipe/equipamentos via use cases com validação de saldo/quantidade/requisito; UI confirma custo, resultado e indisponibilidade, feedback de alteração. Compra/consumo/reward atômicos e idempotentes, constraints/ledger/retry. Reuse domínio, sem calcular saldo no React.
- Migre save schema local e PostgreSQL para campaignFlags, discoveries, lessonProgress, service/economy state, version e active checkpoints conforme necessidade. Backup e teste fixtures antigas/corrompidas, recovery, export/import segundo regra, rollback em DB de QA, não apagar dados reais. Distinga progresso offline e online.
- Calibrar progressão por capítulos sem bloqueio por farming, loot, relevância de equipe e economia; cenários de baixa/alta recompensa e abuso. Atualize Manual de Campo/P65 lição de itens e regras para valores reais.

## Validação específica
- Tests de wallet/inventory nonnegative, compra simultânea, insufficient/duplicate, heal/XP/evolution, migration old→new/restore e falha de DB, ledger consistente local/online.
- E2E visitar loja/serviço, equipar/recuperar, missão, reward e reload, UI e manual atualizados, perfil anterior intacto.

## Critério de aceite
Economia funcional e balanceável, progressão salva sem reset e invariantes de negócio protegidas.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p71/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
