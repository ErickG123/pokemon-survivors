# P49 — Revisão de arquitetura, bounded contexts e Clean Architecture

**Marco:** V1.1 · Consolidação  
**Dependências:** P47  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Definir fronteiras eficazes de negócio e arquitetura real sem reinventar o motor.

## Implementação da fase
- Mapear contextos do contrato de engenharia, owner de estado e dependências por import, concentração de regras/efeitos em renderer, React, controllers, WS, ORM e core. Identificar linguagem ubíqua e invariantes (dano, captura, evolução, save, recompensa, autoridade, flags futuras).
- Faça mapa AS-IS/TO-BE e ADRs de decisões materiais. Revise pacotes, ciclo de dependências, contratos compartilhados, organização feature-based, API schemas/DTOs, transações e concorrência. Distinguir hot path ECS/data-oriented de domínio de progressão com agregados/VO quando justificado.
- Priorize mudanças por impacto e risco, testes de caracterização, pontos de extensão de campaign/tutorial/world, migração incremental e rollback. Evite interfaces sem necessidade, camadas artificiais, microserviços, service locator, duplicar tipos, regras genéricas.
- Revise padrões de errors, ports/adapters, clock/RNG, DI composition, application use cases, acesso a DB e logs; defina critérios de dependência automaticamente verificáveis. Documente módulos reais e exceções atuais.

## Validação específica
- Matriz contexto→owner→invariante→teste→arquivos; grafo/ciclos e relatório de problemas reais com exemplos e prioridades; ADRs em docs/architecture.
- Testes de caracterização para pontos de risco (run/extração, regras, persistência, APIs), baseline comparável do loop, lista de gates da refatoração.

## Critério de aceite
Plano de evolução arquitetural fundamentado em código real e testes, sem mudança cosmética ou redesign integral.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p49/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
