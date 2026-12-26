# P51 — Quality gates, CI e regras permanentes AGENTS/skills

**Marco:** V1.1 · Consolidação  
**Dependências:** P50  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Tornar boas práticas e conhecimento do projeto executáveis, descobertos pelos agentes e verificáveis em CI.

## Implementação da fase
- Inventarie AGENTS.md por pasta, .agents/rules, workflows, checklists e skills detectáveis; consolide conflitos e links quebrados. Atualize raiz e escopados para instruir leitura explícita e matriz de gatilhos/regras/skills/gates. Não duplicar regras; preserve auxiliar de grounding.
- Implemente rules e checklists propostas no contrato de engenharia com nomes/comandos reais; templates SDD/ADR/QA, workflow de feature, DDD, Blender, QA gameplay/campanha/coop. Para cada skill local, verifique formato e discovery da ferramenta; crie/atualize SKILL.md somente se suportado, teste tarefa segura; senão workflow equivalente.
- Revise pacotes/scripts/CI: instalação frozen, lint/format check, strict typecheck, dependency/cycle guard, Vitest unit/integration, build apps, Playwright smoke/visual, validação conteúdo, DB/WS integration. QA long-running e GPU em runner/execução apropriados; resultados/artifacts e exit codes. Não inventar pacote/API, consultar docs oficiais se precisar versão específica.
- Use cache baseado em lockfile, jobs por mudança sem suprimir dependências e flows afetados; hooks/Conventional Commits se adotados. Teste automatizado que prova CI/script falha diante de violação e restaure fixture; sem testes vazios, segredos/logs sensíveis ou força de push.

## Validação específica
- Verifique descoberta/links/gatilhos de cada regra e workflow, rode skills com casos seguros, registre disponíveis/não suportadas.
- Execute pipeline local equivalente, logs/runs do CI quando realmente disponíveis, testem lint/boundaries, setup de PostgreSQL isolado e smoke browser; CI indisponível permanece pendente.

## Critério de aceite
Governança e qualidade auditáveis e usadas na execução de features, não uma pasta .agents decorativa.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p51/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
