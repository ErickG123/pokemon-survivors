# V6.1 (P116) — Auditoria Completa, Mapa de Domínio e Plano P117–P127

Data: 2026-12-26  
Commit base: `e28ebaa` (`main`)

## 1. Baseline verificado nesta sessão

Comandos executados diretamente sobre `e28ebaa`:

| Comando | Resultado | Escopo real observado |
|---|---|---|
| `pnpm qa:boundaries` | PASS | 0 violações de fronteira entre `game-content`, `contracts`, `game-core`, `renderer` e `apps/api` |
| `pnpm typecheck` | PASS | `tsc --noEmit` com 0 erros |
| `pnpm lint` | PASS | `eslint .` com 0 erros |
| `pnpm qa:unit` | PASS | 7 arquivos, 39 testes (`hotfix-v6`, `campaign`, `core`, `encounters`, `world`, `grounding`, `api`) em 472 ms |
| `pnpm assets:validate` | PASS | 7 mundos GLB (`forest-12345..12347`, `coast-23456`, `base-10001`, `caldera-34567`, `observatory-45678`) + hashes de sprites |
| `pnpm qa:sprites` | PASS | 36 animações verificadas (hashes, dimensões e âncoras) |
| `pnpm qa:docs` | PASS | 274 arquivos Markdown verificados, 0 links relativos quebrados |

> Nota: `test:integration`, `build`, `test:e2e`, `qa:performance` e `qa:coop4` serão reexecutados após as alterações de P117–P123 e registrados em `docs/qa/v6.1/summary.md`. GPU física, soak de 90 minutos com 4 jogadores e playtest humano permanecem pendentes de ambiente/participantes externos até evidência direta.

## 2. Auditoria de código e arquitetura (AS-IS)

1. **`packages/game-core/src/index.ts` (~850 linhas)**:
   - Concentra tipos (`World`, `Actor`, `Run`, `Command`, `Event`), RNG/matemática, colisão/navegação (`walkable`, `moveActor`, `route`), política de encontros (`spawnNormal`, `spawnExclusive`), combate/captura/esquiva (`hit`, `strike`, `step`) e fábricas de sessão (`createRun`, `createCoopRun`, `createMode`).
   - **Ação P117:** Modularizar internamente em `types.ts`, `movement.ts`, `encounters.ts`, `combat.ts` mantendo `index.ts` como fachada pública compatível.
2. **`packages/contracts/src/index.ts` (~245 linhas)**:
   - Define contratos serializáveis (`Profile`, `Settings`, `RunResult`) e regras de consolidação/economia (`consolidate`, `purchaseItem`, `sellItem`, `completeLesson`).
   - **Ação P117:** Manter contratos estáveis; extrair se necessário apenas sem quebrar consumidores nem criar abstrações ociosas.
3. **`packages/renderer/src/index.ts` (~580 linhas)**:
   - Concentra engine/scene/camera, carregamento GLB, shaders de água, billboards de sprites e sistema de VFX (`effect()`, `update()`).
   - **Ação P117/P119:** Extrair módulo de VFX/efeitos e enriquecer feedback elemental, projéteis, esquiva e captura.
4. **`apps/web/src/main.tsx` (~990 linhas)**:
   - Loop de renderização chama `setFrame((f) => f + 1)` a cada 100 ms mesmo quando não está em combate ativo/pausado ou em telas de menu, gerando re-renderizações desnecessárias no DOM.
   - **Ação P119:** Reduzir churn de re-renderização fora de gameplay ativo e polir HUD/feedback.
5. **Balanceamento e mecânicas V6 (`packages/game-core`, `packages/game-content/src/progression-v6.ts`)**:
   - Ataque básico usa alcance fixo `6 + rangeBonus` independentemente de a espécie/papel ser corpo a corpo (`melee`) ou à distância (`ranged`).
   - **Ação P118:** Calibrar perfil de alcance por arquétipo (`melee` vs `ranged`), validar `captureSuspend`, janela de esquiva (`12` ticks / `0.2 s` dash / `0.35 s` invulnerabilidade / `2 s` cooldown) e XP/learnsets com testes parametrizados e presets no Balance Lab.

## 3. Matriz de lacunas por fase e risco (P00–P115 -> P117–P127)

| Severidade | Lacuna identificada | Fase alvo |
|---|---|---|
| **P1** | Alcance básico uniforme (`6m`) não distingue espécies corpo a corpo e à distância | **P118** |
| **P1** | Re-render periódico de 100 ms em `main.tsx` causa instabilidade de foco/cliques em modais | **P119** |
| **P2** | `packages/game-core/src/index.ts` monolítico (~850 linhas) dificulta manutenção e testes isolados | **P117** |
| **P2** | Fluxo completo de economia (drops no mundo, compra na loja, venda, uso de bolsa e conquistas) sem suíte E2E dedicada | **P120** |
| **P2** | Caminhos negativos da campanha (derrota/abandono/replay sem duplicar recompensa de história) pouco cobertos em E2E | **P121** |
| **P2** | Os 7 cenários GLB possuem estrutura uniforme (11 meshes); `caldera`, `observatory` e `base-ambar` podem ganhar marcos visuais distintos | **P122** |
| **P2** | Cobertura de invariantes (alcance melee/ranged, compra/venda atômica, concorrência/idempotência) pode ser ampliada | **P123** |
| **Externo** | Medição em GPU física (headless usa SwiftShader) | **P124** |
| **Externo** | Soak contínuo de 90 min com 4 jogadores reais/independentes | **P125** |
| **Externo** | Playtest humano estruturado | **P126** |
