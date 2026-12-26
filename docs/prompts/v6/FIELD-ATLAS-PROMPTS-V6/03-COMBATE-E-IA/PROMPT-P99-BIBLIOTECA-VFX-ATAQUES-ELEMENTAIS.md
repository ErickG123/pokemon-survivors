# P99 — Biblioteca original de efeitos de ataques e execução visual

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P98,P93  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Elevar qualidade de cada técnica e diferenciar tipos/arquetipos, com VFX sincronizados e escaláveis.

## Implementação da fase
- Audite todas as técnicas ativas: tipo/categoria, executor, trajetória/shape, timings windup/hit/recovery, anim, emissor/target, VFX/som (origem e autorização), feedback e orçamento. Liste efeitos ausentes, todos iguais, deslocados, hits sem visual, sprites cobertos e gargalos; screenshots/clipes reais. Priorize moves usados pelo tutorial/primeiras expedições.
- Defina VfxDefinition data-driven: id/type/style, cast emitter (sprite anchor/ground), trajectory (melee/projectile/beam/cone/area/chain/charge/support/defense/DoT), launch/impact/lingering, duration/tick, range/size, color/material, particles/decal/trail, telegraph, pool/lifetime/LOD/reduced motion, sound autorizado/original. MoveDef referencia executor/animation/vfx, sem mapa de IDs paralelo frágil. Use efeitos novos originais, shaders/partículas/assets próprios ou autorizados; não reconstruir efeitos de jogo existente.
- Crie famílias visuais distinguíveis para cada tipo ativo, com revisão de todos os 18 tipos se catálogo realmente usa: fogo (chama/fumaça controlada), água (jato/splash sem alterar terreno), elétrico (arco/pulso), gelo (cristal/geada), planta (folhas/vinhas), psíquico (campo/distorção), normal/luta (impacto/onda), rocha/terra (fragmentos/poeira), voador (rajada), inseto (partículas leves), veneno (névoa/bolhas), fantasma (rastro etéreo), sombrio (sombra), aço (faísca/metal), dragão (energia própria), fada (luz suave). Cores não são único sinal, formas/timing/ícones legíveis. Não anunciar técnicas sem efeitos/executor funcionais.
- Implementar efeitos de preparação→execução→trajetória/área→impacto→residual de acordo com CombatEvent e locomoção/eixos. Telegráficos inimigos e áreas claras antecipam dano real; VFX de cura/escudo e status; feedback miss/imune/crit; cosmético não altera dano. Não usar callbacks de animação/partícula para hit. Evitar explosões que escondam o jogador, flashes excessivos ou z-fighting; opção reduzir flash/shake e qualidade cosmética sem remover sinal de perigo.
- Pool de emissores/projéteis visual/decals, batch/material reuse, cap por frame/actor e relevância, limpeza ao trocar mapa/despawn/KO, event dedup por ID e reconnect. Renderer e UI não atualizam React por partícula/tick. Meça frame/drawcalls e gargalos reais em combinação com hordas.
- Lab VFX/Move Preview: seleção move, tipo, target, seed, câmera/direção, play/pause/timing debug, sobreposição hitbox/telegraph no dev, captura frame/clip e orçamento. Modele presets/manifest, ferramentas de validação e galeria; documentar famílias e como criar novo move. Sons somente originais/autorizados.

## Testes específicos e evidências
- Validator todos moves ativos referenciam executor/anim/VFX definidos, timing/shape/metadata; unit/event dedup/lifecycle/quality, reduced effects. Testes representativos por arquétipo e tipo ativo, não só preview estático.
- Playwright treino e expedição real: básico, projétil, melee, área, beam, status, cura/escudo; capture sequência do cast→hit→residual e comparar evento HP/cooldown, direção/altura, telegraph. Rever screenshots/clipes e corrigir. Teste clima/terreno água/cliffs e boss/horda, GPU/benchmark comparável.

## Critério de aceite
Ataques visualmente variados, com feedback convincente e sincronia real, efeitos originais legíveis e orçamento estável.

## Entregas e continuidade
Atualize SPEC de P99 (docs/specifications/p99/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
