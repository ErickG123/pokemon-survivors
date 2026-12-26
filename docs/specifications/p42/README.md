# P42 — Salas públicas, privadas e lobby online

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P42-SALAS-LOBBY-CONVITES-MATCHMAKING.md)

## Objetivo

Disponibilizar criação/entrada de salas, preparação em grupo e fluxo de início de partida cooperativa com controles de acesso.

## Resultado local

Estado **PARCIAL**. Salas públicas e privadas, prontidão e entrada por código.

## Continuidade

Matchmaking ampliado pendente.

## Escopo solicitado

- Definir RoomState e membership: ID/código, público/privado, capacidade 2–4, líder, participantes, versão do catálogo, região/contrato/modo/dificuldade, prontidão e estado de início.
- Implementar criar sala, entrar por código/seleção pública, listar com filtros básicos, sair, trocar líder quando necessário, expulsão conforme regras e início coordenado em contexto autorizado. Proteja códigos, presença e convites contra enumeração/abuso.
- Criar UI de lobby própria de jogo com previews animados e estado de cada membro, seleção de missão/equipe permitida, ready/unready, erro de versão, sala cheia e feedback de conexão.
- Validar membership em comandos/entrada de sessão, gerenciar cancelamento, cleanup de salas vazias, timeout e estado da sala durante transição, sem vazar sessão privada em lista pública.
- Se chat básico for parte da especificação, implemente texto limitado, sanitização, rate limit, mute/report e política de retenção. Evite expor dados pessoais; chat pode ser omitido se design não o incluir.

## Critérios originais

- Testes concorrentes de join, código inválido, sala cheia, permissão de líder, ready, start uma vez, kick/leave, cleanup e acesso a sala privada.
- E2E dois contextos Playwright criam sala, entram, selecionam/confirmam, iniciam sessão e voltam ao lobby; testar terceiro cliente não autorizado.
- **Critério de aceite.** fluxo de sala funcional em clientes reais de desenvolvimento, prontidão e transição consistentes, privacidade e autorização validadas.
