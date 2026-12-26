# Mapa de Contextos e Fronteiras — Field Atlas / Expeditions

Este documento consolida o Domain-Driven Design pragmático do projeto (P49), preservando o monólito modular em `packages/` e `apps/`.

## 1. Bounded Contexts, Ownership e Invariantes

| Contexto | Pacote / Módulo | Dono do Estado | Invariantes Principais | Testes |
|---|---|---|---|---|
| **Simulação e Combate** | `packages/game-core` | `Run` (ticks, atores, projéteis, RNG) | Passo fixo `DT = 1/60`, determinismo por seed, sem dependência de DOM/Node/Babylon | `tests/core.test.ts` |
| **Política de Encontros** | `packages/game-content/src/encounters.ts` | Catálogo + flags canônicas | Lendários, míticos e espécies restritas nunca entram no pool normal; exclusivos exigem gate explícito | `tests/encounters.test.ts` |
| **Equipe e Coleção** | `packages/contracts`, `packages/game-core` | `Profile` / `Run.actors` | Captura em run é pendente até extração válida; evolução permanente exige créditos e espécie elegível | `tests/core.test.ts` |
| **Expedição** | `packages/game-core` | `Run.phase`, `Run.result` | Resultado terminal único (`success`/`defeat`/`abandon`); modos autônomos preservados | `tests/core.test.ts` |
| **Mundo e Conteúdo** | `packages/game-content`, `apps/web/src/*.json` | Manifestos GLB + catálogos | Conectividade spawn→objetivo→saída; `supportAt` coerente com geometria | `tests/world.test.ts`, `tests/grounding.test.ts` |
| **Campanha RPG (V3)** | `packages/game-core/src/campaign.ts` (a criar) | `Profile.campaign` | Avanço de capítulo apenas após objetivo + extração válida; consolidação atômica | `tests/campaign.test.ts` |
| **Economia e Progressão (V3)** | `packages/contracts`, `apps/api/src/db.ts` | `Profile` / PostgreSQL | Recompensas online idempotentes por `run_id`; offline nunca promovido a ranking | `tests/api.integration.ts` |
| **Sessões e Coop** | `apps/api/src/rooms.ts`, `auth.ts` | Memória de sala + PostgreSQL | Servidor autoritativo a 60 Hz; comandos validados por versão, sequência e limites | `tests/e2e/online.spec.ts` |
| **Apresentação e HUD** | `packages/renderer`, `apps/web/src` | Cena Babylon + estado React | Renderer e UI apenas projetam snapshots e emitem comandos; não decidem dano ou loot | `tests/e2e/visual.spec.ts` |
| **Aprendizado e Manual** | `apps/web/src` + `packages/game-content` | `Profile.tutorial` / `manual` | Lições vinculadas a eventos reais; manual sincronizado com regras sem alterar combate | `tests/e2e/game.spec.ts` |

## 2. Grafo de Dependências Permitidas

```
apps/web  ──▶  packages/renderer  ──▶  packages/game-core  ──▶  packages/game-content
   │                                           ▲                        ▲
   ├───────────────────────────────────────────┴────────────────────────┤
   ▼                                                                    │
packages/contracts ◀────────────────────────────────────────────────────┘
   ▲
   │
apps/api  ──▶  packages/game-core, packages/game-content
```

- `packages/game-content` não importa nenhum outro pacote do workspace.
- `packages/contracts` não importa `game-core`, `renderer`, `apps/*`.
- `packages/game-core` não importa `renderer`, `react`, `babylonjs`, `fastify`, `pg`, `ws` ou `apps/*`.
- `packages/renderer` não importa `react` ou `apps/*`.
- Sem dependências circulares entre pacotes.
