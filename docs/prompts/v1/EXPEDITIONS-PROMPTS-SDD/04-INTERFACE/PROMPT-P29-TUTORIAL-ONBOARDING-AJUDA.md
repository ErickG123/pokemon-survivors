# P29 — Tutorial, onboarding e aprendizado

**Pré-requisitos** · P28,P26

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Ensinar o jogador a usar movimentação, ataques, equipe, captura, objetivo e extração em uma experiência inicial curta e integrada.
## Implementação da fase
- Projetar sequência de tarefas e hints progressivos: escolher inicial, mover, mirar/atacar, esquivar, ganhar XP, escolher melhoria, interagir/capturar e extrair. Introduzir troca quando segundo membro estiver disponível. Não despejar todos os sistemas num modal longo.
- Criar contrato tutorial com ambiente controlado e spawn previsível, ajuda contextual, indicadores de tecla que respeitam remapeamento, pause/resume e segurança contra travamento por ação inesperada.
- Permitir pular, repetir e retomar tutorial com progresso versionado e recompensas idempotentes. Disponibilizar ajuda de controles e referência de mecânicas na base.
- Implementar mensagens de erro e pistas úteis para objetivos, falhas/cooldowns e captura. Testar todas as condições de avanço, caminhos alternativos e recuperação.
- Definir tarefas de usabilidade com mensuração de tempo, hesitações e erros. Evidências de testes humanos só quando participantes reais forem possíveis; QA automatizado e revisão do agente separados.
## Validação e conclusão
- Unitários da máquina de estados e eventos do tutorial, skip/restart, recompensas, finalização e persistência. Teste comportamento se objetivo é realizado antes do hint.
- E2E novo perfil termina tutorial, pula e repete, não duplica recompensa, entra em expedição padrão. Capturar screenshots e tempo de fluxo.
- **Critério de aceite.** aprendizado funcional sem bloqueios, conclusão clara e uso de mecânicas essenciais comprovado.

## Entrega e continuidade

Registre em `docs/specifications/p29/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
