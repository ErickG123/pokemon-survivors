# P23 — Identidade visual e design system de jogo

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P23-DIRECAO-ARTISTICA-DESIGN-SYSTEM-UX.md)

## Objetivo

Consolidar a interface com aparência de videogame, preservando a experiência jogável e criando padrões visuais próprios coerentes com os cenários.

## Resultado local

Estado **PARCIAL**. Field Atlas, tokens visuais e componentes CSS.

## Continuidade

Revisão completa de acessibilidade pendente.

## Escopo solicitado

- Revisar wireframes da P00, screenshots e fluxo real de P22. Mapear problemas de navegação, densidade, leitura e layout. Elaborar guia de cor, contraste, tipografia licenciada, escala, ícones próprios/permitidos, espaçamento, componentes e transições.
- Criar composição fullscreen com tokens CSS e componentes próprios de jogo: controles, painéis, seleção de itens, tabs, diálogos, tooltips, medidores, status, lojas/menus e loading. Evitar visual genérico de dashboard/site, decoração sem função e repetição de cards.
- Definir padrões de keyboard/gamepad focus, foco visível, navegação direcional quando aplicável, safe area, responsividade e idioma pt-BR inicial com caminho para i18n.
- Criar protótipos funcionais de title, menu, equipe e HUD usando preview da cena/arte original, sem copiar layouts proprietários de outros jogos. Incorporar feedback de interação, hierarquia e comunicação de estado.
- Integrar a base de componentes ao jogo existente sem desmontar gameplay. Separar UI local de estado de simulação.

## Critérios originais

- Visual regressions em 1280x720, 1920x1080, ultrawide e viewport menor. Revisar legibilidade, layouts vazios, menus longos, fontes e iconografia.
- Testes navegação por teclado, tab/foco, modais, cliques e sem scroll durante gameplay. Corrigir distrações, recorte e estados ambíguos.
- **Critério de aceite.** identidade visual própria registrada, componentes reutilizáveis, telas exemplares funcionais e aprovadas tecnicamente por screenshots reais.
