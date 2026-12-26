# P54 — IA, encontros selvagens e companheiros

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P53  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Preencher regiões com inimigos/selvagens vivos, variados e previsíveis sem spawn inválido ou horda excessiva.

## Implementação da fase
- Audite spawner/habitat/diretor de ameaça atual (especialmente mapa vazio); instrumente razões da falha (pool, cap, cooldown, distância, nav, conteúdo, objetivo). Spawn table por bioma/raridade/horário/regra de missão com seed, limites e budgets, spawn fora de visão quando regra exigir e ponto alcançável.
- Modele comportamento por arquétipo neutro, territorial, perseguidor, suporte/elite, telegráficos, fuga, leash e retorno; companheiros seguem/formação, proteção e recuperação de path. Desacople IA do frame gráfico, atualize por relevância; evitar script exclusivo por espécie quando configuração funciona.
- Tratamento de captura/KO/respawn/despawn, encontros especiais, eventos e objetivo; não gerar espécie sem assets ativos válidos. Escala de pressão para grupo 1–4 e modo; core autoritativo, não permitir cliente spawnar inimigos.
- Adicione lab de densidade/seed, visualização debug de spawn/paths e razões, sem overlay de produção. Ajuste distribuição para exploração e ação sem tornar rotas seguras hordas forçadas.

## Validação específica
- Seeds determinísticas, habitat/raridade/limites, trajetória de inimigo e companheiro, spawn unreachable corrigido, estados de morte/captura, pressão solo/coop.
- Playwright em rota real mostra encounters e ataques/spawn observáveis, benchmark degraus 50/100/200/400 quando suportados, logs e screenshots.

## Critério de aceite
Mundo povoado com ecossistema legível, limites reproduzíveis e comportamento coerente com objetivos e desempenho.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p54/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
