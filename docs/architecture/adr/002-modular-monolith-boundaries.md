# ADR 002 — Fronteiras do Monólito Modular e Independência do Núcleo

- **Status:** Aceito (P49)
- **Contexto:** O projeto possui simulação compartilhada entre cliente offline (`apps/web`) e servidor autoritativo (`apps/api`). Sem verificação automatizada de fronteiras, há risco de acoplamento acidental do core ao DOM, React ou Babylon.js, além de crescimento monolítico de `apps/web/src/main.tsx`.
- **Decisão:**
  1. Manter a estrutura de monólito modular em `packages/` e `apps/` sem introduzir microserviços ou camadas artificiais de CRUD.
  2. Impor fronteiras verificáveis automaticamente via `tools/check-boundaries.mjs` (`pnpm qa:boundaries`).
  3. Extrair painéis e HUD de `apps/web/src/main.tsx` em componentes focados por responsabilidade, mantendo o loop de simulação e renderização isolados de lógica de negócio.
- **Consequências:**
  - Violações de import entre pacotes falham rapidamente em CI/verificação local.
  - O núcleo em `packages/game-core` permanece testável em Node/Vitest sem navegador.
- **Gatilho de revisão:** Introdução de novos pacotes no workspace ou divisão do servidor realtime em processo separado.
