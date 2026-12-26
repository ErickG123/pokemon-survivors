# E05 — Consolidação e QA pós-expansões

**Pré-requisitos** · E01/E02/E03/E04 que estiverem aprovados e executados

**Estado** · Expansão opcional, executar somente quando fizer parte do escopo aprovado.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Verificar o jogo após expansões, manter compatibilidade e preparar próximo release técnico com requisitos e limitações atualizados.
## Implementação da fase
- Inventariar expansões implementadas, versões de conteúdo, schemas/save/API/protocolo e dependências. Revisar regressões de mundo, sprites, combate, captura, modos, persistência e multiplayer.
- Executar migrações, backup/restore isolados, smoke do build e compatibilidade de catálogos, conteúdo mobile/controles, assets e créditos. Corrigir falhas, performance medida e UX.
- Reexecutar QA de P37/P46 pertinente ao escopo, novos testes para expansões e playthroughs reais. Consolidar relatórios, release notes, configuração de staging e backlog.
- Preparar release técnico, sem publicar externamente sem autorização explícita e revisão das permissões necessárias.
## Validação e conclusão
- **Critério de aceite.** Exige regressões E2E e visuais dos sistemas afetados, integrações reais e métricas registradas. Marcar apenas expansões comprovadas como disponíveis e relatar limitações reais.

## Entrega e continuidade

Registre em `docs/specifications/e05/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
