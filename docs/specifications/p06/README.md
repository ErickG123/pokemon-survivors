# P06 — Câmera, movimento, colisões e navegação

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P06-CAMERA-COLISOES-NAVEGACAO.md)

## Objetivo

Garantir que o cenário tridimensional seja explorável e navegável com sensação de jogo, em vez de apenas renderizar uma bela cena.

## Resultado local

Estado **PARCIAL**. Colisores, navegação e supportAt; testes de conectividade e pista.

## Continuidade

Superfícies sobrepostas e navegação multinível pendentes.

## Escopo solicitado

- Implementar controle cinemático com aceleração/desaceleração calibráveis, orientação e movimento relativo à câmera. Configurar volumes por perfil de criatura, ponto de apoio, grounded, rampas, degraus, limites e água. Separar colisão visual e lógica.
- Integrar broadphase espacial e consultas de chão, resolver paredes/deslizamento sem atravessar objetos e evitar jitter. Usar física pesada seletivamente. Criar representação de navmesh ou grid de navegação e pathfinding/steering para IA futura.
- Camera follow com suavização limitada, inclinação, zoom, rotação se validada, limites de mapa, oclusão/transparência de objetos e reset. Preservar legibilidade em elevações e superfícies.
- Criar debug overlays de collider, navmesh, ground probe, rota, spawn e occlusion. Reutilizar metadados gerados pelo Blender; corrigir export ou geometry quando necessário. Água tem plano lógico estável e shader cosmético.
- Preparar variação de corpos terrestres, grandes e voadores com regras explícitas. Definir spawn safe e fallback para posição inválida, com registro do motivo.

## Critérios originais

- Testes unitários de sweep/overlap, chão, declive, movimento diagonal, colisão múltipla e conectividade. Fixtures para árvore, pedra, muro, ponte, água, desnível, canto e borda.
- Playwright percorre trilha do mapa real, testa obstáculos, rota alternativa, oclusão, altura de sprite e entrada/saída pelo debug. Capturar frames e corrigir clipping/jitter. Reexecutar três seeds de P03.
- **Critério de aceite.** jogador atravessa apenas áreas permitidas, câmera observa sem tremor permanente e cenário inicial é navegável, com QA de colisão/água e rota real.
