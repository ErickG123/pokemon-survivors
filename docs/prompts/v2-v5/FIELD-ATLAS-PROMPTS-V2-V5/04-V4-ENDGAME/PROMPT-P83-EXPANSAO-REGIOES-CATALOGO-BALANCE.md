# P83 — Expansão de regiões, variantes, roster e balanceamento

**Marco:** V4 · Expansão opcional (após aceite de escopo)  
**Dependências:** P82  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Criar processo sustentável para aumentar conteúdo em escala mantendo qualidade.

## Implementação da fase
- Use kit Blender, graph e schemas para uma nova sub-região original com gate, rota/POIs, encontros, eventos e desafio; escolha por lacuna de bioma e conteúdo observado. Não duplicar mapas existentes nem reconstruir regiões clássicas.
- Amplie catálogo apenas com autorização/proveniência e cobertura real de assets/animações, move/evolution/habitat; políticas de raridade/forma e versionamento, migração de IDs sem apagar coleção antiga. Evite adicionar espécie por quantidade.
- Balancear builds, relações de tipo e progressão por dados de testes; revisar diversidade, poder, recompensas e dificuldade por tier/modo/coop. Não confundir PokéAPI canônica com regra de jogo.
- Implementar validação/lab e documentação para futuros content packs com schema compatibility, dependency/manifest e rollback; atualização do manual e mapa automaticamente onde adequado.

## Validação específica
- Lote de seeds e todos validators content/asset/graph, carga/migração saves, execução real de nova região e encontros, review screenshots por bioma.
- Regressões campanha/loja/core, stress/GPU/coop, relatório cobertura e limites.

## Critério de aceite
Expansão concreta jogável e pipeline reproduzível para novo conteúdo sem perda de qualidade.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p83/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
