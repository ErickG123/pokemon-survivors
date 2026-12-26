# P76 — Capítulo 5 — Observatório Esquecido e chefe final

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P75  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Fechar primeiro arco narrativo com desfecho e desafio significativo, desbloqueando pós-campanha.

## Implementação da fase
- Criar observatório/ruínas e rota de montanha originais, pontos de pesquisa e landmarks, mapa fixo com caminho/saída verificáveis. Roteiro resolve mistério dos capítulos com NPCs e fatos descobertos, sem copiar roteiro/personagens existentes.
- Chefe em fases com state machine e telegráficos, preparação, padrões, enrages limitados/contrajogo, escala por grupo e status/dano conforme core; não construir boss só com mais HP. Arena com câmera, spawn e limites, hazards/timing legíveis.
- Tutorial contextual de chefe P65, treino/replay e estratégia na wiki após descoberta, derrota com retry acessível, sucesso apenas quando chefe/objetivo e extração comprovados. Recompensa final uma vez, flags e unlocks legítimos, epílogo e journal.
- Após conclusão abrir modo pós-campanha/contratos já existentes; não botão de endgame vazio, funcionalidades V4 podem ficar declaradas futuras. Permitir retorno a regiões/quests e opções de replay não ranqueadas conforme design.

## Validação específica
- Testes transição de fases, telegráfico/hit, derrota/retry, reward final idempotente, flags e save, comportamento solo/coop.
- E2E desde cap4 ao epílogo e retorno, replay não duplica, screenshots/frames do chefe e performance, revisar todas 12 lições e fechar as dependentes do tutorial.

## Critério de aceite
Campanha inicial concluível com final próprio, progressão íntegra e pós-campanha acessível sem conteúdo fictício.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p76/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
