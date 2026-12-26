# P100 — Animações, timing e representação de golpes

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P99,P90C  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Melhorar como os golpes são executados e percebidos; sincronizar movimento, direção, impactos e cooldown.

## Implementação da fase
- Audite state/anim sprite atlas existente (idle/walk/attack/cast/hurt/dodge/KO/capture/evolution e direções disponíveis) com anchor por frame, perfis terrestre/aéreo/aquático e formas. Recursos somente fornecidos/autorizados; sem recriar frames protegidos. Resolver errata de pivots/metadados, não deformar sprites para compensar grounding. Onde animação não existe, use feedback original discreto compatível e não prometer cobertura não obtida.
- Estabelecer ActionStateMachine no core (idle/moving/windup/execute/recovery/dodge/stunned/KO/interacting e transições válidas), attack window, cast cancel, move lock/slow, direction lock rules e animation hints baseados em tick/clock. Anim renderer mapeia para frames/duração e troca facing coerente; interpolation de posição e sombra estáveis, sem "snap"/flutuação. Reuse P90C esquiva e P90A executor.
- Fixar timing de melee hit shape/sweep, projectile spawn socket (mouth/hand/body quando metadata disponível) e trajetória, beam/cast endpoints, cone/area, impacts; validar facing/mouse, auto e targets grandes/pequenos. Telegráfico real, VFX P99 e hit feedback (micro recoil/hitstop cosmético local, shake reduzível, números/ícones com rate limit) sem congelar o servidor ou alterar dano/cooldown.
- Ajustar feel de movimento, input buffer/rate e cancel windows legítimos, distinguir attack basic/técnicas/AI. Evite spam de animação reiniciando frame, ataque executado sem orient/impact, casting durante menu, cursores e cooldown desatualizados. Server event dedup, prediction visual e correction sem double-hit.
- Criar matriz anim por species/form/locomoção/direção/move ativo, lab slow/replay e event timeline; revisar sprites de formas após evolução, companheiros e criaturas grandes e pequenas. Atualizar regras de grounding e efeitos.

## Testes específicos e evidências
- Unit/tick transition/interrupt/cooldown/hit/recovery, repeated input/mode/pause, KO/clone/reconnect. Validator anchor/anim IDs e missing required.
- E2E sequência moving→auto básico→técnica→esquiva→hit→troca/KO, vídeo/frames em direções e perfis, HP/impact time dentro tolerância documentada; comparação antes/depois. Stress horda e coop sync.

## Critério de aceite
Golpes executados com timing, direção, impacto e recuperação satisfatórios, sem desync, sprite seco, teleporte ou falha de grounding.

## Entregas e continuidade
Atualize SPEC de P100 (docs/specifications/p100/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
