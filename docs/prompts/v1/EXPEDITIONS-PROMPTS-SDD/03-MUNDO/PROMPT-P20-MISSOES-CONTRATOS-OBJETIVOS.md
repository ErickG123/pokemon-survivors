# P20 — Missões, contratos e sistema de objetivos

**Pré-requisitos** · P19,P12

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar contratos de expedição configuráveis que utilizam o mundo, com objetivo primário, condições, recompensa e feedback.
## Implementação da fase
- Definir ContractDefinition e instância de missão: região, dificuldade, seed, condições iniciais, objetivos, tarefas opcionais, política de saída, recompensas, pré-requisitos e falhas. Serializar estado e eventos.
- Implementar máquina de estados de objetivo: iniciar, progresso, completo, falho/cancelado, recompensa pendente. Contabilizar eventos de pesquisa, captura, combate, chegada, defesa e resgate sem duplicar progressos.
- Implementar pelo menos 2 contratos completos: pesquisa/exploração e combate/defesa. Criar base configurável para caçada, resgate, recuperação e guardião; habilitar extras somente com gameplay/QA real.
- Integrar seleção provisória de contrato, indicador de objetivo atual, progresso, localização, comunicação de requisito e feedback de conclusão. Sem contrato impossível por seed; validação com mundo antes de iniciar.
- Definir recompensas por sucesso/falha, pesquisa parcial e dependência da extração. Preparar tabela de dificuldade, variantes e telemetria para balanceamento.
## Validação e conclusão
- Testes de transições, eventos duplicados, condições de conclusão/falha, recompensa, spawn de objetivo em local válido e dependência de recursos.
- E2E executa os dois contratos completos no mapa real e falha um deles, verifica indicador, estados e retorno. Testar várias seeds e objetivos opcionais.
- **Critério de aceite.** contratos dão propósito mensurável e resultados distintos, sem bloqueio por mapa inválido. Documentar quais tipos estão funcionais e quais ficam na expansão.

## Entrega e continuidade

Registre em `docs/specifications/p20/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
