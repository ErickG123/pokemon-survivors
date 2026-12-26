# P109 — Bases de pesquisa, serviços, NPCs e evolução do hub

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P108,P106B,P103C  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Transformar bases/cidades em locais úteis e vivos, conectando a preparação à campanha e expedições.

## Implementação da fase
- Audite cada hub/cidade/interior e serviços reais existentes, acessos, NPC/quest state, mapa e travel. Use kit P106B para redesign apenas de áreas fracas: praça e caminhos, centro de recuperação, laboratório, loja, treinamento/reaprendizado, depósito/bolsa quando suportado, portais/contratos, NPCs recorrentes. Arquitetura/layout original, sinalização/escala/anchor/collider/nav e câmera clara; sem construção copiada.
- Integre serviços reais por casos de uso: recuperar HP conforme economia/tempo, comprar/vender, equipar/gerenciar bolsa, aprender/reaprender/trocar move, evolução com preview, treino seguro, manual/achievements/research, equipe/contrato. Não criar botão indisponível sem motivo explícito ou interior vazio por estética. Contexto seguro e cost/eligibility/return point. Exiba ações no mapa e desbloqueios.
- Progressão da base (quando útil): upgrades autorais/desbloqueio de serviço por capítulo/pesquisa/reputação, visual de novas instalações/módulos Blender e funcionalidade correspondente, custo/precondição/reward com ledger idempotente. Sem bloquear caminho principal por grind e sem construção manual obrigatória. Reputação/treino/amizade avançam por fatos reais; preservar perfil migrado.
- Ambientar NPC/idle/companheiros e, se suportado, dia/noite/clima sem afetar safe rules indevidamente. Portal/interior e transições com loading leve, câmera, focus/input; retornar da expedição ao checkpoint seguro, HUD compacto. NPC diálogo/serviço real e erro claro; coop respeita estado individual e segurança.
- Revisar fluxo hub→preparação→run→resultado→hub, usar mapa/journal/Mini Wiki, serviços acessíveis ao novo jogador, no forced scrolling. Reuse UI components e state owners; update docs de content authoring e skills.

## Testes específicos e evidências
- Unit/service unlock, purchase/heal/training/move/evo/gear/reputation/upgrade policy, race/retry/idempotence, graph/portal/checkpoint/nav/assets.
- Playwright caminhar em cada hub/serviço representativo, interagir/usar loja/bolsa/treinar/evoluir, trocar region/portal, iniciar e voltar missão, save/reload, screenshots before/after e performance. Coop service state e invalid actions.

## Critério de aceite
Bases realmente úteis, com construções funcionais e variados serviços integrados, progressão e ambiente vivo sem softlock.

## Entregas e continuidade
Atualize SPEC de P109 (docs/specifications/p109/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
