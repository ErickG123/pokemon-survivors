# P31 — Resultados, histórico e análise de partidas

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P31-RESULTADOS-HISTORICO-ESTATISTICAS.md)

## Objetivo

Entregar resultado e histórico transparentes, incentivando nova expedição e proporcionando dados úteis para balanceamento.

## Resultado local

Estado **PARCIAL**. Resultados e histórico persistido.

## Continuidade

Análise detalhada de partidas pendente.

## Escopo solicitado

- Criar tela de resultado a partir do RunResult do core: sucesso/derrota/abandono, tempo, contrato/objetivos, equipe/forma, dano por técnica, eliminações, capturas, recursos, pesquisa, XP, recompensas mantidas/perdidas e motivo de falha.
- Implementar reward ledger visível e consolidação idempotente. Mostrar diferença entre ganhos temporários e permanentes e estado de captura pendente/consolidada.
- Criar histórico local com filtros por região, espécie, modo, resultado, dificuldade e data; resumo e detalhes de builds/técnicas. Evitar excesso de indicadores sem função e permitir retry/preparar próxima partida.
- Instrumentar métricas de balanceamento e debugging, com versão/seed do conteúdo e dados de run úteis. Telemetria técnica local sem coleta externa desnecessária.
- Preparar contratos de histórico e ranking futuro distintos: resultado local é útil ao jogador, resultado online verificado será decidido pelo servidor.

## Critérios originais

- Testes de cálculo, divisão por zero, tempo pausado, dano atribuído, recompensas, conclusão única, histórico e filtros.
- E2E vitória, derrota, extração e abandono; verifica métricas, itens/capturas, retorno à base e nova partida. Capturar screenshots reais e testar reload de estado via contrato.
- **Critério de aceite.** todos os resultados são explicáveis, histórico condiz com gameplay, jogador sabe o que conquistou e o próximo passo.
