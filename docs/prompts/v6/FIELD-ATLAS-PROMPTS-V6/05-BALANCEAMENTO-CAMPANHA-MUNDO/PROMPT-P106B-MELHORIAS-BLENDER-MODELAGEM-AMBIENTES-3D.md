# P106B — Produção e melhoria dos cenários 3D via Blender Python

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P106A  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Corrigir problemas priorizados e elevar a qualidade visual e funcional dos locais com pipeline automatizado, sem modelagem manual do proprietário.

## Implementação da fase
- Use scorecard P106A e scripts existentes/auxiliar Blender. Implementação por mapa/família de asset em incrementos: blockout e layout original, modelagem parametrizada Python/bpy headless, paleta/material e mobiliário, export GLB, collider/nav/anchors, import real, QA/benchmark e ajuste. Detecte Blender LTS/versão/executável e capabilities; instalar somente oficial compatível se permitido e necessário, documentar comandos reais. Não substituir pipeline inteiro sem motivo.
- Crie/refine kit original reutilizável: paredes/telhados/portas/janelas, loja/clínica/treino/laboratório/portos/torres/ruínas/cavernas, pontes/passarelas/degraus, vegetação variada/rochas, placas, bancos/caixas, prop específico de bioma. Use referências clássicas apenas no nível de tipologia, silhueta e composição; não copiar construção/mapa específico nem usar logos/sprites extraídos. Variantes materiais/cores/scale sem repetir cenário igual; manter identidade Field Atlas própria.
- Modelagem: medidas em unidade coerente world, transforms aplicados/axes export, pivot/footprint/base/socket door/NPC/POI/portal, meshes limpas/normals/UV/material/texture, collider simplificado separado e nav hints/height support. Gerar LOD/instancing e compartilhar materiais/texturas onde medido; evitar z-fighting, atravessamento, clipping e texturas ausentes. Terrain com altura/hills/cliffs e ramps/bridge navegáveis, safer spawn e saída, água estável por plano/shader, hazards legíveis e separação terreno lógico/visual.
- Melhore composição por região real: base viva com praça/serviços e entrances, rotas com caminho principal e desvio/landmarks, floresta com clareiras/densidade/copa/occlusion, porto com margem/ponte/doca, cavernas com iluminação e contraste sem escuridão opaca, caldeira/ruínas com relevo/perigo e arquitetura original, arenas com espaço de combate e telegraph. Preserve portas/IDs/gates e objetivo da campanha; se alterar layout, migre checkpoints e anchors, não softlock. Se mapa procedural, constraints para saída/objetivo/spawn e regen limitada.
- Render previews Blender por asset e mapa (top-down/angle de jogo), thumbnails e checklist: camera framing, paths, props, iluminação/sombra, escala dos sprites/perfis, perspectiva, no plain canvas gap. Carregue GLB de verdade no jogo, compare imagens e percorra mapa em Playwright (não render só Blender). Ajuste câmera/occlusion para evitar árvores escondendo jogador, ground support de sprite/dodge/drop e colisor de edifícios. Glow/VFX/hud não encobrem mundo.
- Export manifest ID/version/hash/provenance/bounds/scale/anchor/mesh/material budget, cache/load lifecycles, deterministic seed/regen quando possível; armazenar scripts e assets necessários, não versionar lixo/caches/logs. Validate .glb importer e static assets, preserve compatibility e readme. Conteúdo sem licença/autorização não entra build; use original ou recurso autorizado.
- Performance: medir antes/depois no mesmo preset/seed, drawcalls/triangles/texturas/LOD/culling/instancing, loading e memoria, camera resize e 10 trocas. Ajustar cosméticos sem degradar colisão/telegráficos. Se GPU ausente, software benchmark separado e limitação. Atualizar rules world/grounding/asset pipeline, comandos e evidências por mapa.

## Testes específicos e evidências
- Gerar/exportar GLB via Blender real, manifest/provenance/anchors/colliders/load valid, preview e screenshot in-engine. Testar regen amostra e caminhos/IDs. Validator de graph/portal/nav/spawn/terrain/loot support/preset/seed; verify no floating/walls/water oscillation.
- E2E cada mapa corrigido (trajeto, entrada/saída, serviços, combate/captura/esquiva/loot, companion e drop/ground), screenshot antes/depois inspecionado em resoluções alvo, benchmark; teste transições e coop.

## Critério de aceite
Cenários melhorados e funcionando no jogo, modelos originais reutilizáveis e pipeline reproduzível; nenhuma regressão de navegação, grounding, campanha ou desempenho grave.

## Entregas e continuidade
Atualize SPEC de P106B (docs/specifications/p106b/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
