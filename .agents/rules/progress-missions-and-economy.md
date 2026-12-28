# Progresso, missões e economia

- Recompensa, compra, mochila, golpe e laboratório passam por `packages/contracts/src/progress.ts`. Nunca altere créditos, estoque, pesquisa ou capítulos direto na tela ou em SQL: crie um caso em `applyAction` ou mude `settle`.
- Expedição real nasce de `createExpedition`. `createRun` e `createMode` são para testes, laboratório e cena de título. A missão nunca é atribuída depois.
- Operação persistente na API usa transação, linha bloqueada e `progress_ledger`. Nada de banco por tick.
- Limite de item é `carryMax` (por saída) e `stockMax` (base). Não crie um terceiro.
- Golpe novo: entrada em `moves.ts` e em `learnsets`, mais o desenho em `combat-fx.ts`. Passiva nova: um campo lido pelo núcleo e uma frase em `passiveText`. Texto sem regra não entra.
- Região, modo ou missão novos precisam valer em `setupProblem` e `modeProblem`, que servem ao solo e ao coop. Um modo sem inimigo possível deve ser recusado.
- Regra que muda no jogo local muda no coop no mesmo commit. Prove com `pnpm qa:coop:protocol 2` e `pnpm qa:coop`.
- Regressões: `tests/stabilization-v62.test.ts`, `tests/api.integration.ts` e `tests/e2e/stabilization/`.
