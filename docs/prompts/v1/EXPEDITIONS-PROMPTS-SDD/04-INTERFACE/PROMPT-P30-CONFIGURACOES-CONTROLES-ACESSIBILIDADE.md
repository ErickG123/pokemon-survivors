# P30 — Configurações, controles e acessibilidade

**Pré-requisitos** · P26,P29

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Entregar configurações persistentes e controle de experiência sem interferir na simulação ou comprometer legibilidade em dispositivos suportados.
## Implementação da fase
- Criar grupos de configurações de vídeo (qualidade, resolução/escala, limite opcional de FPS, fullscreen), input, áudio autorizado, gameplay, UI, idioma e acessibilidade. Defaults calibrados e reset por grupo/global.
- Remapear ações teclado/mouse e gamepad suportado, detectar conflitos, restaurar e exibir bindings efetivos no HUD/tutorial. Implementar navegação por controle onde viável. Avaliar toque/mobile sem prometer compatibilidade total não testada.
- Integrar redução de tremor/flashes, contraste, tamanho de UI, feedback além de cor, números de dano e opção de autoataque básico. Separar ajuste visual de regras de dano/velocidade.
- Persistir schema de settings com versão e migração futura, tratar storage inválido e permissões de fullscreen/gamepad conforme browser. Proteger contra opções que tornem UI inacessível.
- Organizar aplicação de preset com orçamento de render/partículas, trocar durante pausa, validar recursos de GPU e fallback ao modo suportado.
## Validação e conclusão
- Testes de defaults, validação, migração, conflito de teclas, remapeamento, reset e aplicação de presets.
- E2E altera configurações, testa movimento/ataques, fecha/reabre e verifica persistência. Resolução/resize, controle quando acessível, redução de flashes e legibilidade. Registrar limitações mobile/gamepad se não houver dispositivo real.
- **Critério de aceite.** opções úteis funcionam e persistem, controle remapeável e experiência acessível com regressões evitadas.

## Entrega e continuidade

Registre em `docs/specifications/p30/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
