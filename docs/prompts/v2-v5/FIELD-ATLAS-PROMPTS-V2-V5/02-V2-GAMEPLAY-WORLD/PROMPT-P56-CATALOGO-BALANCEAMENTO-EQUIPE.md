# P56 — Dados, captura, evolução e progressão revisados

**Marco:** V2 · Gameplay & World Experience  
**Dependências:** P55  
**Natureza:** implementação e validação no repositório real.

## Instruções à execução
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-PRODUTO.md), o [contrato de engenharia](../CONTRATO-ENGENHARIA-DDD.md), o [contrato QA](../CONTRATO-QA-GATES.md), os AGENTS.md/skills aplicáveis e a fase anterior. Consulte os documentos-base em ../00-REFERENCIAS/ e o índice conforme necessário. Verifique pré-requisitos por evidência, preserve código e dados existentes, inclua testes de caracterização, não execute duplicações ou reescritas desnecessárias. Use SDD e linguagem do domínio, mantenha Clean Architecture pragmática e fronteiras da simulação, execute o jogo e corrija falhas efetivas. Não conclua entregando apenas especificação.

## Objetivo
Estabilizar dados e regras que alimentarão regiões, campanha e manual.

## Implementação da fase
- Audite importador/cache/versionamento PokéAPI, espécie/forma/move/type/ability/item/evolution/habitat; proveniência e permissões de sprites por ativo, whitelist jogável, fallback explícito sem anunciar espécie quebrada. Nenhuma chamada externa durante gameplay.
- Separe snapshot canônico e ajustes do jogo, schemas/contentVersion, referências e validação cruzada. Teste importação idempotente, diff e migração de IDs; preserve saves de perfil antigo quando catálogo mudar.
- Revise captura por situação/status/item/seed, consumo atômico, captura pendente e consolidação, evoluções temporária/permanente, ramificações/condições, equipe ativa e companheiros. Não forçar todas espécies no início, balancear roles e variedade efetiva.
- Simule XP/dano/build/recursos e recompensas por modo, limites, anti-infinitos e teto de progressão. Exporte dados e descrições de regras para manual/tutorial por IDs/referências; documente alterações e critérios.

## Validação específica
- Content validator falha em espécie/move/asset/chain/forma ausente; catálogo offline/cache e migração de fixture real; testes de captura/evolução/cooldown/XP/recompensa e concorrência.
- Jornada visual de montar equipe, capturar, resultado, evoluir, troca e retorno, com seeds e balance report medido, não apenas tabelas.

## Critério de aceite
Catálogo confiável, regras originais coerentes e versionadas e equipe funcional sem regressão de saves.

## Entrega e continuidade
Atualize SPEC da fase (docs/specifications/p56/ ou padrão existente), ADR quando aplicável, GDD, mapas de módulos/contratos/manifestos alterados, regras e workflows pertinentes em .agents, documentação do Manual de Campo quando afetada e docs/qa. Acrescente estado e evidências (commit/diff, comandos executados/ambiente, seeds, métricas/relatórios/screenshots, bugs corrigidos, gaps e regressões) em docs/production/phase-status.md e handoff. Classifique cada critério PASS/PARCIAL/FALHA/BLOQUEADA e não certifique testes não executados. Use os modelos apenas se ajudarem; aproveite estrutura existente. Execute gates do contrato segundo o impacto, inclusive lint, typecheck, build, testes e revisão visual real se aplicável. Registre riscos restantes e próximo prompt.
