# P75 — Capítulo 4 — Vila da Caldeira e cavernas

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P74  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Acrescentar exploração avançada por áreas vulcânicas/cavernas e perigos ambientais justos.

## Implementação da fase
- Modelar vila/montanhas em cratera original, terreno rochoso, cavernas e trilhas, áreas seguras e hazard de calor/lava ou alternativa coerente. Iluminação/legibilidade, rampas, camadas de colisão e spawn; sem layout de cidades clássicas.
- Missão narrativa de mapear atividade/recuperar amostra e investigar instalação/ruína original, elites e POIs; hazard tem telegráfico, efeito/status e counterplay acessível, risco opcional, rota principal possível sem espécie específica obrigatória.
- Integre clima/perigos ao core via definições e eventos, separar VFX de regra, reação elemental documentada e manual/hint; aplicar dificuldade e recompensas por grupo, calibrar anti-softlock/derrota.
- Caminho até chefe/evento intermediário e extração, retorno para descobrir observatório, discovery flags, replay, objetivo secundário opcional. Sem reset de progresso e sem farming necessário.

## Validação específica
- Testes de hazard tick/status/mitigação, nav underground e entradas, visibilidade, KO/retry e objetivo; captura/extração com estados de perigo.
- E2E cap 4 do início ao desbloqueio, screenshots lava/caverna, performance VFX/oclusão e legibilidade com redução de flashes.

## Critério de aceite
Capítulo avançado completo, perigos consistentes com core e navegação/combate legíveis.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p75/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
