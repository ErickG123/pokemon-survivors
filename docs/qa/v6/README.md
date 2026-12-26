# Relatório V6 (P90–P115) — Field Atlas / Expeditions

**Classificação V6:** **`PLAYABLE_WITH_LIMITATIONS`**

## 1. Hotfixes Obrigatórios P90A–P90C (Reprodução & Correção Real)

1. **P90A (Ataque Automático e Manual):**
   - **Causa raiz:** `defaults.autoAttack` era `false` e `packages/game-core/src/index.ts` apenas disparava em `c.aim` quando `c.attack` era verdadeiro, sem seleção de alvo ao alcance.
   - **Correção:** `defaults.autoAttack = true`; `step()` agora seleciona determinísticamente o alvo hostil vivo mais próximo dentro do alcance básico (`6.0 + rangeBonus`), respeitando `captureSuspend`, sem gastar cooldown quando não há alvo, e mantendo prioridade de `c.attack` manual. Toggle explícito `Auto: ON` / `Auto: OFF` adicionado ao `HudRoot.tsx`.
   - **Evidência:** `tests/hotfix-v6.test.ts` e `tests/e2e/gameplay/hotfix-v6.spec.ts` (PASS no navegador real).
2. **P90B (Captura End-to-End):**
   - **Causa raiz:** Falhas de captura eram silenciosas (sem evento de rejeição) e `capture`/`escape` não incluíam `at`, impedindo o renderer de exibir VFX; além disso, `autoAttack` podia abater o alvo durante a tentativa.
   - **Correção:** Adicionados eventos `capture_reject` (`sem_esferas`, `sem_alvo`, `especie_exclusiva`, `hp_alto`) sem consumo de esfera, suspensão de auto-ataque (`captureSuspend` por 90 ticks) na tentativa válida, `at` nos eventos e feedback em português no `HudRoot.tsx`.
   - **Evidência:** `tests/hotfix-v6.test.ts` e `tests/e2e/gameplay/hotfix-v6.spec.ts`.
3. **P90C (Esquiva Responsiva):**
   - **Causa raiz:** `c.dodge` aplicava deslocamento instantâneo em um único tick e emitia `{ kind: "dodge" }` sem `at`, resultando em sensação seca e sem VFX.
   - **Correção:** Dash contínuo em 12 ticks (`dodgeTime = 0.2s` a `16 m/s`) com `moveActor` varrendo colisores, `invulnerable = 0.35s`, `dodgeCd = 2s`, e VFX de anel/poeira no renderer.
   - **Evidência:** `tests/hotfix-v6.test.ts` e `tests/e2e/gameplay/hotfix-v6.spec.ts`.

## 2. Demais Sistemas V6 (P91–P115)

- **P91–P98 / P104–P105:** `packages/game-content/src/progression-v6.ts` (arquétipos, passivas, learnsets, `estimateSpeciesBalance`), motor físico/especial em `game-core`, **Balance Lab** em `LabPanel.tsx`.
- **P103–P103D / P110:** Drops de mundo (`r.drops` + `r.lootSatchel`), consolidação de bolsa e conquistas em `contracts/src/index.ts`, venda de itens (`sellItem`), e aba **Bolsa & Conquistas** em `ExpeditionPreparation.tsx`.
- **P106A–P115:** Auditoria de cenários em [world-audit.md](world-audit.md), `qa:all` aprovado com 12 testes Playwright E2E, 39 testes unitários, 2 testes de integração PostgreSQL e 7 mundos GLB validados.
- **Pendências externas:** GPU física (SwiftShader headless), soak de 90 min com 4 jogadores e playtest humano.
