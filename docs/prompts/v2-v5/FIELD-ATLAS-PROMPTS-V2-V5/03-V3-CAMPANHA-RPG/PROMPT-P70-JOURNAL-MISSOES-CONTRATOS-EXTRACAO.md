# P70 — Motor de missões narrativas, secundárias e conclusão

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P69,P68  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Conectar objetivos narrativos e contratos à extração, recompensas e mapa.

## Implementação da fase
- Reuse contrato P20/P22 e motor atual; modele objetivo composto/sequencial/opcional com eventos observáveis (visita/registro/captura escolta/coleta/derrota/defesa, conforme features). Estado objetivo owner e progress tracking, failure/retry/checkpoint, condições de saída e consequência.
- Implementar mission journal: missão ativa, requisitos, alvo/POI via P63, objetivo e recompensa explícitos, dicas contextuais/manual, favoritar/rastrear quando houver múltiplas, estados concluído/bloqueado. Evitar poluir HUD. Relacione missão narrativa à expedição real e retorno NPC.
- Unificar finalização: aceitar missão, run snapshot, resolver fatos, extração validada, atomic commit de recompensa+campaign flag ou transação design fundamentada; reiniciar/derrota não concede flag, retry/replay com reward policy distinta. Parciais de pesquisa apenas se regra já prevista.
- Distinguir missão principal/side/contratos repetíveis/treino e modo livre; mode adapters e progressão sem roubar flags. Validar server-side em coop, interações simultâneas e shared objectives, elegibilidade individual em P77.

## Validação específica
- Casos de objetivo fora de ordem, falha, abort/retry, jogador derrota/no extract, entrega duplicada, missão unlock, POI desatualizado; integração banco e save.
- E2E missão completa real, journal/HUD/feedback/retorno e cutscene/dialogue; regressões contratos livres e alternativos.

## Critério de aceite
Campanha usa o gameplay existente e progresso legítimo; objetivos e recompensas claros e sem duplicação.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p70/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
