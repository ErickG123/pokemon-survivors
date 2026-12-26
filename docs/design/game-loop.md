# Jornada de expedição

A base prepara equipe, região e contrato. A entrada cria o estado de sessão. O jogador explora, combate e pode tentar capturar selvagens enfraquecidos. Melhorias temporárias são escolhidas durante a partida. A investigação ou combate conclui o objetivo. A extração exige permanência no círculo por cinco segundos.

Em sucesso, capturas pendentes são consolidadas e créditos são concedidos. Em derrota ou abandono, capturas pendentes são descartadas. A pesquisa é parcialmente retida conforme a regra do core. O treino não concede progressão permanente. As regras autoritativas estão em packages/game-core/src/index.ts e a consolidação local em packages/contracts.

O exemplo típico inicia na trilha sul, segue à ruína, interage com F e retorna ao círculo de extração. O resultado registra tempo, dano, derrotas e recompensas.

## Fluxos de interface

Título → Base → Região e equipe → Expedição → Resultado → Base

Título → Coleção / Configurações / Manual / Cooperação

Expedição → Pausa → Retomar ou abandonar

Expedição → Escolha de melhoria → Expedição
