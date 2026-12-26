# P07 — Combate, habilidades e resolução de dano

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P07-COMBATE-HABILIDADES-ARQUETIPOS.md)

## Objetivo

Implementar combate responsivo e data-driven com entrada manual, autoataque básico opcional e técnicas equipadas. Garantir acertos validados pela simulação.

## Resultado local

Estado **PARCIAL**. Ataques e técnicas por dados; testes de core.

## Continuidade

Arquétipos e balanceamento ampliado pendentes.

## Escopo solicitado

- Definir CombatSystem: ataque, preparo, lançamento, colisão/hit, dano, status, recuperação, cooldown, custo e cancelamentos. Vínculo a entidade, alvo, facção, posição e eventos. Resolução no core e independência de FPS.
- Criar arquetipos de projétil, melee, área, cone, feixe, investida, cadeia e suporte como configurações reutilizáveis. Começar com conjunto piloto testado (ataques de fogo, água e planta disponíveis para iniciais validados) e ampliar cobertura por dados. Mapear movimentos canônicos sem atribuir efeitos inventados à fonte.
- Implementar mira, alcance, alvo válido, hitboxes determinísticas, friendly fire conforme regra, imunidade e limites de multi-hit, aplicação de dano. Esquiva com cooldown/stamina configurável e regras de invulnerabilidade justificadas.
- Criar HUD funcional mínimo de HP, técnicas, cooldown e alvo, preview de alcance e adversário de treino. Usar eventos reais de execução/dano para disparar animação e VFX futura.
- Registrar parâmetros de balanceamento, contratos de tipos e fluxos de cancelamento/interrupção. Reutilizar dados do catálogo com overrides explícitos.

## Critérios originais

- Unitários de preparação, cooldown, alvos inválidos, dano, multi-hit, esquiva, cancelamento, range, colisão de projétil e término da técnica.
- Integração em cenário com player e alvos: clicar/pressionar técnica, observar lançamento, acerto, perda de HP e recarga. Testar modo auto básico, sem aplicar dano fora da hitbox. E2E e logs de eventos.
- **Critério de aceite.** técnicas ativas distintas, ataques visíveis no mínimo funcional, comandos e dano coerentes. P08 finaliza VFX/impacto, P09 integra hordas em partida de teste.
