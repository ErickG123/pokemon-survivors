# P07 — Combate, habilidades e resolução de dano

**Pré-requisitos** · P05,P06

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Implementar combate responsivo e data-driven com entrada manual, autoataque básico opcional e técnicas equipadas. Garantir acertos validados pela simulação.
## Implementação da fase
- Definir CombatSystem: ataque, preparo, lançamento, colisão/hit, dano, status, recuperação, cooldown, custo e cancelamentos. Vínculo a entidade, alvo, facção, posição e eventos. Resolução no core e independência de FPS.
- Criar arquetipos de projétil, melee, área, cone, feixe, investida, cadeia e suporte como configurações reutilizáveis. Começar com conjunto piloto testado (ataques de fogo, água e planta disponíveis para iniciais validados) e ampliar cobertura por dados. Mapear movimentos canônicos sem atribuir efeitos inventados à fonte.
- Implementar mira, alcance, alvo válido, hitboxes determinísticas, friendly fire conforme regra, imunidade e limites de multi-hit, aplicação de dano. Esquiva com cooldown/stamina configurável e regras de invulnerabilidade justificadas.
- Criar HUD funcional mínimo de HP, técnicas, cooldown e alvo, preview de alcance e adversário de treino. Usar eventos reais de execução/dano para disparar animação e VFX futura.
- Registrar parâmetros de balanceamento, contratos de tipos e fluxos de cancelamento/interrupção. Reutilizar dados do catálogo com overrides explícitos.
## Validação e conclusão
- Unitários de preparação, cooldown, alvos inválidos, dano, multi-hit, esquiva, cancelamento, range, colisão de projétil e término da técnica.
- Integração em cenário com player e alvos: clicar/pressionar técnica, observar lançamento, acerto, perda de HP e recarga. Testar modo auto básico, sem aplicar dano fora da hitbox. E2E e logs de eventos.
- **Critério de aceite.** técnicas ativas distintas, ataques visíveis no mínimo funcional, comandos e dano coerentes. P08 finaliza VFX/impacto, P09 integra hordas em partida de teste.

## Entrega e continuidade

Registre em `docs/specifications/p07/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
