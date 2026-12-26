# E01 — Expansão dos mundos e todos os biomas planejados

**Pré-requisitos** · P37,P16

**Estado** · Expansão opcional, executar somente quando fizer parte do escopo aprovado.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Ampliar a biblioteca original de regiões usando o pipeline de Blender, preservando os gates de gameplay e performance.
## Implementação da fase
- Inventariar biomas já ativos e revisar GDD. Planejar e implementar as regiões pendentes entre litoral, cavernas, montanhas, vulcânico, pântano e ruínas em entregas independentes, cada qual com módulos, materiais, colliders e assets gerados via scripts.
- Em cada região, oferecer identidade visual, caminhos, alterações de altitude, POIs, pelo menos uma mecânica ambiental própria, regras de encontros por habitat/clima e contrato compatível.
- Usar apenas conteúdos disponíveis e autorizados. Integrar com gerador, navmesh, camera, loading e orçamento de qualidade. Regenerar seeds e revisar screenshots por região; não publicar mapa vazio ou apenas variação de cor.
- Atualizar seleção de região, progressão, Pokédex/habitats e rotas/objetivos. Garantir que a V1 e saves existentes continuem compatíveis.
## Validação e conclusão
- Teste conectividade e spawn em seeds por bioma, colisões, efeitos de terreno, POIs e caminho de extração. E2E completo de uma missão em cada região adicionada.
- Medir memória, carga, frame time e qualidade por bioma; revisar previews e gameplay. **Critério de aceite.** Exige novas regiões realmente jogáveis, conteúdo documentado e assets aprovados.

## Entrega e continuidade

Registre em `docs/specifications/e01/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
