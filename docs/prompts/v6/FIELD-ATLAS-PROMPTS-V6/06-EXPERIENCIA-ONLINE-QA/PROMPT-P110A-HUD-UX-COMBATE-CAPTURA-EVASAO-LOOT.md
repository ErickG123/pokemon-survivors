# P110A — HUD e feedback V6: combate, captura, esquiva, drops e loja

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P110,P90C,P103D  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Dar visibilidade clara às novas mecânicas durante gameplay e acabar com HUD confuso/ações escondidas.

## Implementação da fase
- Reproduza imagens e issues anteriores: painéis grandes, área superior vazia, CTA cortado e sprites minúsculos, técnica e contexto pouco claros. Diferencie canvas/camera/scene coverage e DOM; não esconder mapa vazio com painel. Use P64A/P106B, wireframe original exploração/combate/boss/coop, área central livre.
- HUD compacto status ativo/equipe, HP e nível/XP permanente vs de run (quando pertinente), status/role/passivas, minimapa expansível/objetivo recolhível, chevrons/marcadores de região e boss bar apenas quando necessário. Action bar básico/auto indicador toggle e 1–4 equipadas reais com ícones/keys/remap/cooldown/custo/locked/tooltip; manual selection/target feedback, no dummy slots. Esquiva cooldown e telegráfico legível, feedback invulnerability only real.
- Captura contextual: alvo/HP/capturável, item/qty, prompt de ação, razão bloqueada/erro, tentativa/resultado visible, auto suspend state; drop marker/rarity/modest toast, bag/hotbar qty, item cheio/rejeição, XP/loot/conquistas não spam; resultado distingue ganhos consolidados. Alertas de perigo/aliados/reconnect, suporte color+shape/texte, reduzir motion/flash.
- Revisar bolsa/loja/conquistas no contexto real de hub/pause, CTA/confirm estoque/saldo, focus, resize, keyboard; interação sem consumir input incorretamente e pause local vs coop. Tutorial dicas contextuais dismiss e Manual links. Remover branding/versão grande/debug de HUD normal, layout responsive com tokens existentes.
- Seletores read-only e commands core; event dedup e throttle/queue feedback, UI commits adequados; não DOM decidir range ou dano. Testar loading/restart/invalid/offline. Cenas reais e layout em 1280×720, 1366×768, 1920×1080, 2560×1440 e viewport suportado menor.

## Testes específicos e evidências
- Playwright movimentar/atacar auto e manual, técnica/cooldown, alvo e captura sucesso/falha item, esquiva visual, drop e bag, resultado e conquista; fluxo shop/prepare/return com CTA acessível, no clipping/scroll global, keyboard/focus.
- Screenshots e vídeo de exploração/combate horda/boss/coop/menus/pausa e estados, inspeção de legibilidade e telegráficos, world coverage/viewport e performance/10 transitions. Corrigir e revalidar baseline.

## Critério de aceite
HUD moderno e funcional com ataques, captura, esquiva e economia visíveis e compreensíveis, campo central livre e interface sem cortes.

## Entregas e continuidade
Atualize SPEC de P110A (docs/specifications/p110a/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
