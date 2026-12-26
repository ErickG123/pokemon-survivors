# P90B — Hotfix obrigatório — captura end-to-end

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P90A  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Tornar a captura efetivamente utilizável e compreensível, do alvo à coleção persistente.

## Implementação da fase
- Reproduza problema em perfil novo e existente, com espécie comum elegível, item real e alvo enfraquecido. Confirme tecla/interaction context, range/LOS, status/HP, capture flags (inclusive P54A), item selecionado/quantidade, handler, intento/estado, RNG, evento de resultado, despawn, reward/ledger e UI. Distinguir rejeição válida, chance de falha, ação inexistente e persistência. Explique motivo no HUD em vez de falhar silenciosamente.
- Reuse CaptureIntent e state machine core/application; valida ator ativo e alvo hostil capturável/vivo, região/modo/encounterPolicy, alcance, LOS, item e cooldown. Defina condições com parâmetros próprios e chance bounded, RNG seeded no core/servidor. Rejeição inválida não consome; tentativa válida consome/reserva uma vez, falha/exito/fuga explícitos. Validação atômica de posse e alvo, race concorrente, duplicate seq e reconexão. Não confiar em chance, HP ou item do cliente.
- Ajuste interação contextual (seleção/slot item, alvo destacado, prompt remapeado, indicador saúde/condição), tooltip de motivo, confirmação de sucesso/falha/consumo, transição clara. Suspender ataque automático contra alvo durante tentativa autorizada/aim por tempo limitado conforme política, preservar ações de outros alvos/ameaça, não permitir invulnerabilidade/vantagem infinita. Cancelamento antes/depois commit com regra de item/cooldown clara.
- Execute animação/efeito original de tentativa/impacto/resultado no renderer com evento único; sem depender da animação para calcular captura. Sucesso remove/cessa IA do alvo e bloqueia duplicata, resultado pendente no RunSession/satchel; consolidar só conforme resultado do modo (extração válida), falha de DB/retry reprocessa sem duplicar ou perder. Derrota/abandono e treino seguem política transparente.
- Integre inventário atual (P103A refina depois), Pokédex/coleção, Roster e tutorial/Manual; confirmar novo Pokémon aparece após resultado/reload, selecionar membro se elegível. Lendários/míticos não entram pool comum e captura exclusiva apenas condição explícita. Preserve capturas existentes e saves.

## Testes específicos e evidências
- Unit/property de chance/seed/caps, condição inválida, item insuficiente, out range, alvo já derrotado/capturado, auto interaction, cancel, success/fail, no NaN, mode rules. Testes de transação/ledger, disputa alvo simultânea e retry.
- Playwright do jogo real: capturar espécie comum com regra/seed de teste controlada sem chamar vitória direta, verificar item diminuído e animação/estado, tentativa falha e feedback, extração→coleção→reload, derrota não concede indevido. Verificar fluxo como jogador e screenshots/trace.
- Coop DB real dois jogadores concorrentes, disconnect durante tentativa/resultado, consistência em servidor/ambos clientes, não duplicar cobrança/captura. Regressão ataque automático, coleta/reward.

## Critério de aceite
Captura funciona de ponta a ponta, com feedback claro, consumo correto e persistência real; não apenas botão ou mock.

## Entregas e continuidade
Atualize SPEC de P90B (docs/specifications/p90b/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
