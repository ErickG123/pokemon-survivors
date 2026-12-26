# P29 — Tutorial, onboarding e aprendizado

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P29-TUTORIAL-ONBOARDING-AJUDA.md)

## Objetivo

Ensinar o jogador a usar movimentação, ataques, equipe, captura, objetivo e extração em uma experiência inicial curta e integrada.

## Resultado local

Estado **PARCIAL**. Manual, treino e dicas contextuais com opção de dispensar.

## Continuidade

Tutorial guiado completo para todas as ações ainda requer revisão.

## Escopo solicitado

- Projetar sequência de tarefas e hints progressivos: escolher inicial, mover, mirar/atacar, esquivar, ganhar XP, escolher melhoria, interagir/capturar e extrair. Introduzir troca quando segundo membro estiver disponível. Não despejar todos os sistemas num modal longo.
- Criar contrato tutorial com ambiente controlado e spawn previsível, ajuda contextual, indicadores de tecla que respeitam remapeamento, pause/resume e segurança contra travamento por ação inesperada.
- Permitir pular, repetir e retomar tutorial com progresso versionado e recompensas idempotentes. Disponibilizar ajuda de controles e referência de mecânicas na base.
- Implementar mensagens de erro e pistas úteis para objetivos, falhas/cooldowns e captura. Testar todas as condições de avanço, caminhos alternativos e recuperação.
- Definir tarefas de usabilidade com mensuração de tempo, hesitações e erros. Evidências de testes humanos só quando participantes reais forem possíveis; QA automatizado e revisão do agente separados.

## Critérios originais

- Unitários da máquina de estados e eventos do tutorial, skip/restart, recompensas, finalização e persistência. Teste comportamento se objetivo é realizado antes do hint.
- E2E novo perfil termina tutorial, pula e repete, não duplica recompensa, entra em expedição padrão. Capturar screenshots e tempo de fluxo.
- **Critério de aceite.** aprendizado funcional sem bloqueios, conclusão clara e uso de mecânicas essenciais comprovado.
