# P16 — Biomas, habitats e expansão de assets

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P16-BIOMAS-ECOSSISTEMAS-E-ASSETS.md)

## Objetivo

Criar uma segunda região completa e um sistema expansível de biomas, preservando qualidade da primeira floresta.

## Resultado local

Estado **PARCIAL**. Floresta e costa em GLB.

## Continuidade

Biomas adicionais e revisão ampla pendentes.

## Escopo solicitado

- Modelar BiomeDefinition: paleta, terreno, água, vegetação, obstáculos, luz, clima admissível, habitats, tabela de encontros, pontos de interesse, itens, nível de ameaça e variantes.
- Gerar via Blender Python novos objetos e módulos coerentes para um segundo bioma escolhido na P00 (litoral/caverna são candidatos). Criar variantes, LOD, GLBs, colliders, previews e manifests. Usar o pipeline existente ao invés de produção manual.
- Implementar sistema de ecossistema simples: espécies em territórios, grupos, resting, roaming, fuga, predadores quando apropriado, limites de população e áreas protegidas. Diferenciar encontro natural de wave do diretor.
- Integrar regras de travessia, terreno, água, zonas estreitas/verticais e pontos de interesse que gerem oportunidades mecânicas diferentes.
- Documentar planos de montanhas, vulcânico, pântano e ruínas sem habilitar mapas inacabados. Preparar templates reutilizáveis e organizar assets por bioma e shared.

## Critérios originais

- Executar geração e QA de assets/GLB, conexões, spawn, comportamento por habitat e comparação de mapas em seeds. Revisar screenshots e playthrough tanto floresta quanto região nova.
- Stress de carregamento, troca/cleanup, materiais compartilhados, custo de draw calls e visibilidade de sprites. Testar ausência de asset e fallback de carregamento.
- **Critério de aceite.** dois biomas jogáveis diferenciados e validados, regras/configurações extensíveis, novos recursos gerados autonomamente via Blender.
