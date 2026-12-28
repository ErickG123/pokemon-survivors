# Continuidade — Field Atlas / Expeditions (V6.2 · ST01–ST12)

- **Rodada atual:** estabilização antes da V7. Comece pelo [relatório](../qa/stabilization/report.md) e pela [matriz funcional](../qa/stabilization/matrix.md).
- **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Ao atualizar:** `pnpm install`, depois `pnpm db:migrate` (a `004_progress.sql` só acrescenta colunas e uma tabela).
- **Próximos passos:** V7 (P128–P144) pode começar. GPU física e playtest humano seguem abertos e voltam em P143.

## Visual Polish (RV01–RV09)

- Revisão independente e Visual Polish: [relatório](../qa/visual-polish/report.md) e [backlog](../qa/visual-polish/baseline.md).
- **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.

## Histórico V6.1 (P116–P127)

- **Estado atual:** `PLAYABLE_WITH_LIMITATIONS` (P116–P123 e P127 aprovados; P124–P126 com gates externos documentados e prontos para execução local).
- **Relatórios principais:**
  - [docs/qa/v6.1/summary.md](../qa/v6.1/summary.md)
  - [docs/qa/v6.1/p116-audit.md](../qa/v6.1/p116-audit.md)
  - [docs/qa/v6.1/gpu-runbook.md](../qa/v6.1/gpu-runbook.md)
  - [docs/qa/v6.1/playtest-script.md](../qa/v6.1/playtest-script.md)
- **Validação centralizada:** `pnpm qa:all` (boundaries, typecheck, lint, 51 unitários em 9 arquivos, 2 integração PostgreSQL, 7 mundos GLB, 36 sprites, 278+ docs, build web, 15 specs Playwright E2E).
- **Pendências externas/abertas:** GPU física (`docs/qa/v6.1/gpu-runbook.md`), soak de 90 min com 4 jogadores (`SOAK_MINUTES=90 node tools/qa-coop4-soak.mjs`) e playtest humano (`docs/qa/v6.1/playtest-script.md`).
