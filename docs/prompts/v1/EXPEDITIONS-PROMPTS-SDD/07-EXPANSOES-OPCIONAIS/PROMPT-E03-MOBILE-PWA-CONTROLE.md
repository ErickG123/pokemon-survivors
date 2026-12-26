# E03 — Mobile, toque, controle e PWA

**Pré-requisitos** · P37,P30

**Estado** · Expansão opcional, executar somente quando fizer parte do escopo aprovado.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Expandir a experiência web para dispositivos móveis e outros controles, com performance e acessibilidade verificadas.
## Implementação da fase
- Avaliar dispositivos/navegadores reais disponíveis, orientação, safe areas, WebGL2, memória, input e limites de GPU. Planejar layout landscape ou orientação flexível com fallback claro.
- Implementar joystick virtual e ações de mira/ataque/esquiva/troca/interação, tamanho/posição configuráveis e opção de autoataque, feedback de toque e prevenção de scroll/zoom durante gameplay.
- Aprimorar gamepad, navegação de menus, remapeamento e ícones próprios. Tratar foco, desconexão, deadzone e teclas/gestos sem sobreposição de ações.
- Implementar preset mobile, carga incremental, cache versionado e PWA instalável somente se compatível com arquitetura. Service worker deve tratar atualização/invalidar conteúdo sem corromper save; preservar modo local offline quando assets estiverem cacheados.
## Validação e conclusão
- Testes de viewport, touch, orientação, estado PWA, atualização, offline e controles, incluindo teste físico Android quando ambiente permitir. Medir FPS, frame time, aquecimento/consumo apenas quando observáveis; registrar limites e não alegar cobertura de dispositivos não testados.
- **Critério de aceite.** Exige gameplay completo com controles suportados, layout legível e fallback claro quando hardware incompatível.

## Entrega e continuidade

Registre em `docs/specifications/e03/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
