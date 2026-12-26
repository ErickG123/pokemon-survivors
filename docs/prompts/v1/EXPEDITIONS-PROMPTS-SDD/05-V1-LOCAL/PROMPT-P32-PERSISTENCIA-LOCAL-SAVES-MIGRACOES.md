# P32 — Persistência local, saves e migrações

**Pré-requisitos** · P31,P30

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Garantir que a V1 funciona localmente de forma confiável, com progresso, coleção e configurações recuperáveis sem backend.
## Implementação da fase
- Implementar repositório IndexedDB compatível com contratos de perfil, coleção, equipe, inventário, missões, histórico, treino, evolução, settings e recompensa consolidada. Modelar schema e versão explícitos, índices e migrações, com porta de persistência no core.
- Criar transações para reward ledger, captura, consumo de item, evolução e compra, com idempotency key do run/ação e rollback. Não salvar efeitos temporários como permanentes. Definir política de run ativo após reload, checkpoint e recuperação sem duplicação.
- Implementar export/import de arquivo do save com validação de schema, limite de tamanho, versão, checksum de integridade quando útil e prevenção de sobrescrita acidental. Oferecer backup/recover local, invalid data, storage quota e perfil novo.
- Migrar fixtures/saves anteriores com testes, preservar configurações e identificação de perfil. Separar perfil offline de progresso online verificado. Nenhum dado pessoal desnecessário.
- Preparar operação offline após aquisição autorizada dos recursos: catálogo e assets versionados, nenhum requisitar PokéAPI durante run. Testar funcionamento com rede externa bloqueada. Service worker/PWA opcional só se compatível e testado.
## Validação e conclusão
- Testes de migrações de versões, escrita/rollback, reload, quota/falha, save corrompido, import inválido, backup e transação duplicada.
- E2E em Chromium perfil completo: captura, evolução, inventário, extração, histórico, settings, reload/fechar e reabrir. Export/import para novo contexto e ausência de chamadas externas de gameplay.
- **Critério de aceite.** progresso permanente confiável e recuperável, migração e idempotência comprovadas, partida local independente da API.

## Entrega e continuidade

Registre em `docs/specifications/p32/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
