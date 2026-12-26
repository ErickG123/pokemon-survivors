# E04 — Arena, novos desafios e funcionalidades sociais opcionais

**Pré-requisitos** · P46

**Estado** · Expansão opcional, executar somente quando fizer parte do escopo aprovado.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Avaliar e expandir modos pós-release com identidade própria. Trata-se de uma fase opcional sujeita às decisões de produto registradas, sem introduzir MMO obrigatório.
## Implementação da fase
- Elaborar regras de Arena e competição (PvE cooperativo/solo e PvP somente se aprovado), mapas originais, matchmaking local/online, elegibilidade, balanceamento específico e objetivo claro. Não misturar atributos permanentes que prejudiquem justiça sem regra explícita.
- Expandir eventos rotativos e desafios temáticos usando contratos e seeds versionadas, conteúdo autorizado e recompensa in-game. Sem monetização ou loot boxes pagas.
- Avaliar social leve: lista de amigos, convite, presença e perfis, se existir demanda real. Projetar privacidade, bloqueio, moderação, rate limit e retenção; minimizar dados e não enviar mensagens externas.
- Implementar o escopo aprovado com servidor autoritativo, telemetria e testes reais; preservar modo local e coop. Se PvP não for aprovado, manter foco em arena PvE/eventos planejados.
## Validação e conclusão
- E2E modo completo e fluxo social quando implementado, testes multi-clientes de autorização, abuse limits, pontuação, balanceamento e quedas de rede.
- **Critério de aceite.** Exige cada recurso opcional realmente funcional e avaliado, sem prejudicar segurança, performance ou qualidade do núcleo.

## Entrega e continuidade

Registre em `docs/specifications/e04/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
