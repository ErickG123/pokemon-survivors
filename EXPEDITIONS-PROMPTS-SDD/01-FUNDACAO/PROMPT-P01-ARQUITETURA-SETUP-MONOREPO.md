# P01 — Arquitetura, bootstrap e ferramentas de desenvolvimento

**Pré-requisitos** · P00

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar uma base web funcional, com integração inicial do renderer e scripts que o agente consiga executar em Windows e CI. Instalar dependências reais e testar a aplicação.
## Implementação da fase
- Inspecionar repositório e ambiente. Inicializar ou organizar monorepo pnpm, Node LTS compatível e TS strict. Escolher versões verificadas de React/Vite/Babylon.js e registrar lockfile. Preservar código útil. Criar ADR e diagrama de dependências.
- Criar apps/web e pacotes efetivamente necessários (game-core, renderer, contracts, game-content e pipeline conforme uso). Definir fronteiras: core sem DOM, renderer sem regras de dano, React sem loop de simulação. Evitar packages vazios.
- Criar shell de jogo fullscreen com canvas real, tela de carregamento e fallback WebGL2 significativo. Renderizar uma cena de teste original simples, resize, câmera e mínimo estado de entrada. Preparar rota/lab de desenvolvimento com driver observável, distinto de conteúdo produtivo.
- Configurar eslint, prettier, tsc --noEmit, Vitest, Playwright/Chromium e CI. Scripts cross-platform, logs, env example, .gitignore e AGENTS.md. Diagnosticar e testar instalação real, executar dev e build.
- Preparar contratos de eventos, feature flags de dev, estratégia de assets lazy e carregamento de conteúdo local. Documentar gestão de versões e integração futura Node TS sem obrigar backend nesta etapa.
## Validação e conclusão
- Rodar lint, typecheck, unitário, build e E2E Chromium com start/stop do dev server. Verificar canvas renderizado em 1280x720 e 1920x1080, sem scroll/erros de console, resize e estados de falha.
- Verificar que core executa sem navegador em teste. Capturar screenshot e trace do fluxo inicial. Não classificar a cena simples de diagnóstico como arte final.
- **Critério de aceite.** ambiente reproduzível, renderer operacional, scripts reais e CI configurada, documentação de início e arquitetura. P03 e P04 poderão carregar GLBs e atlas sem refazer a fundação.

## Entrega e continuidade

Registre em `docs/specifications/p01/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
