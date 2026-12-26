# P34 — Modos Survivors, Treino, Endless e Boss Rush

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P34-MODOS-SURVIVORS-TREINO-ENDLESS-BOSSRUSH.md)

## Objetivo

Criar experiências alternativas que compartilham o mesmo core e usam regras próprias de sessão, sem duplicar sistemas ou sabotar o balanceamento de Expedição.

## Resultado local

Estado **PARCIAL**. Treino, defesa, endless e boss rush no core.

## Continuidade

Testes longos e balanceamento por modo pendentes.

## Escopo solicitado

- Definir ModeRules e opções por modo (tempo, equipe, objetivos, spawn, upgrade, captura, extração, derrota, recompensa, persistência e leaderboard futuro). Reutilizar RunSession e separar configuração de modo do core.
- Survivors/Defesa: arena e duração definida, ondas e pressão escaláveis, upgrades e guardião final, regra de vitória/derrota e resultado. Calibrar geração de inimigos para densidade e telegráficos.
- Treino: alvos configuráveis, invulneráveis quando apropriado, reset, seleção/teste de habilidade e build, DPS/tempo, debug visível em dev e sem progresso/recompensa não merecida.
- Endless: ondas infinitas com dificuldade limitada/controlada, resultado por tempo/ondas, retirada conforme regras, caps de entidades, cleanup e controles claros. Não deixar memória crescer indefinidamente.
- Boss Rush: sequência de guardiões implementados com fases, transições, recuperação/recompensa balanceadas, vitória e derrota. Adicionar conteúdo original necessário para uma sequência real, somente com recursos aptos.
- Integrar menu de seleção, regras explicadas, configuração e histórico por modo. Se um modo ainda não tiver conteúdo suficiente, completar antes de habilitá-lo, e registrar limitações reais.

## Critérios originais

- Unitários por ModeRules e transitions, saída/derrota, recompensa, Treino sem ganho, wave counter e sequência chefe sem dup.
- E2E partida curta completa de cada modo, treino de ataque, endless com restart e stress prolongado, Boss Rush com sequência de chefes; screenshots e métricas segregadas por modo.
- **Critério de aceite.** modos habilitados têm um playthrough completo ou, no Endless, funcionamento prolongado e encerramento verificável; regras claras e sem compartilhamento indevido de progresso.
