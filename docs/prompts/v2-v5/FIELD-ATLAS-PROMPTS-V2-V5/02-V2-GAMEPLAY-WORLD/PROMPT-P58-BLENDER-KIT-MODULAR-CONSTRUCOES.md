# P58 — Pipeline Blender headless e biblioteca modular de construções

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P57  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Produzir modelos originais reutilizáveis no jogo, sem depender de modelagem manual do proprietário.

## Implementação da fase
- Reutilize pipeline Blender real e prompt auxiliar; detecte versão/executável, verifique headless Python/bpy/export GLB, paths Windows/relativos, seed/config, export determinístico. Não trocar ferramenta; se ausente, instalar somente versão oficial compatível e autorizada quando possível; diagnóstico se não.
- Crie kit modular original: residência/loja/clínica/laboratório/centro de pesquisa/templo/porto/torre/ruína/caverna/ponte/passarela, telhados/paredes/degraus/placas/vegetação/rochas/props; variações palette/escala/região, módulos combináveis sem replicar edifício existente; fontes de materiais autorizadas.
- Por asset: script parametrizado + .blend derivado + GLB, visual/collider separado, unidade/pivot/axes, baseY e sockets entrance/door/NPC/interior, nav hints e footprint, bounds, LOD/instancing/mesh/material/texture budgets e manifest hash/versão/proveniência. Preserve importador/estrutura, não versionar lixo nem duplicar binários gigantes.
- Gere thumbnail e render turntable/câmera de jogo headless, monte galeria no laboratório e carregue no jogo, compare sprite e portas, colisores/degraus e iluminação. Corrija flicker normals, z-fighting, seams e grounding em terreno antes de uso. Revise direitos e crédito.

## Validação específica
- Rodar geração e export real de módulos, validadores glTF/manifest/bounds, caminhos de import sem erros, no missing textures e collider/nav correto. Regenerar amostra e comparar metadata/hash quando determinístico.
- Screenshot de cada família em visão de jogo, caminhada ao lado/entrada, escala de sprite, qualidade de sombra/occlusion, orçamento de polycount/draw calls em cena real.

## Critério de aceite
Biblioteca funcional e documentada com modelos e metadados prontos para cidades; não apenas scripts sem export.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p58/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
