# P16 — Biomas, habitats e expansão de assets

**Pré-requisitos** · P15,P03,P02

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar uma segunda região completa e um sistema expansível de biomas, preservando qualidade da primeira floresta.
## Implementação da fase
- Modelar BiomeDefinition: paleta, terreno, água, vegetação, obstáculos, luz, clima admissível, habitats, tabela de encontros, pontos de interesse, itens, nível de ameaça e variantes.
- Gerar via Blender Python novos objetos e módulos coerentes para um segundo bioma escolhido na P00 (litoral/caverna são candidatos). Criar variantes, LOD, GLBs, colliders, previews e manifests. Usar o pipeline existente ao invés de produção manual.
- Implementar sistema de ecossistema simples: espécies em territórios, grupos, resting, roaming, fuga, predadores quando apropriado, limites de população e áreas protegidas. Diferenciar encontro natural de wave do diretor.
- Integrar regras de travessia, terreno, água, zonas estreitas/verticais e pontos de interesse que gerem oportunidades mecânicas diferentes.
- Documentar planos de montanhas, vulcânico, pântano e ruínas sem habilitar mapas inacabados. Preparar templates reutilizáveis e organizar assets por bioma e shared.
## Validação e conclusão
- Executar geração e QA de assets/GLB, conexões, spawn, comportamento por habitat e comparação de mapas em seeds. Revisar screenshots e playthrough tanto floresta quanto região nova.
- Stress de carregamento, troca/cleanup, materiais compartilhados, custo de draw calls e visibilidade de sprites. Testar ausência de asset e fallback de carregamento.
- **Critério de aceite.** dois biomas jogáveis diferenciados e validados, regras/configurações extensíveis, novos recursos gerados autonomamente via Blender.

## Entrega e continuidade

Registre em `docs/specifications/p16/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
