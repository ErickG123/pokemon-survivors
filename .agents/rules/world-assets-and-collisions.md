# Mundo e colisões

O pipeline tools/blender/generate_scene.py produz GLB Y-up. Blender x/y/z converte para mundo x/z negativo/y vertical. A unidade é metro. Os manifestos gerados contêm limites, spawn e colisores usados pelo core.

Execute pnpm assets:validate e pnpm qa:world após mudar geração, geometria, limites ou colisores. A conectividade de spawn, objetivo e extração precisa permanecer válida. A água visual não é navegável por criaturas terrestres. A pista de apoio tem superfícies explícitas em grounding-track.ts e geometria correspondente em generate_grounding_track.py. Ao alterar uma, atualize e teste a outra.
