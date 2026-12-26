# P22 — Ciclo completo da expedição e extração

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P22-EXPEDICOES-EXTRACAO-RESULTADO.md)

## Objetivo

Unificar combate, exploração, captura, contrato, equipe, progressão e resultado numa experiência de expedição completa jogável.

## Resultado local

Estado **PARCIAL**. Playthrough local concluído com captura, objetivo e extração.

## Continuidade

Balanceamento e testes humanos pendentes.

## Escopo solicitado

- Implementar RunSession com identificação, seed, versão de conteúdo, regras, equipe inicial, contrato, estado, relógio, checkpoints e eventos. Transições preparação → ativa → extração → resultado ou derrota/abandono.
- Definir zonas de extração, condição de desbloqueio, janela de permanência/defesa, interrupção, saída bem-sucedida e encerramento seguro. Indicador claro de objetivo e saída; não exigir caminho inacessível.
- Consolidar XP, recursos, capturas pendentes, pesquisa parcial e progresso conforme resultado. Transação lógica idempotente no core, evitando recompensa duplicada em duas telas, refresh ou clique repetido. Persistência real será consolidada P32.
- Integrar derrota de equipe, abandono com confirmação e perda conforme política, reinício e saída. Resultado apresenta durante o ciclo os campos essenciais, sem exigir UI final de P31.
- Criar fixture de expedição curta e outra padrão inicial de duração alvo, medir pacing, mapa, horda, progressão. Documentar o primeiro vertical slice completo e estabilizar bugs encontrados.

## Critérios originais

- Unitários de transições, extração cancelada, sucessos/falhas, clocks, reward ledger, duplicidade, captura pending/committed/derrota. Teste seed e navegação.
- E2E completo: preparar equipe → missão → explorar → lutar → escolher upgrade → capturar → concluir objetivo → extrair → resultado. Segundo teste perde/abandona, verifica regras e reinicia.
- **Critério de aceite.** uma expedição completa ponta a ponta jogável, com resultados coerentes. Relatório de playthrough, métricas, imagens e bugs corrigidos.
