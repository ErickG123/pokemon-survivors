# P22 — Ciclo completo da expedição e extração

**Pré-requisitos** · P14,P20,P21

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Unificar combate, exploração, captura, contrato, equipe, progressão e resultado numa experiência de expedição completa jogável.
## Implementação da fase
- Implementar RunSession com identificação, seed, versão de conteúdo, regras, equipe inicial, contrato, estado, relógio, checkpoints e eventos. Transições preparação → ativa → extração → resultado ou derrota/abandono.
- Definir zonas de extração, condição de desbloqueio, janela de permanência/defesa, interrupção, saída bem-sucedida e encerramento seguro. Indicador claro de objetivo e saída; não exigir caminho inacessível.
- Consolidar XP, recursos, capturas pendentes, pesquisa parcial e progresso conforme resultado. Transação lógica idempotente no core, evitando recompensa duplicada em duas telas, refresh ou clique repetido. Persistência real será consolidada P32.
- Integrar derrota de equipe, abandono com confirmação e perda conforme política, reinício e saída. Resultado apresenta durante o ciclo os campos essenciais, sem exigir UI final de P31.
- Criar fixture de expedição curta e outra padrão inicial de duração alvo, medir pacing, mapa, horda, progressão. Documentar o primeiro vertical slice completo e estabilizar bugs encontrados.
## Validação e conclusão
- Unitários de transições, extração cancelada, sucessos/falhas, clocks, reward ledger, duplicidade, captura pending/committed/derrota. Teste seed e navegação.
- E2E completo: preparar equipe → missão → explorar → lutar → escolher upgrade → capturar → concluir objetivo → extrair → resultado. Segundo teste perde/abandona, verifica regras e reinicia.
- **Critério de aceite.** uma expedição completa ponta a ponta jogável, com resultados coerentes. Relatório de playthrough, métricas, imagens e bugs corrigidos.

## Entrega e continuidade

Registre em `docs/specifications/p22/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
