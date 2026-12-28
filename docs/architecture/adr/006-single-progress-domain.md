# ADR 006 — Um domínio de progresso para o save local e a conta online

- **Status:** Aceito (2026-12-27)
- **Contexto:** o jogo local consolidava recompensas em `contracts`, e o servidor tinha uma cópia em SQL que só conhecia créditos, pesquisa e capítulos. Itens, coleção e golpes não existiam na conta. A missão era um rótulo escolhido na tela e aplicado depois do resultado, por isso qualquer vitória podia liberar um capítulo. A recarga da mochila lia o estoque inteiro a cada partida, sem gastar nada.
- **Decisão:**
  1. `packages/contracts/src/progress.ts` define `Progress` e as funções puras `depart`, `settle`, `applyAction`, `refund` e `repairProgress`. O `Profile` local estende `Progress`. A API guarda os mesmos campos em `profiles.progress` (jsonb) e chama as mesmas funções dentro de uma transação.
  2. A missão pertence à partida. `createExpedition` recusa a combinação errada, grava `missionId` na `Run` (somente leitura) e `finish` o copia para o resultado. `settle` confere de novo semente, modo, contrato e capítulo com `missionProblem`.
  3. A partida debita a mochila uma vez. No servidor o débito do grupo é uma transação só, registrada em `progress_ledger`. A tabela `verified_runs` continua sendo a trava de recompensa única.
  4. Golpes e passivas são dados executados pelo núcleo (`moves.ts`, `passives.ts`). Não existe golpe no catálogo sem comportamento, e um teste cobra isso. O texto das passivas é montado com os mesmos números que o combate usa.
  5. Em cooperação as melhorias são individuais, com prazo, e não param a simulação. No jogo local a escolha continua pausando.
- **Consequências:** protocolo v1 mantido, com campos novos opcionais em `Command` (`offer`) e nas mensagens de sala (`setup`, `eligible`) e de resultado (`gains`, `loot`). Migração `004_progress.sql` só acrescenta. Saves antigos carregam sem perda; o total de pesquisa vira saldo inteiro. Nenhuma dependência nova.
