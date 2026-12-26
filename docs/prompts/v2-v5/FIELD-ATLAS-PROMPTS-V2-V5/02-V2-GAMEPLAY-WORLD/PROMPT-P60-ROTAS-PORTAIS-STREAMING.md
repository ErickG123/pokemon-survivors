# P60 — Rotas interconectadas e transições entre regiões

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P59  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Ligar a base a regiões vizinhas de forma segura, performática e persistente.

## Implementação da fase
- Implemente travel case use/portal graph P57, pré-requisitos e destino/arrival point, confirmação se ação abandona run, loading progress/error/retry/cancel, transição atômica de scene e estado. Sem criar campanha flags falsos; bloquear viagem durante combate/extração conforme regra.
- Construa rota original com bifurcação, árvores/rochas, caminho principal, desníveis, POI e acesso ao bioma; camera/ground/collider/nav e spawns válidos, portas bidirecionais quando previstas. Integre map loading assíncrono, assets cacheados e descarte de mesh/physics/handlers.
- Persistir último ponto seguro, região/versão, posição apenas se política permitir; fallback para checkpoint legítimo em save antigo, mapa ausente ou spawn ocupado. Online: host/servidor valida transição por grupo e sincroniza região, loading/reconnect e autoridade.
- Instrumente cold/warm load, transição cancelada/failed, recursos e eventos. Possível viagem rápida após descoberta, sem tornar mapas tudo teleport.

## Validação específica
- Regressão de rotas, gates/portal inválido, cancel/fail/retry, reload/retomar, portal ocupado, caminho alcançável, 10 trocas de cena e leaks.
- E2E entrar/sair do hub→rota→expedição→base, loading real e screenshots, dois clientes em transição autorizada e incongruência de versão.

## Critério de aceite
Mundo conectado com deslocamento confiável e sem perda de progresso, travamento ou leaks.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p60/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
