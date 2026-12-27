# Efeitos, captura e evolução

- Efeitos vivem em `packages/renderer/src/combat-fx.ts` e saem por `FxBatch` (uma draw call). `draw` vale um quadro; `spawn` tem orçamento. Não crie malha por efeito.
- O efeito nasce de um evento do núcleo e usa a posição do evento. Não estima dano, alvo nem eficácia.
- Captura e evolução são sequências por tick. A captura ocupa `CAPTURE_TICKS`; mudar a duração exige mudar o núcleo e a cena juntos.
- `containedUntil` protege a criatura contida de todos os ataques. A elegibilidade vem de `captureBlocker`, que o HUD também usa.
- Emitir evento em ação que não avança o tick (escolha de melhoria) exige `tick + 1`, ou a apresentação o perde.
- Movimento reduzido remove partículas, tremor e vento, mas mantém telegraph, barras e desfecho.
- Para revisar quadro a quadro, use `pnpm qa:strips`; depois confirme no jogo com `pnpm qa:journey`.
