# P46 — Segurança, QA online, deploy técnico e release final

**Pré-requisitos** · P37,P38,P39,P40,P41,P42,P43,P44,P45

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Consolidar a versão completa local e online, validando segurança, estabilidade, UX, compatibilidade, documentação e preparação de deploy. Não publicar externamente sem autorização explícita e revisão de direitos.
## Implementação da fase
- Auditar todas as fases P00–P45 e requisitos do GDD. Executar revisão de código, dependências e riscos (auth, IDOR, XSS, CSRF conforme aplicável, CORS, rate limits, inputs realtime, mensagens, segredos, SQL parametrizado, abuso, logs/redaction e isolamento de perfis).
- Corrigir vulnerabilidades e bugs reais, testar transações e concorrência de saldo/recompensa, permissões de sala/perfil, versão de conteúdo, desconexão, recuperação, migrações e backups. Não bloquear modo local se serviço online falhar.
- Preparar build web estático, API/realtime e PostgreSQL via configuração de dev/staging (Docker/Compose quando adequado), health/ready, env templates, migração explícita, HTTPS/WSS no destino, observabilidade, rollback e backup/restore. Evitar custos ou credenciais reais desnecessárias. Executar stack local/staging de teste e verificar endpoints e browser.
- Reexecutar todos os testes unit/integration/E2E/visual/world/assets/performance, fluxo multi-contexto, stress de rede e servidor, carga escalonada baseada em ambiente, regressão offline, dispositivo/resoluções suportadas e smoke do build produção. Inspecionar imagens e evidências de gameplay (incluindo sprites, efeitos e água).
- Rever inventário e créditos versus origem, licenças, permissões, música/sons/terceiros e conteúdo habilitado. Preparar procedimento de distribuição e descrição não oficial quando aplicável. Manter publicação bloqueada somente se faltar autorização/direitos necessários; entregar build/teste local e checklist da condição faltante.
- Produzir documentação final: guia dev e jogador, arquitetura, API, protocolos, assets Blender, data pipeline, troubleshooting, runbooks, release notes, relatório QA consolidado com PASS/PARCIAL/BLOQUEADA, backlog de melhorias, status do release e limitações reais.
## Validação e conclusão
- Testes de segurança e autenticação/autorização, inputs adulterados, idempotência/reconexão, backups e restauração em ambiente isolado, migração limpa e atualização. Medir performance e carga com baseline.
- E2E produção local (ou staging autorizado) da expedição single-player, modos alternativos, save, perfil, sala, coop, reconexão e ranking. Confirmar ausência de erros críticos, evidências de testes/screenshot e resultados por requisito.
- **Critério de aceite.** versão técnica jogável e reproduzível local e em ambiente online autorizado, requisitos consolidados e QA honesto. Se alguma feature essencial falha, corrigir e repetir testes; se publicação não está autorizada, não simular que foi publicada.

## Entrega e continuidade

Registre em `docs/specifications/p46/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
