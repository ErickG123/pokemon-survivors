# P90A — Hotfix obrigatório — combate básico automático e manual funcional

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P90  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Garantir uma ação de combate observável já na primeira expedição. Resolver ausência de autoataque sem transformar todas as técnicas em spam automático.

## Implementação da fase
- Reproduza no browser o problema com configuração atual; trace input/key mouse, selector de alvo, entidade/role, mode, cooldown, AttackIntent/handler, evento de dano, renderer e HUD. Distinga auto desativado/não implementado de alvo inválido, alcance errado, cooldown travado, tick não rodando, hit sem VFX ou evento perdido. Adicione logs/inspector dev/test com IDs, motivo de rejeição e transições, sem habilitar em produção.
- Implemente/repare AutoAttackController/sistema equivalente no core ou servidor autoritativo, reaproveitando o mesmo executor do ataque manual. Proposta: ataque básico automático padrão em expedição/Survivors quando permitido; toggle persistido, indicação clara; manual quando desabilitado. Ataque básico separado de habilidades equipadas; teclas reais/remapeáveis, habilidade ativa manual e auto-cast opcional por slot apenas quando configurado e permitido. Use decisão por tick/scheduler real, não simulate click em DOM.
- Selecione alvo hostil válido em alcance e LOS, prioridade explícita (target selecionado ou ameaça/distância/ID), hysteresis para evitar flicker. Se não houver alvo, não gastar cooldown. Não auto perseguir fora de safe zone nem atacar NPC/aliado/capturado; não atacar durante menus/loading/pause local/derrota/diálogo. AI e assistências compartilham validação; manual pode mirar no mouse/clicar/atalho real, prioridade clara e sem double-cast no mesmo tick.
- Ataque segue estado windup→hit/projétil→recovery e custo/cooldown, com timing em ticks; dano só quando hit real validado. Retomar após interrupção, trocar ativo preservando cooldown por membro. Proteger captura do autoataque conforme P90B (suspensão do alvo sob tentativa explícita, sem imunidade ilimitada). Evitar duplicação ao reconectar, seq/ack e servidor dono; local offline mesmo core.
- HUD indica modo auto/manual, alvo válido/elegível, ataque/cooldown, feedback hit/erro e controles atualizados. Ajuste tutorial básico/hints e configurações; VFX original mínimo visível, som autorizado se existente, não esperar P99 para funcionar. Preserve identidade e viewport.

## Testes específicos e evidências
- Teste unit/property: target/range/LOS/cooldown, auto OFF, no target, pause, ally, stun, manual priority, swap, seed/tick, invalid cmd, não atacar capturado.
- Playwright real: entrar run, mover até alvo válido, não pressionar botão ataque e verificar evento/HP alterado e anim/FX; desligar auto e aguardar janela observável sem hit; atacar manualmente e confirmar hit; testar habilidade ativa e cooldown. Screenshot/trace antes/depois. Alvo longe e parede não recebe dano. Não alterar estado para simular auto.
- Coop 2 clientes com servidor/QA DB, verificar gameplay/snapshot, comandos duplicados/reconnect, regressão captura e extração. Compare performance da busca de alvo; não O(N²) sem necessidade.

## Critério de aceite
Ataque automático e manual funcionam na prática, usuário consegue combater desde primeira expedição; auto desativável e sem double-cast, indicador e animação visível, resultado real.

## Entregas e continuidade
Atualize SPEC de P90A (docs/specifications/p90a/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
