# P40 — Autenticação, perfis e progresso online

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P40-AUTENTICACAO-PERFIS-CLOUD.md)

## Objetivo

Criar fluxo seguro de conta e perfil, persistência online e separação explícita entre experiência convidado/local e jogador autenticado.

## Resultado local

Estado **PARCIAL**. Conta, sessão por cookie e perfis separados.

## Continuidade

Recuperação de conta e auditoria ampliada pendentes.

## Escopo solicitado

- Escolher mecanismo de identidade e sessão adequado ao projeto (por exemplo conta local, hash de senha com algoritmo moderno suportado e sessões seguras). Registrar decisão e riscos. Evitar coleta desnecessária de dados pessoais.
- Implementar criar conta/entrar/sair, validação, sessão expirada, revogação/logout, mensagens seguras, proteção de força bruta, armazenamento seguro de credenciais e cookies/token conforme arquitetura, CSRF quando aplicável.
- Implementar perfil público mínimo quando necessário (apelido, avatar permitido, progresso/ranking opt-in conforme design) e recursos privados da própria conta. Validação e autorização por sujeito, evitar IDOR.
- Conectar app com estados convidado/local, login, perfil, sincronização verificada, erro de rede e desconexão. Separar política de import offline e online. Não afirmar sincronização de resultados locais como verificação.
- Definir privacidade, retenção e exclusão/exportação apropriadas, sem publicar nem enviar emails externos sem autorização. Ambiente de testes isolado com contas fictícias e segredos via env.

## Critérios originais

- Testes de credencial válida/inválida, sessão expirada/revogada, logout, rate limit, erros e tentativa de acesso ao perfil alheio; verificar respostas/logs sem senhas/tokens.
- Testar integração API+PostgreSQL e E2E login/logout/reload, troca de perfis, sincronização e modo local funcional sem conta.
- **Critério de aceite.** identidade segura no desenvolvimento, autorização aplicada a recursos privados, perfil online persistente e modo local preservado.
