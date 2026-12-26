# P59 — Base de pesquisa e cidade inicial jogável

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P58  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Converter ou ampliar hub existente como local seguro vivo, central ao fluxo e à preparação da campanha.

## Implementação da fase
- Reuse hub e menu funcionais, construa uma base/cidade original com kit P58: praça, pesquisa, área de treino, clínica, loja, acesso a mapa/contratos, moradias/decorativos e ligações para rota. Composição orientada por câmera, entradas legíveis e sinalização sem poluição.
- Implemente circulação em solo com Pokémon ativo e parceiros conforme regra, NPCs originais com interação contextual, POI e safe zones; nenhuma horda/dano não autorizado no hub, recuperação/pause e pontos de retorno.
- Integrar seleção de equipe, Pokédex, inventário, contratos, serviços existentes e acesso contextual ao Manual futuro; services chamam use cases, não simular resultado no HUD. Entrada/saída consistente por portal e retorno pós-expedição.
- Ambientação de menu e hub (clima discreto, folhas, água estável, movimentos NPC) com lifecycle e orçamento; LOD/instancing, loading/fallback e controle por keyboard.

## Validação específica
- Jornada caminhar/clínica/loja/contrato/treino/equipe até saída/reentrada, screenshot todas as áreas, colisão/navegação/grounding e performance.
- Sem duplicar progressão ou ativar combate ao retornar, perfil antigo preservado, NPC/POI acessível e estados indisponíveis explicados, coop conforme contrato.

## Critério de aceite
Base utilizável como cidade e centro do loop, não cenário decorativo sem ações.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p59/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
