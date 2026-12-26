# P66 — Mini wiki dentro do jogo e referência sincronizada

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P65  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Entregar Manual de Campo navegável e pesquisável, online/offline, integrado ao tutorial e regras.

## Implementação da fase
- Modele Page/Section/Link/DiscoveryRule/ContentVersion com schema e source IDs; categorias primeiros passos, combate/técnicas, Pokédex/coleção, tipos/status, captura/evolução, regiões/biomas, itens, expedições, equipe, chefes, controles e FAQ. Não duplicar Pokédex: ligar à consulta real.
- Gere tabelas/descritivos de valores de gameplay a partir de game-content/config/snapshot de dados; distinguir dados normalizados PokéAPI de regras adaptadas. Explicações autorais curtas, sem copiar textos protegidos, referenciar fonte/versão. Validar links, IDs, versões e páginas órfãs/sem conteúdo; docs não podem divergir do runtime.
- UI game-like no menu principal, hub e pausa: pesquisa offline por nome/sinônimos/categoria (PT-BR e outras localizações efetivas), índice, breadcrumbs, leitura, zero results, favoritos/histórico se útil, link contextual de HUD/hint/erro e treino. Manter foco e estado, teclado, voltar/esc, layout responsivo e sem interferir em ações.
- Descoberta/spoiler por flags reais: não expor título/chefe/recompensa secreta antes de desbloqueio inclusive na busca/links/metadata de UI. Offline snapshot carregável e versionado; sanitize render, sem scripts/HTML inseguro ou chamada externa em runtime. Pausa local conforme sistema e coop não congela resto.

## Validação específica
- Teste schema/refs/version drift, busca acentuada/sinônimo/zero result, regras verdadeiras e spoiler filtering; teste alteração de balanceamento refletida no manual.
- E2E menu/pause/hub, navegar contexto tutorial, abrir/fechar/remap, sem internet externa, unlock/refresh, imagens de cada estado e acessibilidade.

## Critério de aceite
Mini wiki autêntica e útil dentro do jogo, dados sincronizados e navegação real; sem dependência externa ou spoiler.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p66/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
