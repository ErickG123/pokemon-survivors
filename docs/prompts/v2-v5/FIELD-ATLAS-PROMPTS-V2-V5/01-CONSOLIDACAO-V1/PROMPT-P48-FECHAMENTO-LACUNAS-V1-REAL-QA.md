# P48 — Regressão V1: quatro jogadores, GPU real e revisão visual

**Marco:** V1.1 · Consolidação  
**Dependências:** P47  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Reproduzir, corrigir e fechar os requisitos de QA explicitamente pendentes do relato atual.

## Implementação da fase
- Conserte primeiro bugs bloqueadores do fluxo V1; testes de caracterização antes de mudanças. Use servidor PostgreSQL de teste isolado, perfis reais de QA, driver multi-contexto, sessions ID e seed; habilite logs/trace e gravação de eventos com dados minimizados.
- Execute a matriz G-COOP4 do contrato: 4 clientes independentes em expedições repetidas por 90 minutos alvo, perda/jitter/latência e reconnect em momentos críticos, morte/extração, retry de recompensa, falha/restart conforme política. Verifique estado servidor, integridade do ledger, tick/latência/recursos e UI de cada cliente, corrija divergência.
- Execute G-GPU com hardware físico quando disponível e detectado, além de benchmark de software separado: menu, base, combate pesado (degraus 50/100/200/400 atores quando possível), VFX, transições, memória, frame/tick p50/p95/draw calls e long frames. Compare mesmas condições antes/depois.
- Revise screenshots/vídeos de todas as telas/fluidos, grounding, água oscilante, obstáculos, porta e spawns, HUD, resolução, focus e coop. Inspecione realmente cada quadro crítico e corrija. Playtest humano com roteiro só se houver pessoas reais; automação não é humano.
- Mantenha runner e relatório de evidências reproduzíveis no ambiente alvo (inclua instruções Windows se repo Windows). Caso falte GPU física, rede ou pessoas, execute trabalho independente e mantenha gate correspondente PARCIAL; não reduzir escopo para certificar.

## Validação específica
- G-COOP4, G-GPU, G-VIS e V1 completa: relatórios com perfil de ambiente, medidas, logs e teste de integridade, screenshot revisado e bugs fechados; regressão solo/offline.
- Verifique que status anterior não foi substituído por PASS indevido; gere matriz das evidências faltantes por fase, passos reais de reprodução.

## Critério de aceite
V1 só recebe PASS técnico pleno se as três lacunas originais estiverem comprovadas; bloqueios externos mantêm validação pendente com procedimento acionável.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p48/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
