# P40 — Autenticação, perfis e progresso online

**Pré-requisitos** · P39

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar fluxo seguro de conta e perfil, persistência online e separação explícita entre experiência convidado/local e jogador autenticado.
## Implementação da fase
- Escolher mecanismo de identidade e sessão adequado ao projeto (por exemplo conta local, hash de senha com algoritmo moderno suportado e sessões seguras). Registrar decisão e riscos. Evitar coleta desnecessária de dados pessoais.
- Implementar criar conta/entrar/sair, validação, sessão expirada, revogação/logout, mensagens seguras, proteção de força bruta, armazenamento seguro de credenciais e cookies/token conforme arquitetura, CSRF quando aplicável.
- Implementar perfil público mínimo quando necessário (apelido, avatar permitido, progresso/ranking opt-in conforme design) e recursos privados da própria conta. Validação e autorização por sujeito, evitar IDOR.
- Conectar app com estados convidado/local, login, perfil, sincronização verificada, erro de rede e desconexão. Separar política de import offline e online. Não afirmar sincronização de resultados locais como verificação.
- Definir privacidade, retenção e exclusão/exportação apropriadas, sem publicar nem enviar emails externos sem autorização. Ambiente de testes isolado com contas fictícias e segredos via env.
## Validação e conclusão
- Testes de credencial válida/inválida, sessão expirada/revogada, logout, rate limit, erros e tentativa de acesso ao perfil alheio; verificar respostas/logs sem senhas/tokens.
- Testar integração API+PostgreSQL e E2E login/logout/reload, troca de perfis, sincronização e modo local funcional sem conta.
- **Critério de aceite.** identidade segura no desenvolvimento, autorização aplicada a recursos privados, perfil online persistente e modo local preservado.

## Entrega e continuidade

Registre em `docs/specifications/p40/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
