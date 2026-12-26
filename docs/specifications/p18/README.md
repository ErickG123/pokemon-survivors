# P18 — Spawn orientado por habitats e raridade

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P18-SPAWN-HABITATS-RARIDADE.md)

## Objetivo

Consolidar tabelas de encontros e spawn de Pokémon, integrando dados PokéAPI quando disponíveis com regras próprias de regiões e contratos.

## Resultado local

Estado **PARCIAL**. Seleção por ambiente em encounter.

## Continuidade

Tabelas de raridade e habitats limitados.

## Escopo solicitado

- Criar SpeciesEncounterProfile e HabitatTable por bioma, zona, período, clima, dificuldade, raridade, missão, camada de altitude e regras de grupo. Diferenciar dados de origem de overrides próprios de jogo.
- Definir spawns residentes, reativos, eventos, perseguição, hordas e encontros raros. Integrar diretor de pressão e orçamento por região, janela de respawn e limites de densidade.
- Validar posições via navmesh/grid, suporte ao perfil de criatura e volume de colisão, distância mínima do player, visibilidade, área livre, alcance territorial e rotas. Evitar criaturas surgindo dentro de objetos, água inválida ou abaixo da superfície.
- Implementar seleção ponderada sem viés de disponibilidade: formas/espécies aprovadas, condições evolutivas ou shiny conforme decisão P00, sem habilitar assets parciais. Registro e telemetria de encontros.
- Criar ferramenta de inspeção das tabelas, simulação seeded de encontros e overlays no mundo. Preparar geração de eventos de caçada/pesquisa.

## Critérios originais

- Testes de filtros, frequência amostral dentro de tolerância, fallback quando pool vazio, limites, raridade, clima/horário e spawn inválido. Verificar estabilidade em execução longa.
- E2E explora zonas, confirma que diferentes espécies elegíveis aparecem e não atravessam sólidos; mede pressão e comportamento de fuga/retorno. Debug logs registram por que um spawn foi aceito/rejeitado.
- **Critério de aceite.** ecossistema plausível e reproduzível, raridade configurável, só aparecem recursos aptos e mapas não ficam vazios indevidamente.
