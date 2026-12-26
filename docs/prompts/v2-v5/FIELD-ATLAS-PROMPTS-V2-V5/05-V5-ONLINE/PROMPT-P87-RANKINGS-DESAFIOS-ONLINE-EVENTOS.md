# P87 — Rankings confiáveis, desafios online e eventos cooperativos

**Marco:** V5 · Expansão opcional (após aceite de escopo)  
**Dependências:** P86,P82  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Fortalecer progressão competitiva sem fraude, jogo pago ou mistura de dados offline.

## Implementação da fase
- Audite rankings/eventos atuais; score policy por modo/seed/version/party, resultado unicamente autoritativo, perfis elegíveis e tie-break determinístico. Separar solo/coop/tier/sazonal quando pertinente, nunca importar score offline como verificado.
- Implementar desafio/evento online com janela de servidor, catálogo/version pinning, idempotent run completion, atualização transacional/consistência declarada, paginação/índices, retry e duplicate handling. Não executar job com side effects sem lock/idempotência.
- UI de ranking/desafio legível, perfil pseudônimo e privacy, opt-out/visibilidade conforme escopo e regras existentes. Mostrar modo/seed/versão, status de verificação e indisponibilidade, no fake score. Moderar abuso e rate.
- Monitorar exploração de score, inputs inválidos, incompatibilidade de versão, reconexão/restart e reward; documentação de fair play, logs sem segredo. Atualizar manual.

## Validação específica
- Integration DB concurrent rank updates, tie-break/pagination, invalid/offline/replay/malicious result, event time boundary, restart/retry.
- E2E run verificada→resultado→ranking e desafio coop, filtros e screenshots, falha de rede com UI resiliência.

## Critério de aceite
Rankings reais e justos por contrato autoritativo e eventos versionados; nenhum score falsificado por cliente.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p87/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
