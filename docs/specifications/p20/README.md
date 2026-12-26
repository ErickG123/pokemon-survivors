# P20 — Missões, contratos e sistema de objetivos

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P20-MISSOES-CONTRATOS-OBJETIVOS.md)

## Objetivo

Criar contratos de expedição configuráveis que utilizam o mundo, com objetivo primário, condições, recompensa e feedback.

## Resultado local

Estado **PARCIAL**. Contratos de pesquisa e combate.

## Continuidade

Variedade e condições adicionais pendentes.

## Escopo solicitado

- Definir ContractDefinition e instância de missão: região, dificuldade, seed, condições iniciais, objetivos, tarefas opcionais, política de saída, recompensas, pré-requisitos e falhas. Serializar estado e eventos.
- Implementar máquina de estados de objetivo: iniciar, progresso, completo, falho/cancelado, recompensa pendente. Contabilizar eventos de pesquisa, captura, combate, chegada, defesa e resgate sem duplicar progressos.
- Implementar pelo menos 2 contratos completos: pesquisa/exploração e combate/defesa. Criar base configurável para caçada, resgate, recuperação e guardião; habilitar extras somente com gameplay/QA real.
- Integrar seleção provisória de contrato, indicador de objetivo atual, progresso, localização, comunicação de requisito e feedback de conclusão. Sem contrato impossível por seed; validação com mundo antes de iniciar.
- Definir recompensas por sucesso/falha, pesquisa parcial e dependência da extração. Preparar tabela de dificuldade, variantes e telemetria para balanceamento.

## Critérios originais

- Testes de transições, eventos duplicados, condições de conclusão/falha, recompensa, spawn de objetivo em local válido e dependência de recursos.
- E2E executa os dois contratos completos no mapa real e falha um deles, verifica indicador, estados e retorno. Testar várias seeds e objetivos opcionais.
- **Critério de aceite.** contratos dão propósito mensurável e resultados distintos, sem bloqueio por mapa inválido. Documentar quais tipos estão funcionais e quais ficam na expansão.
