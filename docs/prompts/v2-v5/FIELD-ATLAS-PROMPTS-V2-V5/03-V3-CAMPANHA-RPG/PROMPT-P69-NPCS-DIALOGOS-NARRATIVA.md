# P69 — NPCs, conversas, escolhas e narrativa original

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P68,P61  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Dar vida às cidades e missões com sistema de diálogos e NPCs autorais.

## Implementação da fase
- NPCDefinition com IDs, região/POI/anchor, papel, estado/condição, dialogue graph, ações de missão/serviço tipadas, localization e versões. Personagens originais (pesquisadores, comerciantes, guias), sem reproduzir elenco ou roteiros de jogos existentes.
- Conversation state: iniciar/interagir, texto/etapas/escolha, condições e consequências validadas, finalizar/cancelar/reabrir sem repeats de prêmio; quest actions chamam aplicação, não executar código arbitrário de conteúdo. Branches e diálogos contextuais por capítulo, flags e progresso.
- UI com texto legível, avatar/ícone permitido ou original, teclado/mouse, histórico curto/skip e redução de movimento; feedback de falha e missões disponíveis, sem tomar input do jogo incorretamente, pause coop e NPC busy/reconnect.
- Colocar NPCs em cidades/interiores por sockets Blender, visibilidade/colisão/idle e direção; não exigir dublagem protegida. Autorize estado online e proteja contra malicious dialogue action.

## Validação específica
- Validator graph sem refs órfãs, branches/dead ends intencionais, conditions, skip/cancel/replay, NPC interaction e side effects idempotentes.
- E2E conversar, aceitar missão/serviço real, avançar, voltar e reload/dialogue choices; revisão visual e grounding de NPCs; coop sem interromper partida de outros.

## Critério de aceite
NPCs e diálogos interativos evoluem com o mundo e executam ações legítimas, sem texto isolado ou progressão falsa.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p69/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
