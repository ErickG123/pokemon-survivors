# P86 — Coop avançado 2–4 jogadores e teste prolongado

**Marco:** V5 · Expansão opcional (após aceite de escopo)  
**Dependências:** P85,P77,P48  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Completar validação de coop com estresse real e corrigir falhas de sincronização, latência e reconexão.

## Implementação da fase
- Reuse servidor autoritativo e snapshot/prediction/interpolation, revisar command seq/ack, timestamp/clock, tickrate/bandwidth, resync/full snapshot, reconnect token e session TTL. Não permitir ação antiga pós reconnect, desync silencioso ou trust client; degrade visual antes de autoridade.
- Execute G-COOP4 com 4 navegadores/perfis, partidas reais repetidas por 90 min alvo, cenários de latência/jitter/perda efetivos, conexões interrompidas em captura, evolução, escolha, lobby/party se implementados, missão, boss, extração e retorno; ausência/retorno host conforme regra. Diferencie automação 4 clientes de 4 humanos.
- Teste concorrência de loot/reward/ledger, migração/restauração, tentativa de comando inválido/duplicado/forjado, payload limit e rate, incompatible version. Instrumentação tick p95, RTT p95, bytes, CPU/mem, divergência, event/trace e clear cleanup.
- Otimize gargalos comprovados (delta, batching, relevance, pools, query) com benchmark comparável; preservar determinismo/invariantes e solo. Run scripts cross-platform e relatório reproduzível.

## Validação específica
- G-COOP4 completo com logs/duração/conexões e resultados DB; usuários 2/3/4; soak suficiente ou PARCIAL explícito. G-GPU física cliente se disponível, teste de rede controlada e reconnect.
- Revisão visual HUD ally/lag/failure/rejoin e gameplay ao vivo; retestes após correção.

## Critério de aceite
Quatro clientes independentes suportados de forma comprovada, sem perda ou recompensa duplicada; certificação depende de soak real.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p86/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
