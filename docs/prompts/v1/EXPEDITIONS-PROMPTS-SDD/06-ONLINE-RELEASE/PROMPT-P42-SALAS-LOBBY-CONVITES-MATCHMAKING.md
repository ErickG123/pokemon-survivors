# P42 — Salas públicas, privadas e lobby online

**Pré-requisitos** · P41

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Disponibilizar criação/entrada de salas, preparação em grupo e fluxo de início de partida cooperativa com controles de acesso.
## Implementação da fase
- Definir RoomState e membership: ID/código, público/privado, capacidade 2–4, líder, participantes, versão do catálogo, região/contrato/modo/dificuldade, prontidão e estado de início.
- Implementar criar sala, entrar por código/seleção pública, listar com filtros básicos, sair, trocar líder quando necessário, expulsão conforme regras e início coordenado em contexto autorizado. Proteja códigos, presença e convites contra enumeração/abuso.
- Criar UI de lobby própria de jogo com previews animados e estado de cada membro, seleção de missão/equipe permitida, ready/unready, erro de versão, sala cheia e feedback de conexão.
- Validar membership em comandos/entrada de sessão, gerenciar cancelamento, cleanup de salas vazias, timeout e estado da sala durante transição, sem vazar sessão privada em lista pública.
- Se chat básico for parte da especificação, implemente texto limitado, sanitização, rate limit, mute/report e política de retenção. Evite expor dados pessoais; chat pode ser omitido se design não o incluir.
## Validação e conclusão
- Testes concorrentes de join, código inválido, sala cheia, permissão de líder, ready, start uma vez, kick/leave, cleanup e acesso a sala privada.
- E2E dois contextos Playwright criam sala, entram, selecionam/confirmam, iniciam sessão e voltam ao lobby; testar terceiro cliente não autorizado.
- **Critério de aceite.** fluxo de sala funcional em clientes reais de desenvolvimento, prontidão e transição consistentes, privacidade e autorização validadas.

## Entrega e continuidade

Registre em `docs/specifications/p42/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
