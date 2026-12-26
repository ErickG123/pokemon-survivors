# P74 — Capítulo 3 — Porto das Marés

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P73  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Introduzir cidade portuária, navegação costeira, comércio e viagens sem quebrar o fluxo de expedições.

## Implementação da fase
- Use kit Blender para mapa próprio de porto, píer, enseada, comércio/laboratório costeiro, residências e acesso a embarcação/rota. Layout próprio, água física estável com margem/collider e passagens, clareza de entrada e retorno; não recriar porto clássico.
- NPCs de pesquisa costeira e comércio, missão de amostras/entrega/resgate conforme engine, encontros aquáticos e terrestres válidos, risco de água/terreno com visual legível. Viagem/portal a destino controlado por graph, não prometer simulação de embarcação se não implementada.
- Integrar loja, clínica, itens/equipamentos e lições correspondentes do P65, serviço com saldo real, unlock de rota/viagem e mapa. Side quest opcional e recompensa balanceada, evitar progress gate por dinheiro aleatório.
- Expedição com extração costeira, retorno/diálogo, descoberta de rota à caldeira; manual de região apenas após descoberta e retry/replay.

## Validação específica
- E2E andar porto/serviços, comprar e retomar, cruzar portal/costa, objetivos/extração, save/migração e acesso próximo capítulo.
- Valide água estável, distância/ground, nav, docks, colisões e visual/câmera; dois clientes e reconnect em transição, sem duplicar item.

## Critério de aceite
Porto vivo com serviços e deslocamento integrados; terceiro capítulo funcional com ambiente e economia distintos.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p74/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
