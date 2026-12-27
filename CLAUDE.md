# Field Atlas / Expeditions

Leia [AGENTS.md](AGENTS.md) e [.agents/README.md](.agents/README.md); eles são a fonte das regras. Continuidade em [docs/production/handoff.md](docs/production/handoff.md).

- Núcleo determinístico em `packages/game-core`; o renderer só apresenta; recompensas online pertencem ao servidor.
- O chão tem uma fonte: `tools/blender`. Use `pnpm world:generate -- --all`.
- Mudança visual exige abrir o jogo e olhar: `pnpm qa:journey` e `pnpm qa:strips`.
- Validação completa: `pnpm qa:all` (sem GPU, `QA_SLOW=4`).
