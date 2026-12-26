# P36 — Otimização, stress e estabilidade web

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P36-PERFORMANCE-OTIMIZACAO-STRESS.md)

## Objetivo

Medir e melhorar os limites de simulação e renderização em condições reais, preservando gameplay e qualidade visual.

## Resultado local

Estado **PARCIAL**. Benchmark Chromium SwiftShader e otimização de imports.

## Continuidade

Meta 60 FPS no ambiente alvo não comprovada.

## Escopo solicitado

- Estabelecer cenário de benchmark fixo, specs do ambiente, resolução/preset/browser/versão e seed. Capturar baseline de frame time p50/p95, tick, FPS, long frames, draw calls, memória quando exposta, carga/rede e entidades.
- Testar 50/100/200/400 atores, projéteis e VFX simultâneos em degraus, comparar cena vazia, gameplay, UI e combates grandes. Identificar CPU/GPU e gargalos por profiling, sem extrapolar tecnologia virtual para hardware real.
- Otimizar caminhos quentes reais: spatial hashing, atualização IA escalonada, pooling, batching/instancing, atlas, LOD/culling, shaders e qualidade. Não remover sinais de perigo, atributos, dano ou comportamento funcional para mascarar desempenho.
- Revisar carregamento lazy por região/espécie, caches, tamanho de GLB/textura, liberação da cena, listeners e vazamento em sessões repetidas. Lidar com resize, aba inativa e perda de contexto gráfico de maneira previsível.
- Teste WebGL2 base e WebGPU opcional se efetivamente suportado e compare regressões. Ajustar presets, limitar efeitos cosméticos e documentar limites suportados.

## Critérios originais

- Executar baseline e depois das otimizações no mesmo ambiente, registrar comparação com unidades e metodologia. Stress prolongado (30 min quando possível), múltiplas partidas e mapa/telas.
- Verificar regressões de combate, HP, cooldowns, hitboxes, mundo, sprites, HUD e controlabilidade com E2E. Registrar gargalos não resolvidos e orçamento real por preset.
- **Critério de aceite.** estabilidade medida, alvo de 60 FPS no hardware referência avaliado (sem inventar resultado), limites de densidade explícitos, sem regressões críticas.
