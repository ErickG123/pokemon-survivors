# P33 — Modo Expedição completo e conteúdo da V1

**Pré-requisitos** · P32,P22,P28

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Consolidar a experiência principal com variedade de contratos, regiões, dificuldade e possibilidade real de repetir partidas.
## Implementação da fase
- Integrar ciclo completo preparação → região/contrato/equipe/suprimentos → exploração → combate/upgrade/captura → objetivo → extração/resultados → base. Garantir progresso e desbloqueios entre partidas.
- Consolidar contratos de pesquisa, defesa, guardião, recuperação, resgate e caçada conforme mecanismos implementados. Completar tipos faltantes da P20 com regras reais, pistas/escolta/coleta e estados de fail, sem expor opção vazia.
- Revisar mapa, biomas, spawn, clima, POIs, tempo, escolha de caminhos, itens e perigo. Usar seed e dificuldade Normal de referência, oferecer assistido/desafios conforme P00 e ajustar curvas/limites. Não exigir grind artificial.
- Expandir espécies/ataques aptos conforme cobertura e licença. Revisar todos os recursos do elenco ativo, variantes, animações e roles, cobertura de evolução/captura e balanceamento; não prometer catálogo integral se faltar cobertura.
- Balancear com simulações seeded e playthroughs reais, analisar diversidade de escolhas, tempo para objetivo, raridade, falhas, dano, economia e probabilidade de extração. Registrar planilha/tabela de overrides.
## Validação e conclusão
- Testes de contrato de cada tipo habilitado, políticas de vitória/derrota, dificuldade e história de progresso. Assegurar seeds conectadas e variantes testadas.
- E2E múltiplos contratos em dois biomas com captura/evolução/equipe e sucessos/falhas, persistência e retorno ao hub. Executar pelo menos uma expedição completa manualmente revisada por evidências do agente.
- **Critério de aceite.** expedições são variadas, jogáveis e persistentes, objetivos claros, dificuldade medida e conteúdo incompleto explicitamente fora do elenco ativo.

## Entrega e continuidade

Registre em `docs/specifications/p33/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
