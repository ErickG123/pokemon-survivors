# Continuidade — Field Atlas / Expeditions (V8.1 · C01–C13)

- **Rodada atual:** V8.1. Comece pelo [relatório](../qa/v8.1/report.md) e pelas [regras](../specifications/v8.1/README.md).
- **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Ao atualizar:** `pnpm install`. Não há migração nova; quem vem de antes da V6.2 roda `pnpm db:migrate`. Reinicie a API junto com o cliente: o `worldVersion` mudou para 7.
- **Próximos passos:** GPU física, playtest humano e as pendências do relatório.

## V8 (P145–P158 e AUX)

- Elenco, incursões, eventos e economia: [relatório](../qa/v8/report.md).

## V7 (P128–P144)

- Combate com tempo, selvagens e captura: [relatório](../qa/v7/report.md).

## V6.2 (ST01–ST12)

- Estabilização antes da V7: [relatório](../qa/stabilization/report.md) e pela [matriz funcional](../qa/stabilization/matrix.md).
- **Classificação:** `PLAYABLE_WITH_LIMITATIONS`.
- **Ao atualizar:** `pnpm install`, depois `pnpm db:migrate` (a `004_progress.sql` só acrescenta colunas e uma tabela).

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
