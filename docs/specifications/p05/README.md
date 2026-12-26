# P05 — Motor de simulação, entidades e comandos

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P05-MOTOR-SIMULACAO-ENTIDADES-INPUT.md)

## Objetivo

Implementar game-core em TypeScript puro com estado explícito e loop estável, separando simulação, apresentação e entrada, para reutilização posterior no servidor.

## Resultado local

Estado **PASS**. Core puro, comandos e passo fixo; tests/core.test.ts.

## Continuidade

Reavaliar após alterações de simulação.

## Escopo solicitado

- Definir entidades/IDs, componentes/dados, sistemas, eventos, comandos tipados, relógio de simulação, RNG seeded e snapshot. Escolher estratégia simples e mensurável, evitando organização de ECS sem necessidade real.
- Criar tick fixo inicial de referência e interpolação para render, limites de catch-up, pausa, resume, foco/perda de aba, tempos de cooldown e ordem estável de resolução. Não aplicar delta enorme após aba inativa.
- Implementar input actions (movimento WASD, mira, interação, ataques, esquiva, seleção, pausa) com deadzone de analógico quando aplicável, teclado/mouse e interface futura de gamepad/touch. Estado de entrada independe da renderização.
- Implementar um player e entidades de teste com estado de movimento, vida, facção, forma, posição/velocidade e eventos. Integrar renderer existente por snapshot e UI via seletores/eventos, sem sincronizar todo estado a cada frame.
- Definir fixtures e driver de gameplay deterministicamente seedado, logs de eventos e replay básico de comandos para reproduzir bugs. Não prometer determinismo entre plataformas sem medir.

## Critérios originais

- Testes unitários para tick, pausa, catch-up, RNG, comandos inválidos, remoção de entidade, snapshot imutável/serializável e invariantes. Rodar mesma seed/inputs repetidamente e comparar estado dentro do ambiente testado.
- E2E real mostra movimento de sprite, pausa e retomada sem saltos, reinício, perda de foco e troca de tamanho de tela. Medir custo do tick.
- **Critério de aceite.** core funcional em teste Node/browser, movimento controlado por ações, renderer desacoplado e reprodução de bugs viável.
