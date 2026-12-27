# Continuidade — Field Atlas / Expeditions (Visual Polish · RV01–RV09)

- **Rodada atual:** revisão independente e Visual Polish. Comece por [relatório](../qa/visual-polish/report.md) e [backlog](../qa/visual-polish/baseline.md).
- **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Próximos passos:** medir em GPU física; ligar `learnset`/`equippedMoves` ao núcleo (B17); playtest humano; soak de 90 min.
- **Alterações sem commit** na árvore local, para revisão do proprietário.

## Histórico V6.1 (P116–P127)

- **Estado atual:** `PLAYABLE_WITH_LIMITATIONS` (P116–P123 e P127 aprovados; P124–P126 com gates externos documentados e prontos para execução local).
- **Relatórios principais:**
  - [docs/qa/v6.1/summary.md](../qa/v6.1/summary.md)
  - [docs/qa/v6.1/p116-audit.md](../qa/v6.1/p116-audit.md)
  - [docs/qa/v6.1/gpu-runbook.md](../qa/v6.1/gpu-runbook.md)
  - [docs/qa/v6.1/playtest-script.md](../qa/v6.1/playtest-script.md)
- **Validação centralizada:** `pnpm qa:all` (boundaries, typecheck, lint, 51 unitários em 9 arquivos, 2 integração PostgreSQL, 7 mundos GLB, 36 sprites, 278+ docs, build web, 15 specs Playwright E2E).
- **Pendências externas/abertas:** GPU física (`docs/qa/v6.1/gpu-runbook.md`), soak de 90 min com 4 jogadores (`SOAK_MINUTES=90 node tools/qa-coop4-soak.mjs`) e playtest humano (`docs/qa/v6.1/playtest-script.md`).
