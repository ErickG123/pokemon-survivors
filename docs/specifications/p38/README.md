# P38 — API Node.js TypeScript com Fastify

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P38-API-NODE-FASTIFY-CONTRATOS.md)

## Objetivo

Introduzir camada de serviços online modular, sem modificar indevidamente a simulação local. Preparar contratos compartilhados e ambiente de desenvolvimento seguro.

## Resultado local

Estado **PARCIAL**. Fastify, contratos e endpoints reais; integração PostgreSQL.

## Continuidade

Revisão externa de API pendente.

## Escopo solicitado

- Criar/evoluir apps/api com Node LTS/TS strict/Fastify estável; arquitetura por feature (catalog, profile, progression, sessions, health), validação JSON Schema/TypeBox ou equivalente compatível, erros padronizados e OpenAPI.
- Definir GET /health, /ready e catálogo/versionamento, recursos de perfil/histórico e sessões previstos com contratos compartilhados. Implementar somente endpoints funcionais ou retornar status claro de recurso ainda não disponível.
- Configurar env schema, logging estruturado (request ID, status, duração, redaction), CORS explícito, body limits, rate limiting apropriado, tratamento de exceções e graceful shutdown. Não expor stack trace/segredo.
- Criar adapters do frontend e modo offline/online selecionado, timeouts, erros de rede, cancelamento e fallback sem misturar progresso verificado com local. API não recebe coordenadas de jogador por frame.
- Preparar dev server local e scripts, execução simultânea web/API, contratos e testes de integração ao vivo. Proteger endpoints que exigirão autenticação até P40.

## Critérios originais

- Executar API real, health/ready, schema/serialização, invalidação de input, status codes, versão de catálogo, CORS, rate limit e erros. Testar OpenAPI e contrato do client.
- Playwright app local continua jogável com API indisponível; modo online apresenta erro claro e catálogo disponível quando API sobe.
- **Critério de aceite.** API local funcional, estrutura modular, contratos e logging, CI e docs, sem degradação do modo local.
