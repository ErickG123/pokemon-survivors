# P64 — Revisão visual e UX integral das novas telas

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P52,P59,P63  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Consolidar identidade de videogame original, moderna, animada e funcional, substituindo aparência genérica sem refazer o sistema inteiro.

## Implementação da fase
- Avalie todas telas reais e mapa de tarefas: menu animado, novo/continuar, seleção de equipe, coleção, contratos, loading, HUD, pausa/configs, inventário, feedback captura/evolução e resultados, base/loja/mapa e coop. Identifique problemas pela hierarquia, clareza, navegação e tempo de tarefa, não só estética.
- Reuse design tokens próprios Field Atlas (paleta, tipografia, ícones, bordas/material/UI, animação e feedback), atualizar componentes e estados; remover textos/badges decorativos desnecessários, alinhar espaçamento, melhorar legibilidade, foco/teclado, no forced scroll. Cenário de menu original vivo, câmera/ambiente e sprite em contato, sem layout indistinguível do PokéBonk.
- HUD contextual com ataques realmente equipados, objetivo/entrada, equipe/status, interação/captura, extração/alertas e coop; discriminar camadas de overlay e minimapa, escala/responsividade, perigo legível. Estados feedback pressed/loading/disabled/error e recuperação; sem botões falsos.
- Configurações persistentes (tecla remap, volume, gráficos, reduz movimento/flash, câmera) e controles atualizados em UI/tutorial; teste teclado/mouse e viewport menor suportada. Performance do menu e HUD desacoplada da simulação.

## Validação específica
- Screenshots comparáveis de cada tela/estado em 1366×768/1920×1080 e viewport menor, inspeção visual real e ajustes; acessibilidade/focus/contrast/keyboard e playthrough com input real.
- Teste config/reload, pause local vs coop, transição menu e game lifecycle, no leaks. Human usability quando participantes reais existirem, separado de QA automatizado.

## Critério de aceite
Interface coesa de jogo moderno, controles e feedback comprovados e revisão visual completa registrada.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p64/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
