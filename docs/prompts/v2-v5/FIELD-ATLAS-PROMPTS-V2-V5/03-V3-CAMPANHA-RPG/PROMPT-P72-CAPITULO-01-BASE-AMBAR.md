# P72 — Capítulo 1 — Base Âmbar e primeira expedição

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P71,P65,P66  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Entregar primeiro arco como vertical slice de campanha end-to-end, jogável desde perfil novo.

## Implementação da fase
- Escolha nome/estrutura já existente coerente; monte base e clareira originais via kit e scripts Blender, rota legível, safe spawn, pesquisa e objetivo inicial. Integre NPCs inéditos, breve contexto de história, onboarding natural e escolha de equipe.
- Sequência: conhecer base, aprender movimento/ataque/esquiva/interação, praticar captura, aceitar contrato de investigar um sinal/coletar amostra, explorar/combater, objetivo, extrair e entregar resultado. Use spawn controlado e saída alcançável, conteúdo permitido e pistas claras.
- Integrar P65 lições 1–5/8, Manual links e unlock de mapa/registro/next chapter. Retry sem prêmio duplo, skip/replay de treino sem obrigar refazer onboarding, perfil já avançado entra respeitando migração.
- Ajustar tempo/pressão por playthrough, reforçar UX de primeiro minuto, recuperação de erro e derrota, não exigir login/coop. Completar fluxo da base serviços/equipe/resultado.

## Validação específica
- E2E perfil novo executa entradas reais do início ao desbloqueio de capítulo 2, save/reload antes/depois de missão, retry/abandon/skip e captura/evolução quando disponível.
- G-WORLD/VIS de cenário, screenshots de cada etapa, review do tempo e hesitação (automação separada de humanos); validação de recompensa e flags.

## Critério de aceite
Primeiro capítulo completo desde menu até retorno, sem softlock, manual e tutorial contextualizados.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p72/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
