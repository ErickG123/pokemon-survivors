# P68 — Arquitetura do domínio de campanha e progressão narrativa

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P67,P49  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Adicionar campanha ao jogo atual sem duplicar combate/expedições nem alterar autoridade indevidamente.

## Implementação da fase
- Defina Chapter/Mission/Stage/Objective/Prerequisite/WorldFlag/Unlock/DialogueReference e estados por perfil (locked, available, active, completed, failed/retry etc. adaptados). IDs estáveis, schema/contentVersion, graph acíclico ou ciclos repetíveis explícitos, opções de missões secundárias e decisões sem softlock.
- Contexto campanha consome fatos validados de run/expedição e interações; determine pré-requisitos/chapter unlock, políticas de replay, side quests, flags e checkpoint. Não confiar no cliente em online. Main mission concluída quando objetivo aplicável + extração válida e recompensa persistida, não ao clicar diálogo.
- Modelar caso de uso iniciar missão, abandonar/retry, finalizar/claim, carregar perfil, query progresso/descoberta. Integração com P52 RunSession via missionId/mode/versão, evento/resultado tipado, transação owner definida sem dual write.
- Adicione validator do graph e simulador de caminhos em test, campaign content pack original (5 capítulos P72–P76) e migração de perfil existente com default legítimo sem reset. ADR de fluxo, invariantes e owner.

## Validação específica
- Unit/property de transições, prereq/cycle, retry/replay, objective sem extract, duplicate result, derrota, unlock e fixtures antigos. Teste graph de toda campanha alcançável.
- Integração local e contrato online/autorização, prova de missão piloto usando loop existente; sem campanha forçada para modos alternativos.

## Critério de aceite
Domínio de campanha testado e integrado ao run, dados/flags seguros e versionáveis.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p68/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
