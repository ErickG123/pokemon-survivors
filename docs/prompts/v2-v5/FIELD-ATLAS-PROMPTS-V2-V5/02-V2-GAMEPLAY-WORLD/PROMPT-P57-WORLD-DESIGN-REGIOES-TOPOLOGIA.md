# P57 — Projeto de mundo semiaberto e contrato de regiões

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P56  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Criar fundação de mundo interconectado para cidades, rotas, biomas, cavernas e áreas da campanha.

## Implementação da fase
- Audite gerador/mapas existentes; defina RegionDefinition, graph de rotas/portais, ids estáveis, tipo safe/route/expedition/interior/special, contentVersion, requisitos de acesso, spawn/exit/POI, bounds/height/collider/nav e budgets. Não exigir mundo contínuo/MMO.
- Desenvolva direção de arte original inspirada em organização de cidades RPG clássicas: silhueta, leitura de caminhos, costa/penhasco, porto, passarelas, região histórica/ruínas; referência de alto nível somente, não mapear coordenadas dos mapas existentes nem recriar edificios específicos.
- Desenhe topologia proposta Base Âmbar, bosque, porto, caldeira, observatório e rotas; cada área possui path principal, desvio opcional, risco/segredo e saída clara. Use composição original, gates de viagem e story flags; identifique seed fixo para capítulos e variante repetível para contrato.
- Implemente schemas/validator do graph e metadata, mapa técnico de conectividade, data lab para inspecionar altura/nav/POIs. Registre critérios de qualidade de escala/curvatura, densidade, cores e leitura dos sprites.

## Validação específica
- Teste graph alcançável e saída para cada nó desbloqueado, portas pareadas, spawn/exit em nav, referências contentVersion e ausência de softlock. Validar seeds com rota principal garantida.
- Review visual de blockout original e câmera em engine, caminhada real do spawn até objetivo/saída do primeiro piloto.

## Critério de aceite
Contrato de regiões e visão de mundo implementável, validado em um piloto, não apenas conceito.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p57/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
