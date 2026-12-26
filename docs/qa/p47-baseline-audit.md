# P47 — Auditoria real e baseline V1

**Data:** 2026-12-26  
**Commit base:** `51bdb14` (com alterações locais não commitadas de reorganização de prompts, rascunho P54A e evidência inicial P64A)  
**Ambiente:** Windows, Node.js, pnpm 11.17.0, PostgreSQL 17 (`expeditions-postgres` na porta 55432), Blender 5.2.5 LTS, Chromium 161 (SwiftShader).

## 1. Baseline medido

| Verificação | Comando | Resultado | Observação |
|---|---|---|---|
| Typecheck | `pnpm typecheck` | PASS | 0 erros |
| Lint | `pnpm lint` | FALHA | 1 erro: `EncounterMode` não utilizado em `packages/game-core/src/index.ts:11` |
| Unitários | `pnpm test` | PASS | 23 testes (core: 11, world: 7, grounding: 5) |
| Build web | `pnpm build` | PASS | Bundle Vite gerado em `apps/web/dist` |
| Assets | `pnpm assets:validate` | PASS | 4 mundos e hashes de sprites válidos |
| Sprites | `pnpm qa:sprites` | PASS | 36 animações verificadas |
| Integração DB | `pnpm test:integration` | PASS | 1 teste contra `expeditions-postgres` |
| E2E | `pnpm test:e2e` | PASS | 3 testes Playwright (game, online 2 clientes, visual) |
| Links docs | `pnpm qa:docs` | PASS | 198 arquivos verificados, 0 links quebrados |
| Formatação | `pnpm format` | FALHA | 66 arquivos (prompts movidos e edições locais) |

## 2. Mapa de módulos e fluxos atuais

- `packages/contracts/src/index.ts` (136 linhas): Perfil, validação, consolidação de resultado e configurações.
- `packages/game-content/src/index.ts` (69 linhas) + `encounters.ts` (84 linhas): Catálogo de espécies, técnicas, evoluções e rascunho da política de encontros.
- `packages/game-core/src/index.ts` (776 linhas) + `grounding.ts` + `grounding-track.ts`: Simulação pura, criação de runs/modos, combate, IA, captura e extração.
- `packages/renderer/src/index.ts` (563 linhas): Cena Babylon.js, carregamento de GLB, sprites billboard, água, VFX e debug de grounding.
- `apps/web/src/main.tsx` (1312 linhas): Aplicação React completa (título, hub, HUD, coleção, configurações, ajuda, laboratório, resultado, loop de jogo).
- `apps/api/src/` (`app.ts`, `auth.ts`, `db.ts`, `rooms.ts`, `migrate.ts`, `server.ts`): API Fastify, autenticação por cookie, salas cooperativas WebSocket, persistência PostgreSQL.

## 3. Dívida técnica e lacunas V1 identificadas

1. **[Alta] Monolito de UI (`apps/web/src/main.tsx`, 1312 linhas):** Concentra loop de jogo, input, áudio, preparação, HUD, coleção, configurações, ajuda e laboratório. Dificulta manutenção e redesign (P64/P64A).
2. **[Alta] Política de encontros incompleta (P54A):** Rascunho local em `encounters.ts` e `game-core`; `world.json`/`coast.json` precisam de campo `biome` explícito e cobertura determinística de 200+ seeds + inspeção no laboratório.
3. **[Alta] HUD e Preparação (P64A):** Evidências em `docs/qa/evidence/v2-hud-before/` mostram painel de preparação cortando o botão principal em 1366×768 e HUD com cabeçalho/rodapé persistentes e caixas grandes durante o gameplay.
4. **[Média] Cooperação 4 jogadores (G-COOP4):** Apenas 2 clientes testados em E2E/playthrough; falta harness automatizado para 4 clientes simultâneos, reconexão e verificação de ledger.
5. **[Média] GPU física (G-GPU):** Apenas SwiftShader headless medido; falta detecção/instrução e benchmark comparável em hardware físico.
6. **[Baixa] Lint e formatação:** 1 import não utilizado em `packages/game-core/src/index.ts` e formatação pendente em arquivos locais.
