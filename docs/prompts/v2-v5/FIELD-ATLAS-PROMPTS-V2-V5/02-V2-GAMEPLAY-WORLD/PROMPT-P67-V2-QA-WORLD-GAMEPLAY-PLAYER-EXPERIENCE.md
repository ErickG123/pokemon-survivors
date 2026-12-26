# P67 — Gate V2: gameplay, mundo, tutoriais e wiki

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P63,P64A,P54A,P65,P66  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Consolidar V2 em build jogável e impedir que conteúdo/campanha avance sobre base instável.

## Implementação da fase
- Execute contrato QA por risco, P47–P66 e regressões P00–P46, lint/typecheck/boundaries/CI, unit/integration DB, build web/API, conteúdo/Blender assets. Revise fases e ADRs/dívida/skills/rules, atualize matriz de cobertura.
- Playthrough novo perfil: menu→treino→base/serviço/equipe→rota→encontro/captura/técnica→objetivo/extração→resultado→evolução→retorno/salvar→manual/hints→retomar. Modos alternativos, derrota/abandonar e coop; teste dados antigos, zero network externa e condição de loading/fail.
- Revalide grounding em biomas/variações, todas as telas, animações e ataques; captura e revisão visual de cada rota e estados UI, budgets e 10 transições. Faça GPU real/soak coop4 quando disponível; pendência original não some; reporte playtest humano separado.
- Corrija falhas de alta severidade, crashes/data loss/softlock/segurança antes de promover versão. Classifique V2 por critérios e faça plano de reteste para lições dependentes de P71/P76 e outros gaps externos. Atualize release notes, scripts e handoff à campanha.

## Validação específica
- G-CODE/DOMAIN/IO/E2E/WORLD/VIS/UX/GPU/COOP4 conforme contrato; relatório consolidado com evidência real e lacunas explícitas.
- Build testável, usuário consegue executar sem configuração inesperada; QA independente de servidor externo, staging técnico não público.

## Critério de aceite
V2 jogável no ciclo completo e qualidade certificada apenas se todos gates obrigatórios cumpridos; pendências explícitas e desenvolvimento V3 não mascara release.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p67/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
