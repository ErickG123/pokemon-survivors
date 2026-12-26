# P43 — Cooperativo de expedições para 2–4 jogadores

**Pré-requisitos** · P42,P41

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Implementar expedição multiplayer completa, usando as regras fundamentais do modo local com adaptações explícitas para coop.
## Implementação da fase
- Definir escala de equipe global, quantidade de Pokémon por jogador e regras de aliados, colisão entre jogadores, regras de XP, escolha individual/coletiva, loot, captura, revival, morte e extração. Limitar carga e conflitos conforme benchmark e documentar.
- Implementar controle de cada jogador autorizado, atualização de input e estado, companheiros conforme capacidade, IA e diretor de ameaça escalados por grupo. Garantir que um jogador não controle criatura alheia.
- Criar regras de objetivo compartilhado, progresso, combate, interação com POI, captura sem disputa duplicada, itens individuais/compartilhados e recompensa calculada pelo servidor. Level-up de um jogador não congela a sessão inteira.
- Implementar revival/derrota e saída individual/grupo conforme design, tratamento de abandono, transição em conjunto e retorno ao lobby. Feedback visual para posições, saúde, status e objetivos de aliados.
- Integrar ledger transacional por participante e histórico, experiência em duas ou mais instâncias do navegador. Preparar logs/replay de bugs e estado de reconexão para P44.
## Validação e conclusão
- Testes de regras por tamanho de grupo 2–4, dano, loot, captura concorrente, nível, revival, extração, derrota e recompensas únicas. Validar pessoa desconectada/abandono conforme política.
- Playwright multi-contexto executa uma expedição completa real com 2 jogadores e stress/fixtures 3–4, verificando estado servidor, interface, captura/extração e progresso online. Registrar limites observados.
- **Critério de aceite.** coop jogável ponta a ponta com progressão autoritativa, sem efeito colateral no single-player.

## Entrega e continuidade

Registre em `docs/specifications/p43/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
