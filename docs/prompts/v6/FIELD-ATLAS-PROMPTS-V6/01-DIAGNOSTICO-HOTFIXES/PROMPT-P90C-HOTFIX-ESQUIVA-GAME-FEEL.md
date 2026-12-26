# P90C — Hotfix obrigatório — esquiva, movimento, animação e VFX

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P90A,P90B  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Substituir esquiva seca por movimento responsivo, visualmente distinto e com proteção/cooldown coerentes.

## Implementação da fase
- Reproduza input real em terreno plano, rampas, árvores/rochas, bordas e perigo inimigo. Trace ActionInput remapeado, state, direção, deslocamento, collider, duração, stamina/cooldown e anim-event; identifique ausência de movimento, teleporte, sprite idle, perda de controle, i-frame incorreto ou efeito ausente.
- Implemente DodgeIntent→start→dash/movement curve→protection window (se aprovada)→recovery→idle. Direção por input, aim/facing fallback explícito; distância/velocidade/duração bounded, swept collision/continuous collision, altura de apoio durante avanço, stop/slide diante de sólido, cliffs/água respeitam locomoção. Evitar atravessar props, passar parede ou cair em mapa inválido. Proteção apenas durante janela declarada, hazards não esquiváveis sinalizados; cooldown/stamina no core e servidor.
- Integrar interrupt/cancel com windup, status, capture e swap, custo/cooldown aplicado em momento definido, sem reset ao evoluir/trocar. Core autoritativo, predictor visual suave em coop e resync, sem teleporte cliente ou exploit de comando repetido.
- Anim visual direcional compatível com sprite existente autorizado (pose/incremento de movimento e frames disponíveis, sem redesenhar asset protegido). Trail/poeira/partículas originais de curta duração, afterimage discreto se permitido e legível, camera feedback sutil, sombra de contato/ground e landing. Perfis terrestre, aéreo, aquático distintos. Reduced motion desliga shake/trails mas mantém reconhecimento e telegráfico; evitar flashes intensos.
- HUD cooldown/rejeição e tutorial de esquiva em cenário controlado. Valores iniciais como hipótese em contrato, ajustar via comparação de feel, timings e latência, sem copiar jogo existente. Execute expedição real com auto/captura/esquiva, conclua e retome.

## Testes específicos e evidências
- Unit/tick: direção, cooldown, lock, janela de dano, stun/interrupt, collision sweep, recuperação, input held sem abuso, swap, pause local, coop authority.
- E2E realizar esquiva para várias direções/sem movimento anterior, obstáculo e perigo tunado, conferir deslocamento, animação/FX, alvo não atravessado, HP conforme janela e cooldown; vídeos/frames antes/depois, inspeção real e performance.
- Coop reconnect durante dash e latência se disponível; full hotfix run com ataque automático/manual, captura e esquiva no loop natural até extração e reload. Atualize gates AUTO/CAPTURE/DODGE.

## Critério de aceite
Esquiva agradável e legível em gameplay real, sem animação seca ou atravessar sólidos; 3 hotfixes comprovados no ciclo jogável.

## Entregas e continuidade
Atualize SPEC de P90C (docs/specifications/p90c/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
