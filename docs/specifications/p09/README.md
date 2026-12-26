# P09 — IA de selvagens, hordas e primeiro combate completo

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P09-IA-SELVAGENS-HORDAS-DIRETOR.md)

## Objetivo

Transformar a cena técnica em um primeiro recorte jogável com inimigos variados, pressão e resultado de uma partida de teste.

## Resultado local

Estado **PARCIAL**. IA, ondas e pressão por tempo; playthrough local.

## Continuidade

Variedade de hordas e navegação avançada limitadas.

## Escopo solicitado

- Criar estados descansar, patrulhar, investigar, fugir, atacar, perseguir, retornar e derrotado. Configurar parâmetros por perfil, aggro, alcance, linha de visão e comportamento de grupo. Separar neutros, territoriais e hordas.
- Implementar spawn fora de zonas inválidas, entrada justa e navegável, limite por tempo/densidade, regras por habitat ainda simplificadas, cleanup de entidades e diretor de pressão com sinais previsíveis.
- Integrar pathfinding/steering e broadphase, evitar comparações O(n²), escalar frequência de IA por relevância e impedir atravessar obstáculos. Tratar separação, stuck detection e retorno ao habitat sem teleporte injustificado.
- Implementar arena/contrato de teste temporário de 3–5 minutos com condição de vitória, derrota, reinício, inimigos com telegráficos e recompensa temporária; adicionar XP básico e preview de progressão sem substituir sistemas de P14/P22.
- Instrumentar telemetria de dano, vida, composição, spawn, tempo e custo. Criar configurações para densidade, agressividade e duração. Planejar guardião definitivo na P21.

## Critérios originais

- Testes de estados IA, spawn válido, pathfinding, vida/derrota, limites de hordas e cleanup. E2E de iniciar, mover, atacar, sobreviver/vencer ou perder e reiniciar.
- Stress de 50/100/200/400 atores e projéteis com frame time, draw calls e simulação. Registrar capacidade sustentada e corrigir gargalos.
- **Critério de aceite.** primeiro playthrough real com combate responsivo, inimigos, resultado e reinício, com screenshots e logs. Não avançar com controle ou combate quebrado.
