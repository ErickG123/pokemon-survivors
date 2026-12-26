# P05 — Motor de simulação, entidades e comandos

**Pré-requisitos** · P04

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Implementar game-core em TypeScript puro com estado explícito e loop estável, separando simulação, apresentação e entrada, para reutilização posterior no servidor.
## Implementação da fase
- Definir entidades/IDs, componentes/dados, sistemas, eventos, comandos tipados, relógio de simulação, RNG seeded e snapshot. Escolher estratégia simples e mensurável, evitando organização de ECS sem necessidade real.
- Criar tick fixo inicial de referência e interpolação para render, limites de catch-up, pausa, resume, foco/perda de aba, tempos de cooldown e ordem estável de resolução. Não aplicar delta enorme após aba inativa.
- Implementar input actions (movimento WASD, mira, interação, ataques, esquiva, seleção, pausa) com deadzone de analógico quando aplicável, teclado/mouse e interface futura de gamepad/touch. Estado de entrada independe da renderização.
- Implementar um player e entidades de teste com estado de movimento, vida, facção, forma, posição/velocidade e eventos. Integrar renderer existente por snapshot e UI via seletores/eventos, sem sincronizar todo estado a cada frame.
- Definir fixtures e driver de gameplay deterministicamente seedado, logs de eventos e replay básico de comandos para reproduzir bugs. Não prometer determinismo entre plataformas sem medir.
## Validação e conclusão
- Testes unitários para tick, pausa, catch-up, RNG, comandos inválidos, remoção de entidade, snapshot imutável/serializável e invariantes. Rodar mesma seed/inputs repetidamente e comparar estado dentro do ambiente testado.
- E2E real mostra movimento de sprite, pausa e retomada sem saltos, reinício, perda de foco e troca de tamanho de tela. Medir custo do tick.
- **Critério de aceite.** core funcional em teste Node/browser, movimento controlado por ações, renderer desacoplado e reprodução de bugs viável.

## Entrega e continuidade

Registre em `docs/specifications/p05/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
