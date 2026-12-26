# P50 — Implementar melhorias de arquitetura e Clean Code

**Marco:** V1.1 · Consolidação  
**Dependências:** P49  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Corrigir violações de fronteira e problemas de manutenção verificados, preservando jogabilidade.

## Implementação da fase
- Priorize separação de regras puras de simulação vs renderer/UI/infra, comando/evento tipado, owner único de regras de dano/captura/recompensa/contrato. Preserve ECS e algoritmos; isole clock/RNG e estado com adapters onde efetivamente necessário.
- Refatore casos de uso de perfil, run, resultado e recompensa: controllers/handlers delgados, validações e autorização nas fronteiras, transação/ledger owner, ports necessários e errors tipados. Integração de contratos sem breaking change; migração/gateway testado se requerido.
- Corrija ciclos, imports internos, dependências indevidas, arquivos god com responsabilidades independentes, any/casts inseguros e duplicação de regras, cleanup de listeners e render-loop. Use naming/format e testes; não extrair classes só para reduzir linhas, não mudar API pública sem plano.
- Entregue em fatias pequenas com caracterização→mudança→regressão; adicione enforceable architecture check (imports ou config do lint) com allowlist mínima de dívida documentada. Não desabilitar strict/lint; promover gradualmente opções mais estritas se custo suportável.

## Validação específica
- G-CODE/DOMAIN/IO: lint, typecheck, build, teste de boundaries/ciclos, aplicação rodada; unit e integração save/DB/authority.
- Replay/seeds e playthrough solo/coop comparáveis antes/depois, sem diferença não planejada nas regras, contrato, save ou performance. Relatório de dívida resolvida/restante e exceções.

## Critério de aceite
Fronteiras e código melhorados por evidência, invariantes preservadas; sem regressão de gameplay nem abstrações especulativas.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p50/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
