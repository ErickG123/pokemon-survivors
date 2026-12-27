# World Overhaul V2 (WO-01–WO-11 / P122) — Relatório de Reconstrução dos Cenários

- **Data:** 2026-12-26
- **Escopo:** Diagnóstico real, reconstrução das topologias 3D em Blender Python headless (`tools/blender/generate_scene.py`), correção de costura inferior no renderer, minimapa orientado por dados (`FieldMap.tsx`) e validação visual em Playwright.

## 1. Diagnóstico raiz confirmado no código

1. **Cruz idêntica em todos os mapas:** `tools/blender/generate_scene.py` gerava as mesmas 3 trilhas retas (`Main trail`, `Cross trail`, `Alternative trail`) e o mesmo lago retangular para os 5 biomas, variando apenas cores.
2. **Minimapa fixo:** `apps/web/src/FieldMap.tsx` desenhava um `<path>` fixo em cruz (`M x(-3) 8 V 150 M 30 y(12) H 117`) ignorando a topologia real.
3. **Faixa horizontal inferior:** `packages/renderer/src/index.ts` posicionava `this.backdrop.position.y = -0.12` abaixo da superfície do terreno (`y = -0.05`), expondo a borda sul da malha `80×80` como linha horizontal no rodapé da câmera.
4. **Barra de elite prematura:** `HudRoot.tsx` exibia o chefe mesmo a 40 m de distância no spawn; agora exibe apenas quando o encontro está engajado (`hp < maxHp`) ou a `<= 18 m`.
5. **Shader de água aplicado em lava:** `Environment_Lagoon` recebia shader azul mesmo em `caldera`; corrigido para preservar o material emissivo de magma.

## 2. Topologias e Marcos implementados (worldVersion 2)

| Mundo / Seed | Bioma | Topologia e Marcos autorais |
|---|---|---|
| `forest-12345` (`world.json`) | `forest` | Trilha sinuosa em S, desvio oeste em alça, córrego com ponte de madeira e ruína de pedra com altar/relíquia |
| `forest-12346` / `forest-12347` | `forest` | Variações determinísticas de curva, desnível periférico e distribuição arbórea |
| `coast-23456` (`coast.json`) | `coast` | Praia curva com baía ao sudeste, píer de madeira sobre a água, farol costeiro e palmeiras inclinadas segmentadas |
| `base-10001` (`base-ambar.json`) | `base` | Pátio central com 4 construções modulares (Laboratório, Clínica, Posto de Suprimentos, Área de Treino), fundações e portas |
| `caldera-34567` (`caldera.json`) | `caldera` | Platô basáltico, rio de magma emissivo, ponte de pedra, pinheiros vulcânicos e santuário de obsidiana |
| `observatory-45678` (`observatory.json`) | `observatory` | Anel circular elevado, colunata de 6 pilares, pátio central de pedra e altar do observatório |

## 3. Evidências visuais inspecionadas

- [pilot-forest-spawn.png](pilot-forest-spawn.png) — ausência da faixa inferior, ponto de extração integrado com plintos, barra de elite oculta até engajamento.
- [pilot-forest-trail.png](pilot-forest-trail.png) — bifurcação curva alinhada à ponte de madeira sobre o córrego e minimapa real.
- [world-base-ambar.png](world-base-ambar.png) — construções modulares da Base Âmbar.
- [world-coast.png](world-coast.png) — praia curva, palmeiras segmentadas, píer e minimapa costeiro.
