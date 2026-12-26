# P26 — HUD, interação, level-up e pausa

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P26-HUD-GAMEPLAY-INTERACOES-PAUSA.md)

## Objetivo

Concluir interface dentro das partidas, reduzindo distrações e tornando objetivos, equipe, técnicas, status e interação legíveis em combate.

## Resultado local

Estado **PARCIAL**. HUD compacto, mapa, escolhas e pausa.

## Continuidade

Feedback de todos os estados ainda requer revisão.

## Escopo solicitado

- Criar HUD com HP/estado dos membros, seleção ativa, XP, técnicas/cooldowns/custos, esquiva, alvo/status, mini-mapa, objetivo, pressão, interação e itens essenciais. Mostrar detalhes extras sob demanda.
- Integrar dados/eventos do core sem re-render por tick inteiro. Animar transições com feedback e duração limitada; manter leitura de telegráficos e ocultar cosméticos excessivos.
- Consolidar level-up de P14 (escolhas, descrição antes/depois, reroll, pausa local, navegação e foco), troca de equipe e captura com feedback/cancelamento.
- Implementar menu de pausa (retomar, detalhes de build, configurações rápidas, abandonar com consequências explícitas) e tela de mensagens/contexto. No online, preparar comportamento sem pausar servidor.
- Adicionar redução de flashes, tremor, números de dano, escalas UI, pistas de acessibilidade por forma/texto além de cor. Testar legibilidade de perigo em múltiplas resoluções.

## Critérios originais

- Testes de seletores, estados expostos, cooldowns, modal, input acidental, pausa, status sem imagem, escolha de upgrade e botão voltar.
- E2E em combate com equipe, captura, level-up, mapa, pausa, retirada e mudança de resolução. Screenshots em alta densidade e modos assistivos; mensurar renderizações/UI.
- **Critério de aceite.** HUD acompanha eventos corretos do gameplay, é legível sob pressão, não bloqueia ações indevidamente e não causa queda desnecessária de performance.
