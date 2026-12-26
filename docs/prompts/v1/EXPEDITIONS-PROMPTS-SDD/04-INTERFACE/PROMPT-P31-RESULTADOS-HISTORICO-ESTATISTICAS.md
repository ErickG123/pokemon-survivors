# P31 — Resultados, histórico e análise de partidas

**Pré-requisitos** · P22,P26,P28

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Entregar resultado e histórico transparentes, incentivando nova expedição e proporcionando dados úteis para balanceamento.
## Implementação da fase
- Criar tela de resultado a partir do RunResult do core: sucesso/derrota/abandono, tempo, contrato/objetivos, equipe/forma, dano por técnica, eliminações, capturas, recursos, pesquisa, XP, recompensas mantidas/perdidas e motivo de falha.
- Implementar reward ledger visível e consolidação idempotente. Mostrar diferença entre ganhos temporários e permanentes e estado de captura pendente/consolidada.
- Criar histórico local com filtros por região, espécie, modo, resultado, dificuldade e data; resumo e detalhes de builds/técnicas. Evitar excesso de indicadores sem função e permitir retry/preparar próxima partida.
- Instrumentar métricas de balanceamento e debugging, com versão/seed do conteúdo e dados de run úteis. Telemetria técnica local sem coleta externa desnecessária.
- Preparar contratos de histórico e ranking futuro distintos: resultado local é útil ao jogador, resultado online verificado será decidido pelo servidor.
## Validação e conclusão
- Testes de cálculo, divisão por zero, tempo pausado, dano atribuído, recompensas, conclusão única, histórico e filtros.
- E2E vitória, derrota, extração e abandono; verifica métricas, itens/capturas, retorno à base e nova partida. Capturar screenshots reais e testar reload de estado via contrato.
- **Critério de aceite.** todos os resultados são explicáveis, histórico condiz com gameplay, jogador sabe o que conquistou e o próximo passo.

## Entrega e continuidade

Registre em `docs/specifications/p31/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
