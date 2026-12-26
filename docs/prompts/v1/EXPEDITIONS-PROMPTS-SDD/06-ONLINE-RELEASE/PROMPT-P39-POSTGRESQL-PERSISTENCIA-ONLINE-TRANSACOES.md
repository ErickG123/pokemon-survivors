# P39 — PostgreSQL, persistência e transações online

**Pré-requisitos** · P38,P32

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Persistir dados online de forma segura e consistente, diferenciando catálogo, perfil, coleção e resultado verificado da sessão.
## Implementação da fase
- Definir modelo relacional: usuários/perfis, espécies/formas referenciadas, coleção e equipe, inventário, missões, sessão, histórico, recompensa e status. Documentar chaves/índices/constraints, versionamento e migrations.
- Escolher camada de acesso a dados com ADR, consultas parametrizadas e operações transacionais. Usar PostgreSQL de desenvolvimento real (Docker Compose local quando disponível), configuração via env e scripts de migrar/seed/reset de banco de teste explicitamente isolado.
- Implementar repositories por feature e services; reward ledger transacional e idempotente, inventário sem negativos, captura/ação única, controle de concorrência e prevenção de duplicação. Autorizar por identificador de perfil do contexto após P40.
- Definir backup/restore de dev, health/readiness, pooling e tratamento de falha. Testar migração de baseline e alterações, não destrutivas por padrão.
- Separar import de progresso offline (opcional e não ranqueado, com política explícita) de progresso online verificado. Não confiar no cliente para recompensas online.
## Validação e conclusão
- Rodar migrations e testes de integração com PostgreSQL real/isolado, constraints, transação concorrente, rollback, idempotência e recuperação após restart. Registrar ambiente e logs.
- Testes de API catálogo/perfil/histórico e falha de banco, readiness correta e dados persistentes. Reexecutar regressão de save local.
- **Critério de aceite.** banco online local/testável e migrável, persistência íntegra e transacional, isolamento de perfis e regras de confiança documentados.

## Entrega e continuidade

Registre em `docs/specifications/p39/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
