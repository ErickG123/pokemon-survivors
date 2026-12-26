# P21 — Elites, chefes e guardiões

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P21-CHEFES-ELITES-GUARDIOES.md)

## Objetivo

Implementar encontros desafiadores com mecânicas próprias, fases de combate, telegráficos e recompensas, integrados a objetivos.

## Resultado local

Estado **PARCIAL**. Guardião com alcance e fase de fúria.

## Continuidade

Mecânicas e recompensas específicas limitadas.

## Escopo solicitado

- Modelar EliteProfile e BossDefinition, fases, transições por HP/tempo/evento, padrões de ataque, janelas de recuperação, posição e condições de arena, invulnerabilidade explicável e recompensas.
- Criar pelo menos um elite e um guardião completo com recursos aptos, usando arquétipos de combate e efeitos originais. Projetar 2–3 padrões legíveis, áreas de perigo, oportunidade de esquiva e phase change. Não reduzir chefe a HP inflado.
- Integrar IA, pathfinding, telegráficos e limitação de efeitos, comportamento de equipe e aliados. Ajustar câmera para criatura de tamanho especial, garantir colisores proporcionais e estado de derrota.
- Gerar arena/POI original no Blender quando útil, com caminho, espaço para esquivas e área de saída. Evitar chefes presos em obstáculo ou atingindo através de sólidos indevidos.
- Registrar dados de tentativa, dano recebido/causado, tempo, padrões e recompensa. Preparar laboratório de chefes e reutilização para Boss Rush futuro.

## Critérios originais

- Unitários de phases/ataques, transição única, telegráfico/hitbox, cooldown, derrota, reward e reset. Stress de padrões com equipe/hordas conforme regra.
- E2E enfrenta elite e guardião, passa fases, esquiva de perigo, vence e testa derrota/reinício. Inspecionar screenshots/vídeo do padrão e fase; calibrar tempo de reação.
- **Critério de aceite.** ao menos um guardião com ciclo/ataques diferentes, desafio legível e conclusão de missão/recompensa confiável.
