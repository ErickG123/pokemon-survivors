# Mundo e colisões

Desde o ADR 005 o gerador é a única fonte do chão. `biomes.py` compõe, `terrain.py` define altura e pintura, `meshkit.py` traz as peças, `pack_glb.py` compacta. Nunca edite GLB ou manifesto à mão: `pnpm world:generate -- --all` gera e publica GLB, minimapa e JSON juntos. Depois rode `pnpm assets:validate`, `pnpm qa:unit` e `pnpm assets:cards`.

Líquido bloqueia pelo próprio campo de altura. Toda travessia precisa de `w.deck(...)` e `k.bridge(...)` com a mesma função. Todo mundo precisa passar em "todo mapa é jogável de ponta a ponta" (`tests/visual-polish.test.ts`). Trilha nova precisa de destino.

O pipeline tools/blender/generate_scene.py produz GLB Y-up. Blender x/y/z converte para mundo x/z negativo/y vertical. A unidade é metro. Os manifestos gerados contêm limites, spawn e colisores usados pelo core.

Execute pnpm assets:validate e pnpm qa:world após mudar geração, geometria, limites ou colisores. A conectividade de spawn, objetivo e extração precisa permanecer válida. A água visual não é navegável por criaturas terrestres. A pista de apoio tem superfícies explícitas em grounding-track.ts e geometria correspondente em generate_grounding_track.py. Ao alterar uma, atualize e teste a outra.
