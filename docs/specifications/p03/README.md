# P03 — Pipeline Blender headless e cenários procedurais

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P03-BLENDER-HEADLESS-ASSETS-3D.md)

## Objetivo

Executar integralmente o prompt auxiliar de modelagem 3D incluído em 00-REFERENCIAS/PROMPT-AUX-BLENDER-HEADLESS-PIPELINE-MODELAGEM-3D-E-CENARIOS.md, instalando Blender oficial LTS e produzindo modelos e floresta real.

## Resultado local

Estado **PARCIAL**. Blender 5.2.5, cenas e assets GLB, pista de apoio; assets:validate.

## Continuidade

Revisão de todos os assets do prompt pendente.

## Escopo solicitado

- Leia e execute o prompt auxiliar integral. Fixe versão real, use bpy via CLI headless, validação de checksum quando disponível, bootstrap repetível, subprocessos Node TS e comandos de geração/preview/QA.
- Crie geradores modulares e biblioteca original de árvores, rochas, vegetação, terreno, água, ponte, ruínas, pontos de interesse e extração. Gere arquivos .blend quando aplicáveis, .glb, metadados, colliders, configurações versionadas, manifests e previews.
- Gere um mapa de floresta com pelo menos três seeds verificadas, com zona inicial, clareira, objetivo, caminho e saída. Garanta conexão e posicionamento válido, valide eixos/unidades/escala/LOD/export.
- Integre ao viewer de P01 e ao conteúdo permitido de P02 quando presente. Use cenário original de inspeção e sonda de navegação simples para provar carregamento/colisões nesta fase. P05/P06 implementarão o movimento/colisão de gameplay definitivo e reexecutarão as validações.
- Inspecione de fato as imagens geradas, refine a composição, iluminação, paleta e variedade. Documente a identidade artística inicial e os parâmetros dos geradores. Não exigir modelagem manual do usuário.

## Critérios originais

- Rodar blender:setup, blender:doctor, geração real, export e validação de GLB, previews, QA de seeds e loader na engine. Registrar versão real Blender/Python, comandos, arquivos, tamanhos e métricas.
- Testar repeatabilidade sem exigir igualdade binária de arquivos com metadados internos variáveis. Revisar pivots, geometrias, texturas, caminhos, colliders, spawn e rotas no viewer. Mantenha testes de gameplay pendentes explicitamente se dependem de P06.
- **Critério de aceite.** instalação headless comprovada, geração automatizada e primeira floresta validada em Babylon.js, scripts e relatórios prontos para uso contínuo.
