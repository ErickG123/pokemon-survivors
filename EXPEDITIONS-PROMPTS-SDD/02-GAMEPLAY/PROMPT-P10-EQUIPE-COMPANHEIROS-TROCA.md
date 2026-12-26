# P10 — Equipe e companheiros com troca de controle

**Pré-requisitos** · P09

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Implementar o diferencial de uma equipe de até três Pokémon ativos na expedição, com controle direto de um membro e IA previsível para os outros.
## Implementação da fase
- Definir roster, slots, membro controlado, vida/status/habilidades/cooldowns por membro e experiência de equipe. Onboarding começa com 1, conteúdo libera 2–3 conforme progresso.
- Implementar comandos de troca Q/E ou equivalentes, validação de membro disponível, cooldown configurável e feedback. Cada criatura preserva posição, estado, cooldowns e status; não clonar entidade nem trocar teletransportando sem regra explícita.
- Criar IA de parceiros: seguir formação, proteger, focar alvo, recuar e responder a comando simples. Definir alcance, perseguição e retorno, evitando bloquear jogador/rotas. Alternância controle/IA deve manter comandos consistentes.
- Implementar membros derrotados, indisponibilidade e recuperação conforme contrato. Definir derrota de equipe quando nenhum membro utilizável resta. HUD provisório mostra membro selecionável, status e disponibilidade.
- Integrar ataques, capturas futuras, seleção e perfis de dados. Documentar coop futuro: equipe do jogador e equipe multiplayer são conceitos separados.
## Validação e conclusão
- Unitários de slots, troca, cooldown, membro derrotado, comandos, preservação de estado e derrota total. Testar IA seguindo/atacando/recuperando rota.
- E2E seleciona e alterna 2–3 membros em combate, verifica estado preservado, parceiro atingido, derrota e resultado. Stress de múltiplas equipes/atores e screenshots de legibilidade.
- **Critério de aceite.** troca com controle responsivo, parceiros úteis, estado por membro correto, nenhuma duplicação ou troca inválida.

## Entrega e continuidade

Registre em `docs/specifications/p10/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
