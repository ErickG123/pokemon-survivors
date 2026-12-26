# P38 — API Node.js TypeScript com Fastify

**Pré-requisitos** · P37

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Introduzir camada de serviços online modular, sem modificar indevidamente a simulação local. Preparar contratos compartilhados e ambiente de desenvolvimento seguro.
## Implementação da fase
- Criar/evoluir apps/api com Node LTS/TS strict/Fastify estável; arquitetura por feature (catalog, profile, progression, sessions, health), validação JSON Schema/TypeBox ou equivalente compatível, erros padronizados e OpenAPI.
- Definir GET /health, /ready e catálogo/versionamento, recursos de perfil/histórico e sessões previstos com contratos compartilhados. Implementar somente endpoints funcionais ou retornar status claro de recurso ainda não disponível.
- Configurar env schema, logging estruturado (request ID, status, duração, redaction), CORS explícito, body limits, rate limiting apropriado, tratamento de exceções e graceful shutdown. Não expor stack trace/segredo.
- Criar adapters do frontend e modo offline/online selecionado, timeouts, erros de rede, cancelamento e fallback sem misturar progresso verificado com local. API não recebe coordenadas de jogador por frame.
- Preparar dev server local e scripts, execução simultânea web/API, contratos e testes de integração ao vivo. Proteger endpoints que exigirão autenticação até P40.
## Validação e conclusão
- Executar API real, health/ready, schema/serialização, invalidação de input, status codes, versão de catálogo, CORS, rate limit e erros. Testar OpenAPI e contrato do client.
- Playwright app local continua jogável com API indisponível; modo online apresenta erro claro e catálogo disponível quando API sobe.
- **Critério de aceite.** API local funcional, estrutura modular, contratos e logging, CI e docs, sem degradação do modo local.

## Entrega e continuidade

Registre em `docs/specifications/p38/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
