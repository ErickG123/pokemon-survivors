# P24 — Menus, navegação e fluxo de cenas

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P24-MENU-PRINCIPAL-NAVEGACAO-LOADING.md)

## Objetivo

Entregar fluxo claro do título ao jogo e retorno seguro entre cenas, sem perder estado nem exigir navegação típica de site.

## Resultado local

Estado **PARCIAL**. Título animado, navegação e loading legível.

## Continuidade

Fluxos de foco e retorno em todas as telas pendentes.

## Escopo solicitado

- Implementar tela de título, menu principal Jogar, Coleção, Configurações, Créditos/Ajuda; estados de perfil local e continuação; subfluxo de seleção de modo/região/contrato/equipe, preparação e loading.
- Criar state machine de navegação/telas, rota de retorno, Esc, pausa, confirmação quando sair de run pendente, prevenção de double start e tratamento de erros de carga.
- Integrar cena de fundo original/cenário leve, previews e transições com duração curta e acessível. Controlar input/lifecycle para que HUD ou simulação não continue em menus indevidamente.
- Exibir progresso de carregamento real de core/GLB/catalog/atlas e retry claro. Gerenciar recursos: cancelar carregamento, liberar cena e evitar listener duplicado.
- Incluir opções de fullscreen, alternância de idioma conforme disponível, persistência do último contexto e créditos derivados do manifesto.

## Critérios originais

- E2E init → título → jogar → seleção → loading → run → pausa → resultados/retorno. Testar voltar, resize, asset inválido, carregamento cancelado e reinício sem leak evidente.
- Testar teclado/controle quando suportado, mouse, navegação e foco. Capturar screenshots por tela com layout efetivo.
- **Critério de aceite.** fluxo é jogável de ponta a ponta e claro; estados de tela e run não se confundem, sem scroll/erro de console crítico.
