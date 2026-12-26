# Fronteiras de Arquitetura e Clean Code

As fronteiras do monólito modular são verificadas automaticamente por `pnpm qa:boundaries` (`tools/check-boundaries.mjs`).

- `packages/game-content`: apenas dados, tipos e políticas puras; não importa `game-core`, `contracts`, `renderer`, React, Babylon ou Node/Fastify.
- `packages/contracts`: schemas, tipos compartilhados (`RunResult`, `Profile`, `Settings`) e consolidação pura; não importa `game-core` ou `renderer`.
- `packages/game-core`: simulação determinística de passo fixo (`DT = 1/60`); não importa `renderer`, React, Babylon, Fastify, `pg`, `ws` nem acessa `window`, `document`, `localStorage` ou `indexedDB`.
- `packages/renderer`: projeção visual Babylon.js baseada em snapshots; não decide regras de dano, captura, encontros ou progressão, e não importa React.
- `apps/api`: servidor autoritativo Fastify + WebSocket + PostgreSQL organizado por módulos (`modules/auth`, `modules/players`, `modules/expeditions`, `modules/rankings`, `modules/multiplayer`), plugins (`plugins/`), configuração (`config/env.ts`) e infraestrutura (`infrastructure/database/`); reutiliza `game-core` e `game-content` e nunca importa `renderer`, `react` ou `@babylonjs`.
