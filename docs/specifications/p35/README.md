# P35 — Auditoria de usabilidade e revisão visual

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P35-USABILIDADE-UX-REVISAO-VISUAL.md)

## Objetivo

Identificar e corrigir problemas de experiência com tarefas concretas, utilizando jogo real, screenshots e Playwright. Priorizar aparência de jogo e facilidade de uso.

## Resultado local

Estado **PARCIAL**. Capturas antes/depois e Playwright em três resoluções.

## Continuidade

Teste com usuários e matriz ampliada pendentes.

## Escopo solicitado

- Criar plano UX com tarefas de novo jogador: iniciar, selecionar equipe, entender objetivo, mover/atacar/esquivar, escolher upgrade, capturar, extrair, consultar coleção, reiniciar e mudar settings.
- Execute os fluxos automatizados e revise seu comportamento real no browser. Capture imagens dos menus, HUD, level-up, mapas, sprites, impactos, seleção e resultados. Compare com tokens/wireframes e direção visual definida.
- Mapear fricções: cliques extras, ações escondidas, scroll, textos truncados, contraste, telas vazias, loading sem feedback, controles não descobertos, estados redundantes, leitura sob horda e recortes do sprite/câmera.
- Quando houver jogadores reais autorizados e disponíveis, realizar sessões observacionais com tarefas, tempos, erros e comentários; não inventar participantes. Se não houver, faça revisão técnica/heurística claramente identificada, reúna evidências e registre a limitação.
- Classificar severidade, corrigir bugs de UX/visuais, priorizar obstáculos à jogabilidade. Reexecutar cada tarefa problemática e atualizar design/AGENTS/QA.

## Critérios originais

- E2E em resoluções alvo, teclado e dispositivo/controle quando disponível, fluxo novo e retorno. Verificar foco, atalhos e acessibilidade, responsividade e interação em partidas densas.
- Registrar antes/depois com screenshots, bugs, correções, decisões e métricas observadas. Não considerar apenas screenshot de tela parada como teste de movimento.
- **Critério de aceite.** sem bloqueios críticos no ciclo principal, problemas importantes tratados, relatório honesto de usabilidade e plano para issues restantes.
