# P15 — Sistema de mapas e geração procedural

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P15-MUNDO-GERACAO-PROCEDURAL-MAPAS.md)

## Objetivo

Construir mapas 3D navegáveis e variados utilizando a biblioteca modular gerada pelo Blender, com regras de montagem controladas por seed.

## Resultado local

Estado **PARCIAL**. Três seeds de floresta com geração Blender e testes de rota.

## Continuidade

Mapas são cenas pré-geradas; montagem dinâmica pendente.

## Escopo solicitado

- Definir WorldDefinition/RegionManifest, módulos de terreno, chunks ou zonas, conexões de altura e camadas de geometria/colisão/navegação/decoração. Integrar fontes do pipeline Blender e configs de spawn/POI.
- Implementar gerador seeded que conecta origem, zonas, objetivos e saídas, respeitando largura de passagem, declive, pontos de câmera e área de combate. Preferir composição de módulos e layouts coerentes, com variações em elementos e rotas.
- Criar validação estrutural antes de disponibilizar mapa: geometria existente, referência válida, conexão navegável, origem/saída acessíveis, overlap crítico, spawn seguro e transição de altura/água.
- Integrar ao runtime carregamento por manifest, cache, loading progress, culling/reuso, liberação e troca de região. Não baixar assets por requisição por entidade.
- Produzir mapa piloto de floresta refinado e três variações reproduzíveis. Garantir coerência visual e espaço para equipe/hordas. Codex deve regenerar elementos via Blender/scripts e revisar previews.

## Critérios originais

- Property/integration tests em conjunto amplo de seeds (ex.: 50–100 representações lógicas), testar conectividade, spawns e limites; validar fisicamente amostras representativas do mapa renderizado.
- E2E percorre início, objetivos e saídas em mapas por seed; testa troca de região, recuperação de carga inválida, memória e geometria/colisão. Screenshots revisados de áreas principais.
- **Critério de aceite.** geração reproduzível com layouts válidos e visual consistente, integração completa Blender–renderer–core, sem perda de navegabilidade.
