# P18 — Spawn orientado por habitats e raridade

**Pré-requisitos** · P16,P17,P09,P02

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Consolidar tabelas de encontros e spawn de Pokémon, integrando dados PokéAPI quando disponíveis com regras próprias de regiões e contratos.
## Implementação da fase
- Criar SpeciesEncounterProfile e HabitatTable por bioma, zona, período, clima, dificuldade, raridade, missão, camada de altitude e regras de grupo. Diferenciar dados de origem de overrides próprios de jogo.
- Definir spawns residentes, reativos, eventos, perseguição, hordas e encontros raros. Integrar diretor de pressão e orçamento por região, janela de respawn e limites de densidade.
- Validar posições via navmesh/grid, suporte ao perfil de criatura e volume de colisão, distância mínima do player, visibilidade, área livre, alcance territorial e rotas. Evitar criaturas surgindo dentro de objetos, água inválida ou abaixo da superfície.
- Implementar seleção ponderada sem viés de disponibilidade: formas/espécies aprovadas, condições evolutivas ou shiny conforme decisão P00, sem habilitar assets parciais. Registro e telemetria de encontros.
- Criar ferramenta de inspeção das tabelas, simulação seeded de encontros e overlays no mundo. Preparar geração de eventos de caçada/pesquisa.
## Validação e conclusão
- Testes de filtros, frequência amostral dentro de tolerância, fallback quando pool vazio, limites, raridade, clima/horário e spawn inválido. Verificar estabilidade em execução longa.
- E2E explora zonas, confirma que diferentes espécies elegíveis aparecem e não atravessam sólidos; mede pressão e comportamento de fuga/retorno. Debug logs registram por que um spawn foi aceito/rejeitado.
- **Critério de aceite.** ecossistema plausível e reproduzível, raridade configurável, só aparecem recursos aptos e mapas não ficam vazios indevidamente.

## Entrega e continuidade

Registre em `docs/specifications/p18/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
