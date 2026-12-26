# P78 — Apresentação de campanha, mapa e jornada do jogador

**Marco:** V3 · Campaign & RPG Experience  
**Dependências:** P77,P64A  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Integrar todas as telas narrativas, navegação e feedback à identidade visual Field Atlas.

## Implementação da fase
- Revisar menu continuar/novo, hub, capítulos, journal principal/secundário, meta atual, mapa de unlocks/viagem, diálogo, seleção de contrato e equipe, resultados/epílogo. Mostrar causa de bloqueio, próximo passo, retry e retorno, sem spoilers nem labels decorativas.
- Consolidar UX de perfil novo/existente, tutorial contextual e Manual de Campo, foco/back/esc, mapa/journal contextual e HUD compacto, descoberta de missão/POI/chefe e serviços. Preservar ações reais e gameplay fullscreen, CTA visível em todos viewports suportados.
- Apresentação dos capítulos com previews de mapas originais, transições leves, loading progress real, animação reduzível, legibilidade durante clima/combate e states de erro/reconnect. Não copiar layouts de outro jogo.
- Corrigir inconsistências de textos/atalhos baseada em fontes de game-content/controls, localizações e versão. Validar que disabled states explicam requisitos e UI não muda flags. Atualizar design system e regras.

## Validação específica
- Playthrough ch1–5 com screenshots inspecionados de jornada em resoluções alvo, teclado/foco/remap, pesquisa/wiki e no spoiler, modo coop com status individual.
- E2E continuar/reentrar, navegação capítulo bloqueado, falha e recover, serviço/expedição/tutorial e resultado, performance UI/scene.

## Critério de aceite
Campanha navegável, narrativa e objetivos compreensíveis, consistência visual e ações comprovadas.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p78/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
