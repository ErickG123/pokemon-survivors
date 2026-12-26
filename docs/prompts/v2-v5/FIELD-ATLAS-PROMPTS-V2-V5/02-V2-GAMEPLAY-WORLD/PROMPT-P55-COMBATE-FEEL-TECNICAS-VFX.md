# P55 — Combate, habilidades, feedback e partículas

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P54A  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Melhorar a experiência de ataque, opções de técnicas e legibilidade sem alterar regras por efeito visual.

## Implementação da fase
- Audite técnicas disponíveis por membro, slots/hotkeys e cooldowns, alcance/mira, hitboxes e eventos de dano. Corrija opções de ataque invisíveis, falta de feedback, ações inválidas e seleção de alvo. Regra de input remapeável, ataques manuais/auto conforme config, esquiva e swap.
- Arquetipos data-driven de golpe, projétil, cone, área, feixe, mobilidade, suporte/defesa existentes; sincronia preparação→hit→status→recuperação com simulação dona. VFX próprios/autorizados, emissor/trajetória/impacto, telegráfico claro, pouca obstrução, som original/autorizado e hit feedback. Não copiar efeitos de outro jogo.
- Revise status/elementos, resistência/imunidade, knockback/interrupt/cooldown, coop ordering e dicas in-game; tabela de balanceamento separada de dados canônicos. Redução de flashes, tremor e partículas; qualidade pode degradar cosmético, nunca dano/telegráfico.
- Adicione laboratório de ataques com species/move/target/seed e frame capture, métricas de dano e partículas. Pool/lifecycle, evitar alocação e React renders por tick; use budget medido.

## Validação específica
- Unit/property de dano, cooldown, status, imunidades/combos, target e autoridade; replay e integração real com HUD.
- Vídeo/screenshots de técnicas representativas, acerto visual alinhado ao evento, input e feedback na partida, benchmark pesado, coop sem efeitos duplicados.

## Critério de aceite
Combate responsivo e compreensível, opções reais de habilidade, VFX sincronizado e código sustentável.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p55/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
