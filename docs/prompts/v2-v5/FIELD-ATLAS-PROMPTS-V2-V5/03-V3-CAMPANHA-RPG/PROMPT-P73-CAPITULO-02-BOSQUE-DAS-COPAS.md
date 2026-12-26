# P73 — Capítulo 2 — Bosque das Copas

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P72  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Adicionar região florestal e evolução de desafio, com exploração vertical e companheiros.

## Implementação da fase
- Construa mapa original com árvores altas, passarelas/plataformas, riacho, trilhas, clareiras e ruína pequena; inspire-se apenas em linguagem de floresta arborizada. Valide collider/navmesh, rampas, camera occlusion e altura/grounding, rota principal e atalhos permitidos.
- NPC/diálogo de pesquisa e investigação, objetivo de pistas/registro, encontros por habitat, coleta e captura opcional, guardião original no fim. Preparação e extração com regras explícitas, seed fixo narrativa e variantes de contrato se suportadas.
- Introduza lições de companheiro/troca, técnicas, recursos/mapa e tipos/resistências, objetivos opcionais sem travar campanha. Use estratégia de ameaça e counterplay legível; tutorial não exige espécie rara ou upgrade específico.
- Recompensa/desbloqueio de porto, descoberta de POI e Manual sem spoiler, retorno e replay com política. Reutilize core e kit sem scripts especiais redundantes.

## Validação específica
- E2E desbloquear após ch1, cruzar passarelas/níveis, combate/guardião/extração, side objective e derrota/retry; testar graph e save.
- Screenshots e trajetória de terreno desnível, companheiros/inimigos e câmera, bioma com GPU/benchmark conforme gate, sem spawn bloqueado.

## Critério de aceite
Região florestal distinta e segundo capítulo avanço completo, com mecânicas demonstradas e progressão coerente.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p73/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
