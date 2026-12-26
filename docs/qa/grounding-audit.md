# Auditoria de apoio

## Diagnóstico

A origem lógica é x/z nos pés e a altura visual usa Y. O core resolve colisões circulares em duas dimensões. Os mundos principais têm piso plano em Y=-0,05 m e trilhas sobrepostas em Y=-0,025 m. Blender exporta glTF Y-up, com z igual ao negativo do eixo y do Blender.

A versão anterior usava o último pixel opaco da animação como apoio. Margens, caudas e poses deslocavam o centro visual. A captura anterior está em evidence/grounding-before. Os sprites de origem incluem folhas de sombra que permitem estimar o centro de apoio por quadro e direção. O importador agora registra esses centros e hashes sem modificar a arte.

O renderer transforma a âncora no plano da câmera e preserva a posição lógica. A sombra de contato usa as dimensões da fonte. O laboratório oferece direção, pose, câmera, zoom, congelamento, avanço de quadro e uma pista Blender com rampa, degraus, obstáculo e água. A pista usa superfícies analíticas em grounding-track.ts. A inclinação da sombra acompanha a rampa.

A opção Mostrar apoio e colisão exibe o apoio em branco, o anel em verde e uma representação vertical do raio de colisão em dourado. O core resolve a colisão no plano. A altura do apoio, o quadro e o erro aparecem no painel. A captura está em evidence/ux/grounding-debug.png.

## Evidências e medidas

- Antes e depois em evidence/grounding-before e evidence/grounding-final.
- A execução atual em evidence/grounding-current registra seed 12345, espécies 906/909/912, 1280×720, DPR 1, Chromium 161 e SwiftShader.
- Foram observados repouso, diagonal, troca, ataque e pausa. A câmera padrão usa projeção ortográfica. A pista e o zoom/rotação são exercitados em evidence/ux.
- A transformação medida em 41 contatos teve erro máximo de aproximadamente 2,1e-17 m e 0 px no registro atual. O limite de regressão é 1e-5 m e 0,01 px, suficiente para arredondamento numérico nessa escala.
- A medida verifica a transformação da âncora. A correspondência anatômica depende da revisão visual de cada animação. O centro da sombra de origem é uma aproximação verificável.

## Resultado

PASS para metadados, cálculo de transformação e testes unitários de suporte. PARCIAL para grounding visual completo. A pista é uma validação controlada e não demonstra navegação multinível. A água não é navegável pelos atores terrestres. O sprite 902 permanece disponível no laboratório e foi retirado dos encontros terrestres. Voo, natação e levitação ainda exigem perfis próprios.

Ainda faltam revisão de todas as poses e direções em todas as espécies, oclusão em cenários complexos e testes prolongados em GPU real. O apoio sobre trilhas usa limites aproximados e não consulta a malha por triângulo.

## Reprodução

Execute pnpm qa:grounding, pnpm qa:sprites, pnpm qa:world e, com pnpm dev ativo, pnpm qa:visual. Execute pnpm qa:ux para a pista e controles de câmera. Para regenerar a pista, use pnpm track:generate.
