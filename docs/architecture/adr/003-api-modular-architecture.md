# ADR 003 — Arquitetura Modular por Domínio na API Fastify

- **Status:** Aceito
- **Contexto:** A API original em `apps/api/src/` concentrava todas as rotas, schemas, tratamento de erros e regras em `app.ts`, `auth.ts`, `db.ts` e `rooms.ts`.
- **Decisão:** Reorganizar `apps/api/src/` por bounded contexts (`modules/auth`, `modules/players`, `modules/expeditions`, `modules/rankings`, `modules/multiplayer`), infraestrutura (`infrastructure/database`, `config/env`), plugins Fastify (`plugins/security`, `plugins/swagger`) e utilitários compartilhados (`shared/errors`, `shared/schemas`).
- **Consequências:**
  - Cada módulo encapsula rotas, regras de aplicação e repositórios PostgreSQL mantendo rotas HTTP/WebSocket e contratos idênticos.
  - Tratamento de erros centralizado em `AppError` no plugin de segurança.
  - Testabilidade unitária de `RoomService` e `password` sem dependência do servidor HTTP.
