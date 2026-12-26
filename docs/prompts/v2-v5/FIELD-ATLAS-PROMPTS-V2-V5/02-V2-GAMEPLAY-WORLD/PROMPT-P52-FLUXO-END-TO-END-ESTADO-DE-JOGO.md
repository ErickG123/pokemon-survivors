# P52 — Unificar ciclo do jogador e lifecycle dos modos

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P48,P51  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Consolidar fluxo base→expedição→resultado→base e contrato de integração com a futura campanha.

## Implementação da fase
- Trace estados reais de menu, perfil, seleção, lobby, loading, entrada, jogo, pause, extração, derrota, resultados/return. Defina RunSession (ou equivalente) owner, transições permitidas, modo/origem do contrato, sessionId/runId/contentVersion, restoration e resultado terminal único.
- Separe fluxo de apresentação e casos de uso; comandos válidos por estado, cancelamento de loading, teardown de scene/listeners/render-loop, input e pausa local/coop, resume após blur. Não duplicar core para modo campanha; modo alternativo não incrementa flags.
- Resolva contratação/recompensa com snapshot de objetivo, equipe e versão; preserve save local e online, regras de capturas pendentes e derrota. Mostre estado/rejeição/retentativa de extração; resultado idempotente e retorno coerente.
- Revise todos modos existentes, sem remover; documente diferenças de entrada, spawn, objetivo e resultado, integração futura de chapter mission e replay. Crie state transition matrix e driver E2E real.

## Validação específica
- Novo/existente perfil, concluir/derrota/abandonar, cancelar/retry/loading error, pausa/refresh/retomar, retorno 10 ciclos sem duplicação de loop/listeners, solo/coop.
- Testes de state machine e idempotência, modo alternativo sem avanço de campanha, save migrado quando aplicável.

## Critério de aceite
Fluxo previsível e reaproveitável pela campanha, sem estados órfãos ou perda de progresso anterior.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p52/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
