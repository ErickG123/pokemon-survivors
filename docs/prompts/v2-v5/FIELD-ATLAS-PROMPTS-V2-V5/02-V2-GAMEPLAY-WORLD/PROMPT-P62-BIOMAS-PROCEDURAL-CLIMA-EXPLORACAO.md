# P62 — Reestruturação de biomas, geração e ecossistemas

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P60,P58  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Elevar qualidade de exploração e diversidade sem perder controle sobre layout, navegação e campanha.

## Implementação da fase
- Diferencie mapas artesanais ou seeds fixos para capítulos de instâncias procedurais de expedições. Audite algoritmos atuais e modifique com constraints: caminho pré-requisito→objetivo→saída alcançável, safe spawn, densidade escalável, POIs opcionais, limites de colisores/terreno e no softlock.
- Crie presets originais floresta costeira, proa/porto, caverna, vulcão/caldeira e ruína/montanha, com kit modular, materiais, vegetação e landmarks distintos. Biomas controlam encontros/recursos/ameaça e pistas, não apenas paleta.
- Audite água, hazard de lava/clima e ciclo dia/noite existente. Separar estado lógico de aparência, alteração ambiental por regra e acessibilidade; wave sem escala física instável, visibilidade e iluminação com contraste. Integre minimap, mapa parcial e descoberta.
- Validação em lote de seeds, graph nav e cobertura de saída/objetivo/POIs; regen limitada com erro diagnosticável, seeds rejeitadas registradas, conteúdo sem references inválidas. Gerador headless/script reproduzível e report visual em engine.

## Validação específica
- Teste lote fixo (ex. 100 seeds por preset, aumente se tempo viável, registre real), rejeição/rollback de infeasible seed e spawn válido; jogue seeds representativas ou piores.
- Inspecione screenshots de biomas em clima/horário, água, cliff e collision, performance/cold load, coop sync seed e contentVersion.

## Critério de aceite
Biomas variados, legíveis e conectados a mecânicas, com geração que garante objetivos e saída.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p62/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
