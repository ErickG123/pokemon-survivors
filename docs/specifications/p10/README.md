# P10 — Equipe e companheiros com troca de controle

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P10-EQUIPE-COMPANHEIROS-TROCA.md)

## Objetivo

Implementar o diferencial de uma equipe de até três Pokémon ativos na expedição, com controle direto de um membro e IA previsível para os outros.

## Resultado local

Estado **PARCIAL**. Equipe até três, troca e formação; teste de movimento.

## Continuidade

Revisão longa de seguidores em obstáculos pendente.

## Escopo solicitado

- Definir roster, slots, membro controlado, vida/status/habilidades/cooldowns por membro e experiência de equipe. Onboarding começa com 1, conteúdo libera 2–3 conforme progresso.
- Implementar comandos de troca Q/E ou equivalentes, validação de membro disponível, cooldown configurável e feedback. Cada criatura preserva posição, estado, cooldowns e status; não clonar entidade nem trocar teletransportando sem regra explícita.
- Criar IA de parceiros: seguir formação, proteger, focar alvo, recuar e responder a comando simples. Definir alcance, perseguição e retorno, evitando bloquear jogador/rotas. Alternância controle/IA deve manter comandos consistentes.
- Implementar membros derrotados, indisponibilidade e recuperação conforme contrato. Definir derrota de equipe quando nenhum membro utilizável resta. HUD provisório mostra membro selecionável, status e disponibilidade.
- Integrar ataques, capturas futuras, seleção e perfis de dados. Documentar coop futuro: equipe do jogador e equipe multiplayer são conceitos separados.

## Critérios originais

- Unitários de slots, troca, cooldown, membro derrotado, comandos, preservação de estado e derrota total. Testar IA seguindo/atacando/recuperando rota.
- E2E seleciona e alterna 2–3 membros em combate, verifica estado preservado, parceiro atingido, derrota e resultado. Stress de múltiplas equipes/atores e screenshots de legibilidade.
- **Critério de aceite.** troca com controle responsivo, parceiros úteis, estado por membro correto, nenhuma duplicação ou troca inválida.
