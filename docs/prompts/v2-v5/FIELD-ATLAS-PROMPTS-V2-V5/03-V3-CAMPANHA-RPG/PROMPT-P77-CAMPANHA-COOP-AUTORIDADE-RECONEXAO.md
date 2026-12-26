# P77 — Integração da campanha com coop existente

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P76,P71,P48  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Permitir participar da campanha em coop sem depender do multiplayer nem conceder avanço indevido.

## Implementação da fase
- Audite sessões, profile/roster, autoridade, reconnect e progresso por participante. Defina elegibilidade (capítulo desbloqueado, missão selecionada, versão compatível, policy de replay/visita de convidado), host/servidor e shared objectives; não retroceder ou avançar capítulo de convidado por acidente.
- Server valida run mission/chapter snapshot, participantes autorizados, comandos, objetivos/capturas/extract e efeitos. Resultado por playerId/runId transacional/idempotente, políticas de desconectado/abandonado/derrotado/reconnect; preserve fatos confirmados e elegibilidade individual.
- Fluxo lobby apresenta capítulo, requisitos, estado de prontidão e mensagem clara de incompatibilidade; sincroniza região, transições, NPC/diálogo, missão e journal, loading cancel/retry. Progresso individual de tutor/manual e pause sem parar simulação compartilhada; nenhuma informação de spoiler do host automaticamente desbloqueada.
- Reuse API/WS/contracts atuais e migração mínima, contentVersion/protocol, logs/correlation e reconciliação. Teste local/offline separadamente, coop não condição para vencer campanha.

## Validação específica
- 2/3/4 clientes reais independentes com diferentes unlocks, elegibilidade, retry e replay, extração/derrota e reconnect antes/depois da conclusão, reward concorrente e autorização negativa; PostgreSQL isolado.
- Teste jornadas solo/coop de capítulos representativos e 90 min soak conforme gate; estado da UI/servidor/DB consistente, sem snapshot stale ou duplicação.

## Critério de aceite
Campanha cooperativa segura e opcional, com progresso individual legítimo e reconexão comprovada.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p77/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
