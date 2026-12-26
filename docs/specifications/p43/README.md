# P43 — Cooperativo de expedições para 2–4 jogadores

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P43-COOP-ONLINE-2-4-JOGADORES.md)

## Objetivo

Implementar expedição multiplayer completa, usando as regras fundamentais do modo local com adaptações explícitas para coop.

## Resultado local

Estado **PARCIAL**. Extração cooperativa com dois clientes e reconexão concluída em qa:coop.

## Continuidade

Quatro clientes e sessões prolongadas ainda não testados.

## Escopo solicitado

- Definir escala de equipe global, quantidade de Pokémon por jogador e regras de aliados, colisão entre jogadores, regras de XP, escolha individual/coletiva, loot, captura, revival, morte e extração. Limitar carga e conflitos conforme benchmark e documentar.
- Implementar controle de cada jogador autorizado, atualização de input e estado, companheiros conforme capacidade, IA e diretor de ameaça escalados por grupo. Garantir que um jogador não controle criatura alheia.
- Criar regras de objetivo compartilhado, progresso, combate, interação com POI, captura sem disputa duplicada, itens individuais/compartilhados e recompensa calculada pelo servidor. Level-up de um jogador não congela a sessão inteira.
- Implementar revival/derrota e saída individual/grupo conforme design, tratamento de abandono, transição em conjunto e retorno ao lobby. Feedback visual para posições, saúde, status e objetivos de aliados.
- Integrar ledger transacional por participante e histórico, experiência em duas ou mais instâncias do navegador. Preparar logs/replay de bugs e estado de reconexão para P44.

## Critérios originais

- Testes de regras por tamanho de grupo 2–4, dano, loot, captura concorrente, nível, revival, extração, derrota e recompensas únicas. Validar pessoa desconectada/abandono conforme política.
- Playwright multi-contexto executa uma expedição completa real com 2 jogadores e stress/fixtures 3–4, verificando estado servidor, interface, captura/extração e progresso online. Registrar limites observados.
- **Critério de aceite.** coop jogável ponta a ponta com progressão autoritativa, sem efeito colateral no single-player.
