# P14 — Builds temporárias, level-up e melhorias

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P14-BUILDS-UPGRADES-LEVELUP.md)

## Objetivo

Criar o sistema roguelite de escolhas durante a expedição, tornando cada run diferente e cada espécie relevante.

## Resultado local

Estado **PARCIAL**. Escolhas de melhoria e reroll reproduzível.

## Continuidade

Variedade de builds limitada.

## Escopo solicitado

- Definir curva XP, nível de run, pool de escolhas por espécie/equipe, pesos e seed, requisitos de movimentos, exclusões, níveis máximos, reroll limitado e tratamento de pool vazio.
- Implementar três escolhas quando disponíveis (técnica nova, upgrade de dano/alcance, defesa, mobilidade, controle ou sinergia). Separar efeitos numéricos de modificadores de comportamento. Evitar builds infinitas e escolhas sem efeito.
- Criar efeitos data-driven e stacking policy; caminhos distintos por arquétipo, VFX e atributos sincronizados. Implementar comparação antes/depois e registros para telemetria e reprodução.
- Criar interface mínima de level-up integrada ao HUD, escolha por teclado/mouse, pausa local com estado explícito, bloqueio de input acidental e aplicação atômica. No futuro coop, a escolha não pausa a sessão.
- Definir métricas de balanceamento (dano por técnica, tempo, sobrevivência, upgrades escolhidos, diversidade) e ferramentas de simulação de builds com fixtures.

## Critérios originais

- Testes de XP/nível, oferta determinística, prerequisitos, raridade, cap, reroll, duplicate, pool vazio, efeitos e restauração de save/run.
- E2E sobe níveis, escolhe melhorias, verifica mudança perceptível de ataque e estado de pausa/resume. Simular várias seeds e testar combinações extremas.
- **Critério de aceite.** builds influenciam gameplay visivelmente, escolha clara e sem bugs de acumulação, com registros de balanceamento.
