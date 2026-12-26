# P39 — PostgreSQL, persistência e transações online

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P39-POSTGRESQL-PERSISTENCIA-ONLINE-TRANSACOES.md)

## Objetivo

Persistir dados online de forma segura e consistente, diferenciando catálogo, perfil, coleção e resultado verificado da sessão.

## Resultado local

Estado **PARCIAL**. Migrações, transações e restauração isolada verificadas.

## Continuidade

Recuperação de conta e auditoria ampliada pendentes.

## Escopo solicitado

- Definir modelo relacional: usuários/perfis, espécies/formas referenciadas, coleção e equipe, inventário, missões, sessão, histórico, recompensa e status. Documentar chaves/índices/constraints, versionamento e migrations.
- Escolher camada de acesso a dados com ADR, consultas parametrizadas e operações transacionais. Usar PostgreSQL de desenvolvimento real (Docker Compose local quando disponível), configuração via env e scripts de migrar/seed/reset de banco de teste explicitamente isolado.
- Implementar repositories por feature e services; reward ledger transacional e idempotente, inventário sem negativos, captura/ação única, controle de concorrência e prevenção de duplicação. Autorizar por identificador de perfil do contexto após P40.
- Definir backup/restore de dev, health/readiness, pooling e tratamento de falha. Testar migração de baseline e alterações, não destrutivas por padrão.
- Separar import de progresso offline (opcional e não ranqueado, com política explícita) de progresso online verificado. Não confiar no cliente para recompensas online.

## Critérios originais

- Rodar migrations e testes de integração com PostgreSQL real/isolado, constraints, transação concorrente, rollback, idempotência e recuperação após restart. Registrar ambiente e logs.
- Testes de API catálogo/perfil/histórico e falha de banco, readiness correta e dados persistentes. Reexecutar regressão de save local.
- **Critério de aceite.** banco online local/testável e migrável, persistência íntegra e transacional, isolamento de perfis e regras de confiança documentados.
