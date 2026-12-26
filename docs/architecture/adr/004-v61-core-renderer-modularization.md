# ADR 004 — Modularização Incremental de `game-core` e `renderer` (V6.1 / P117)

- **Status:** Aceito (2026-12-26)
- **Contexto:** `packages/game-core/src/index.ts` concentrava tipos, matemática, colisão/navegação, política de encontros, combate/captura e loop de simulação em ~870 linhas. `packages/renderer/src/index.ts` concentrava cena, sprites e VFX.
- **Decisão:**
  1. Dividir `packages/game-core/src/` internamente por responsabilidade sem alterar nenhuma assinatura pública de `index.ts`:
     - `types.ts` — contratos internos de simulação, RNG, utilidades geométricas e `emit`/`actor`.
     - `movement.ts` — `walkable`, `moveActor` (varredura de colisores) e `route` (pathfinding).
     - `encounters.ts` — `environment`, `encounterContext`, `spawnNormal`, `spawnExclusive`.
     - `combat.ts` — `hit`, `strike`, `resolveCapture`, `offer`.
     - `index.ts` — fachada pública (`createRun`, `createCoopRun`, `createMode`, `step`, `finish`, `snapshot`, `FixedClock` e re-exports).
  2. Preservar `packages/contracts/src/index.ts` sem camadas ociosas, mantendo `consolidate`, `purchaseItem`, `sellItem` e validações de perfil com os mesmos exports.
  3. Extrair helpers puros de VFX/efeitos de `packages/renderer/src/` quando necessário em P117/P119 sem vazar estado de gameplay para o renderer.
- **Consequências:** Zero quebra de compatibilidade, fronteiras preservadas (`pnpm qa:boundaries`), rollback imediato e base limpa para P118 (calibração de alcance/captura/esquiva) e P119 (VFX/game feel).
