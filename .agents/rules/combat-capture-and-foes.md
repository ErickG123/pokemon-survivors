# Combate, captura e selvagens

- Intenção não é dano. Golpe novo passa por `strike` e `advanceActions`; nunca chame `hit` a partir de um comando.
- A apresentação lê `windup`, `cast`, `hit`, `throw`, `capture` e `escape`. Não pode saber o desfecho antes do evento.
- Motivo de recusa novo entra em `captureCheck` e em `rejections` no HUD, juntos.
- Todo ataque de selvagem avisa antes: `telegraph` define forma, alcance e tempo, e o renderer desenha exatamente isso.
- Comportamento novo é um `style` em `foes.ts`. Use `sees` e `stepToward`; não teste distância através de parede.
- Mudou vida, dano, tempo ou alcance: rode `pnpm qa:balance` e compare com `docs/qa/v7/balance.json`. O jogador atento deve vencer cada capítulo em pelo menos 5 de 6 tentativas.
- Ponto de interação novo nasce em `tools/blender/pois.py`, com malha em `interactives.py`.
- Regressões: `tests/v7-gameplay.test.ts` e `tests/e2e/v7/`.
