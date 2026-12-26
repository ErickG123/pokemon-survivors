# P53 — Grounding 2.5D, câmera, navegação e colisões

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P52  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Garantir que sprites e objetos pareçam fisicamente apoiados no plano do cenário e se movam corretamente.

## Implementação da fase
- Releia auxiliar grounding, use laboratório existente; audite eixos/unidades, anchor importado por frame, baseline de transparência, feet/pivot, altura lógica vs visual e shadow contact. Use fonte de superfície autoritativa para XZ→Y/normal/collider; render interpola sem alterar regra. Perfis terrestre, aéreo e aquático explícitos, altura de voo intencional.
- Teste terreno plano, rampa, degrau, ponte, plataforma, penhasco, pedra, árvore, margem, água, porta e spawn. Corrija pathing, collision layer, slope/step, follow/avoidance, separação entre aliados/inimigos e recovery contra stuck. Não compensar com offset Y global, não atravessar árvore por falha de colisor.
- Ajuste input direção/diagonal, velocidade em terreno, aceleração/esquiva/estado, facing e camera projection, zoom e occlusion do jogador atrás de objetos. Sombra, escala, pixel filtering e transição animação validada em todos perfis.
- Reproduza oscilação da superfície aquática: plano físico/visual estável, onda por shader/normal/UV sem mudar altura lógica ou escala global; colisão e spawn por regras claras.

## Validação específica
- Grounding lab e screenshots/frames em direções/alturas, assert contato dentro de tolerância justificada em unidades de mundo, voo/água com regra própria. Fixture de seed/portal e validação de trajetória real.
- Benchmark movimento/colisão e jogo local/coop, câmera e input sob resize/pausa e parede. Corrija discrepâncias com captura antes/depois; revise rules.

## Critério de aceite
Personagens terrestres apoiados, voo legítimo distinto, água estável e nenhuma colisão/câmera crítica nas rotas testadas.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p53/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
