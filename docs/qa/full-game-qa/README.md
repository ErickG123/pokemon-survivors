# Relatório Final — Full Game QA & Playwright (Field Atlas / Expeditions)

**Data:** 2026-12-26  
**Ambiente:** Windows, Node.js 24, pnpm 11.17.0, PostgreSQL 17 (`expeditions-postgres` porta 55432), Blender 5.2.5 LTS, Chromium 161 (SwiftShader headless).

## 1. Resumo Executivo & Classificação Final

**Classificação:** **`PLAYABLE_WITH_LIMITATIONS`**

O jogo é **efetivamente jogável de ponta a ponta** no navegador (menu animado, preparação responsiva, Base Âmbar & serviços, 5 capítulos configurados com Cap. 1 validado em playthrough completo no navegador, combate em tempo real, captura, evolução, Manual de Campo offline, 12 lições, modos alternativos e multiplayer autoritativo para 2–4 clientes com PostgreSQL e reconexão).

Não é classificado como `PLAYABLE_RELEASE` porque permanecem **limitações de infraestrutura/ambiente**:
1. Ausência de **GPU física** nesta estação headless (medições feitas em Chromium SwiftShader).
2. Ausência de **soak contínuo de 90 minutos** com 4 clientes e injeção de perda de pacotes.
3. Ausência de **playtest com 4 jogadores humanos**.
4. Playthrough E2E contínuo dos Capítulos 2–5 em sequência única de navegador ainda pendente (Cap. 1 validado em E2E completo; Cap. 2–5 validados via grafo/contratos unitários e assets GLB).

---

## 2. Cobertura por Bateria de QA

| Bateria | Suíte / Evidência | Estado |
|---|---|---|
| 1. Menu e Navegação | `tests/e2e/menu/menu-navigation.spec.ts` | PASS |
| 2. Onboarding e 12 Lições | `tests/e2e/onboarding/tutorial.spec.ts` | PASS |
| 3. Movimentação, Grounding e Mundo | `tests/e2e/gameplay/world-and-combat.spec.ts`, `tests/world.test.ts`, `tests/grounding.test.ts` | PASS |
| 4. Combate, Técnicas e Cooldowns | `tests/e2e/gameplay/world-and-combat.spec.ts`, `tests/core.test.ts` | PASS |
| 5. Spawn e Política de Encontros (P54A) | `tests/encounters.test.ts` (220+ seeds/condição), Lab Encounter Inspector | PASS |
| 6. Captura, Evolução, Economia e Serviços | `tests/campaign.test.ts`, `tests/e2e/v2-hud-manual.spec.ts` | PASS |
| 7. Playthrough de Campanha | `tests/e2e/campaign/full-campaign-playthrough.spec.ts` (Cap. 1 completo + desbloqueio Cap. 2) | PARCIAL (Cap. 1 E2E PASS; Cap. 2–5 em unidade/assets) |
| 8. Modos Alternativos | `tests/e2e/modes/alternative-modes.spec.ts` (`training`, `survivors`, `endless`, `bossrush`) | PASS |
| 9. HUD, UI e Resoluções (`1280×720` a `2560×1440`) | `tests/e2e/accessibility/hud-visual-resolutions.spec.ts`, `docs/qa/full-game-qa/screenshots/` | PASS |
| 10. Multiplayer (2–4 jogadores + reconexão) | `tests/e2e/online.spec.ts`, `tools/qa-coop4.mjs` (`docs/qa/coop4-playthrough.json`) | PARCIAL (4 clientes + reconexão PASS; soak 90 min pendente) |
| 11. Persistência Local e PostgreSQL | `tests/e2e/persistence/save-and-reload.spec.ts`, `tests/api.integration.ts` | PASS |
| 12. Performance e Estabilidade | `tools/benchmark.mjs` (`docs/qa/benchmark.json`, SwiftShader 0–400 instâncias) | PARCIAL (SwiftShader medido; GPU física pendente) |
| 13. Qualidade Técnica e Arquitetura | `pnpm qa:boundaries`, `pnpm typecheck`, `pnpm lint`, `pnpm test` (35), `pnpm assets:validate`, `pnpm build` | PASS |

---

## 3. Problemas Encontrados e Corrigidos Durante o QA

1. **Dependência reversa `packages/contracts -> packages/game-core`:** Corrigida movendo `RunResult` para `contracts` e validada com `pnpm qa:boundaries`.
2. **Bug de BFS em `validateWorldGraph()` (`queue.shift()` dentro de `.find()`):** Corrigido extraindo `const nextId = queue.shift()!` antes de `.find()`, validado em `tests/campaign.test.ts`.
3. **Empilhamento de sprites selvagens em combate:** Corrigido com força de separação suave em `packages/game-core/src/index.ts`.
4. **CTA cortado em `1366×768` e cabeçalho/rodapé invadindo gameplay:** Corrigido em `ExpeditionPreparation.tsx`, `HudRoot.tsx` e `style.css`, validado em `1280×720`, `1366×768`, `1920×1080` e `2560×1440`.
5. **Extração cooperativa em 4 jogadores:** Confirmada exigência autoritativa de todos os membros vivos dentro do raio de extração (`3 m`); script `qa-coop4.mjs` ajustado para posicionar todos os 4 clientes e validar extração + reconexão.
6. **Caminhos relativos na API modularizada (`apps/api/src/modules/`):** Ajustados para `../../../../../../packages/...`, validados com `typecheck` e `test:integration`.

---

## 4. Comandos Centralizados de QA

- `pnpm qa:all` / `pnpm qa:release` — Executa `qa:boundaries`, `typecheck`, `lint`, `qa:unit`, `test:integration`, `assets:validate`, `qa:sprites`, `qa:docs`, `build` e `test:e2e`.
- `pnpm qa:unit` — Todos os testes unitários Vitest (`tests/*.test.ts`).
- `pnpm qa:campaign` — Grafo de mundo, campanha, economia, 12 lições e manual.
- `pnpm qa:gameplay` — Movimentação, combate e modos alternativos no Playwright.
- `pnpm qa:multiplayer` — Multiplayer autoritativo WebSocket + PostgreSQL (`pnpm qa:coop4` para 4 clientes).
