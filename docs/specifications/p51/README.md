# P51 — Quality gates, CI e regras permanentes AGENTS/skills

- **Estado:** PASS
- **Evidências:**
  - Regras permanentes adicionadas em `.agents/rules/architecture-and-boundaries.md` e `.agents/rules/encounter-policy-and-hud.md`.
  - Pipeline CI criado em `.github/workflows/ci.yml` com `qa:boundaries`, `typecheck`, `lint`, `test`, `build`, `assets:validate`, `qa:sprites` e `qa:docs`.
  - Links documentais validados via `pnpm qa:docs`.
