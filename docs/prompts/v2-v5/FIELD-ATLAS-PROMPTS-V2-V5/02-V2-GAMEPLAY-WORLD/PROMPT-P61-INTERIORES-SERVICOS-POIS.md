# P61 — Interiores funcionais, acesso a construções e serviços

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P60  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Tornar edifícios significativos para o jogador, preparando NPCs e serviços da campanha.

## Implementação da fase
- Classifique prédio acessível vs cenário com sinalização clara; escolha primeiros interiores originais clínica, loja, laboratório e treino, gerações via kit Blender com door sockets, volumes, escala/NPC e câmera interior. Evite interior para cada casa sem gameplay.
- Portal entrada/saída com return anchor, nav, floors/occlusion/camera e safe zone, carregamento/retry; restrição de simultaneidade de sala coop se necessária, explicada. Não spawnar no interior de colisor ou móveis.
- Integrar NPC/interaction prompts e serviços reais já existentes (recuperação, inventário/compra se disponível, equipe, treino, pesquisa). Reusar regras de custo/recompensa; onde ainda não houver backend/economia, usar fluxo existente seguro/indisponível explícito até P71, sem botão falso ou saldo fictício.
- Padronize POI metadata, estado de descoberta, ícone/labels do mapa futuro, horários/políticas e navegação teclado. Ambientação própria sem música protegida.

## Validação específica
- Navegue em cada interior e saída para posição correta, câmera/colisão e screenshots; teste custo/recuperação, sem cobrar duas vezes nem buff indevido.
- Múltiplas entradas e saídas, reload em interior, coop conforme regra, interação/foco/input e assets validation.

## Critério de aceite
Interiores utilizáveis e conectados, com serviços reais e estado persistente, sem portas enganadoras.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p61/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
