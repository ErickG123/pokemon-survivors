# P65 — Onboarding integrado, treino e ajuda contextual

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P64A,P56,P59  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Aprimorar tutorial do jogo num sistema de aprendizagem progressiva, com conteúdos alinhados às mecânicas reais.

## Implementação da fase
- Audite P29 existente. Crie/estenda lesson/step definitions: ID/version, prerequisites, trigger de domínio, ações observáveis, hint, completion/failure/recovery, reward policy e link ao manual. State machine reage a eventos autênticos, não timer fake; suporta ação adiantada, skip/replay, checkpoint/reload e no duplicate reward.
- Implementar doze lições: 1 movimento/câmera/interação; 2 ataque; 3 esquiva/dano; 4 técnicas/cooldown; 5 captura; 6 equipe/troca; 7 explorar/mapa/recursos; 8 contrato/extração; 9 XP/evolução; 10 tipos/resistências/status; 11 itens/equipamentos; 12 padrões de chefe. Liberar conforme sistema e progressão, treino isolado sem perda; P72–P76 ligam lições aos capítulos.
- Área de treinamento reutilizável no hub, fixtures controladas por manifests e seed; prática de habilidades disponível no menu/contexto e sem contaminar ranking/inventário. NPC/integração contextual, hints em passos curtos, ações remapeadas, indicação de foco, skip/recuperação e readaptar após mudança de controle.
- Salvar aprendizagem com versão e migração, conclusão no modo local/online adequada sem exigir coop, separar progresso campanha de conclusão opcional. Se feature de equipamento/chefe indisponível, não tutorial fictício; implemente prática real com regra suportada ou marque gate dependente P71/P76.

## Validação específica
- Unit tests state machine e eventos fora de ordem, skip/replay/reload, idempotência, remap e dados válidos; E2E perfil novo e antigo completa treino, retorna e entra em run; medir tarefas.
- Rever screenshots/dicas, tutorial sem softlock, respeito ao pause coop; casos de derrota/abandono e retomada. Registre lições com evidência de interação real, não somente página textual.

## Critério de aceite
Sistema de aprendizagem integrado e jogável, lições verificadas ou lacunas específicas rastreadas para capítulos.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p65/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
