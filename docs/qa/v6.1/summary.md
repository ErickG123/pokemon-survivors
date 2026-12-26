# Relatório Final V6.1 (P116–P127) — Field Atlas / Expeditions

- **Data:** 2026-12-26
- **Classificação técnica:** `PLAYABLE_WITH_LIMITATIONS` (gates automatizados aprovados; `GPU`, `COOP-SOAK-90M` e `HUMAN` permanecem pendentes de ambiente físico/tempo/participantes externos).

## 1. Resumo das entregas P116–P127

| Fase | Tema | Estado | Evidência principal |
|---|---|---|---|
| **P116** | Auditoria completa e matriz de lacunas | **PASS** | [p116-audit.md](p116-audit.md) |
| **P117** | Modularização `game-core` + `ADR 004` | **PASS** | `packages/game-core/src/{types,movement,encounters,combat,index}.ts`, [004-v61-core-renderer-modularization.md](../../architecture/adr/004-v61-core-renderer-modularization.md) |
| **P118** | Calibração de alcance por arquétipo, esquiva e captura | **PASS** | `getAttackProfile`, `dodgeProfile`, correção de precisão de ponto flutuante em `dodgeTime`, `tests/balance-v61.test.ts` |
| **P119** | Game feel, limite de VFX e eliminação de re-render em menus | **PASS** | `main.tsx` (`setFrame` restrito a `game` ativo), cap de 48 efeitos e cor de rejeição em `packages/renderer/src/index.ts` |
| **P120** | Economia, loja, bolsa, drops e conquistas | **PASS** | Proteção de itens `key_`/`quest_` em `sellItem`, `tests/economy-v61.test.ts`, `tests/e2e/economy/economy-shop-bag.spec.ts` |
| **P121** | Playthrough integral e caminhos negativos da campanha | **PASS** | `tests/e2e/campaign/full-campaign-playthrough.spec.ts`, `tests/e2e/campaign/campaign-negative-paths.spec.ts` |
| **P122** | Auditoria e navegação dos 7 mundos 3D | **PASS** | `tests/world.test.ts` (7 mundos), `tests/e2e/world/all-worlds-walkthrough.spec.ts`, screenshots em `docs/qa/v6.1/screenshots/` |
| **P123** | Ampliação de testes unitários, integração e E2E | **PASS** | 9 arquivos unitários (51 testes), 2 integração PostgreSQL, 15 specs Playwright E2E |
| **P124** | Performance em GPU física vs SwiftShader | **PARCIAL** | Software baseline em `docs/qa/benchmark.json` + roteiro físico em [gpu-runbook.md](gpu-runbook.md) |
| **P125** | Soak multiplayer de 90 min (4 jogadores) | **PARCIAL** | Harness contínuo em `tools/qa-coop4-soak.mjs` + protocolo `qa:coop4`; execução contínua de 90 min pendente |
| **P126** | Playtest humano e revisão visual | **PARCIAL** | Checklist em [playtest-script.md](playtest-script.md) + inspeção visual de screenshots; sessão humana pendente |
| **P127** | Consolidação e relatório V6.1 | **PASS** | Este documento, [phase-status.md](../../production/phase-status.md), [handoff.md](../../production/handoff.md) |
