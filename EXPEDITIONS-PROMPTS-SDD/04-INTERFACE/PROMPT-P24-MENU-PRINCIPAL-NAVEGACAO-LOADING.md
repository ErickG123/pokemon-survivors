# P24 — Menus, navegação e fluxo de cenas

**Pré-requisitos** · P23

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Entregar fluxo claro do título ao jogo e retorno seguro entre cenas, sem perder estado nem exigir navegação típica de site.
## Implementação da fase
- Implementar tela de título, menu principal Jogar, Coleção, Configurações, Créditos/Ajuda; estados de perfil local e continuação; subfluxo de seleção de modo/região/contrato/equipe, preparação e loading.
- Criar state machine de navegação/telas, rota de retorno, Esc, pausa, confirmação quando sair de run pendente, prevenção de double start e tratamento de erros de carga.
- Integrar cena de fundo original/cenário leve, previews e transições com duração curta e acessível. Controlar input/lifecycle para que HUD ou simulação não continue em menus indevidamente.
- Exibir progresso de carregamento real de core/GLB/catalog/atlas e retry claro. Gerenciar recursos: cancelar carregamento, liberar cena e evitar listener duplicado.
- Incluir opções de fullscreen, alternância de idioma conforme disponível, persistência do último contexto e créditos derivados do manifesto.
## Validação e conclusão
- E2E init → título → jogar → seleção → loading → run → pausa → resultados/retorno. Testar voltar, resize, asset inválido, carregamento cancelado e reinício sem leak evidente.
- Testar teclado/controle quando suportado, mouse, navegação e foco. Capturar screenshots por tela com layout efetivo.
- **Critério de aceite.** fluxo é jogável de ponta a ponta e claro; estados de tela e run não se confundem, sem scroll/erro de console crítico.

## Entrega e continuidade

Registre em `docs/specifications/p24/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
