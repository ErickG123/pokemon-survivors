# P63 — Mapa-múndi, descoberta, navegação e eventos ambientais

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P62,P60  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Transformar a topologia de mundo em orientação útil e exploração recompensadora.

## Implementação da fase
- Projete mapa-múndi original representando regiões/portais/gates e minimapa local a partir do mesmo graph/POI metadados, não coordenadas duplicadas. Mostrar posição, objetivo, saída, caminho conhecido, área não explorada e motivo de região bloqueada sem spoiler.
- Descoberta persistente por perfil, áreas reveladas por visita/interação, markers de recursos e NPCs descobertos, critérios explícitos para viagem rápida se implementada e estado safe. Evite subir estado por simples navegação UI.
- Defina encontros/eventos locais curtos (recurso, pesquisa, resgate pequeno, mudança climática) com seed, budget e prioridade de missão; não criar eventos que bloqueiem saída ou causem recompensa dupla.
- UI game-like, atalhos remapeáveis e legenda legível, overlay sem capturar input indevido; modo coop mapa/pause não para sessão. Dados de localização linkados ao Manual de Campo quando disponível.

## Validação específica
- Testes de graph/descoberta/lock, mapa→portal real, reload e troca de capítulo sem perder marcadores, objetivos atualizados.
- E2E em rota com segredo/POI, navegação/comandos, cenários sem spoilers, screenshots/resizes e performance.

## Critério de aceite
Mapa orienta exploração real e viagens sem divergência de dados ou desbloqueio indevido.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p63/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
