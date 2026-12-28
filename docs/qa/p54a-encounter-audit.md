# P54A — Auditoria da Política de Encontros

- **Módulos:** [encounters.ts](../../packages/game-content/src/encounters.ts), `encounter-canonical.json` (substituído na V8 por [reference.json](../../packages/game-content/data/reference.json)), [index.ts](../../packages/game-core/src/index.ts), [LabPanel.tsx](../../apps/web/src/components/LabPanel.tsx)
- **Testes:** [encounters.test.ts](../../tests/encounters.test.ts) (5 suites, incluindo >= 220 seeds por conjunto de condições: floresta/costa × dia/noite × claro/chuva × expedição/survivors/endless/unknown).
- **Garantias:**
  - Espécies canônicas `legendary` / `mythical`, desconhecidas (`unknown`) e especiais (`restrictedSpecies`: `900` Kleavor, `902` Basculegion) são rejeitadas por `normalRejection` e nunca entram em `normalPool` ou `selectNormal`.
  - Encontros exclusivos (`ruin-guardian`, `guardian-trial`, `training-target`) exigem `authorizeExclusive` com `location`, `mode`, `gateSatisfied`, `limit` e `cooldown`.
  - **Encounter Inspector** integrado ao Laboratório do jogo para inspecionar pools permitidos/rejeitados e histogramas de 200 seeds.
