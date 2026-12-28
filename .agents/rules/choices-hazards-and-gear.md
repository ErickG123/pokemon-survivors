# Escolhas, mecanismos de cenário e equipamentos

Leia antes de mexer em evolução, evento em grupo, portão, perigo de cenário, interior ou equipamento. O detalhe está nas [regras da V8.1](../../docs/specifications/v8.1/README.md) e no [ADR 009](../../docs/architecture/adr/009-choices-hazards-and-gear.md).

- **Evolução:** só `advanceGrowth` transforma. Nunca troque `species` em outro lugar nem escolha ramo pelo jogador.
- **Restrito em grupo:** captura vai só para `capturedBy`. Requisito é conferido para todos, na sala e na partida.
- **Portão:** mude `gateShut`, nunca a lista de colisão. Água ou grade que se fecha precisa tirar quem está dentro.
- **Dispositivo que alterna** (disco, alavanca) aceita um toque por vez. Teste com quatro jogadores tocando juntos.
- **Perigo:** todo dano de cenário avisa antes, com o tempo do núcleo. Ritmo fixo vem do manifesto.
- **Incursão nova, uma por vez:** mapa inspecionado no jogo, `delve` no teste, jogada no navegador e quadro medido. Só então a próxima.
- **Equipamento:** leia por `gearOf`. Uma peça, sem acúmulo, com origem alcançável e efeito testado.
- **Desempenho:** compare builds compiladas com `tools/qa-perf-compare.mjs`, em rodadas alternadas. Uma rodada só, em modo de desenvolvimento, não prova regressão.
- **Dificuldade:** `pnpm qa:balance` mostra picos; não substitui pessoas. Corrija a legibilidade antes de mexer em vida ou dano.
