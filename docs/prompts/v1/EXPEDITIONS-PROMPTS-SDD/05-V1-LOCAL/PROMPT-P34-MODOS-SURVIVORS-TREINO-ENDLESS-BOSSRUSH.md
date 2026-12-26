# P34 — Modos Survivors, Treino, Endless e Boss Rush

**Pré-requisitos** · P33,P21

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar experiências alternativas que compartilham o mesmo core e usam regras próprias de sessão, sem duplicar sistemas ou sabotar o balanceamento de Expedição.
## Implementação da fase
- Definir ModeRules e opções por modo (tempo, equipe, objetivos, spawn, upgrade, captura, extração, derrota, recompensa, persistência e leaderboard futuro). Reutilizar RunSession e separar configuração de modo do core.
- Survivors/Defesa: arena e duração definida, ondas e pressão escaláveis, upgrades e guardião final, regra de vitória/derrota e resultado. Calibrar geração de inimigos para densidade e telegráficos.
- Treino: alvos configuráveis, invulneráveis quando apropriado, reset, seleção/teste de habilidade e build, DPS/tempo, debug visível em dev e sem progresso/recompensa não merecida.
- Endless: ondas infinitas com dificuldade limitada/controlada, resultado por tempo/ondas, retirada conforme regras, caps de entidades, cleanup e controles claros. Não deixar memória crescer indefinidamente.
- Boss Rush: sequência de guardiões implementados com fases, transições, recuperação/recompensa balanceadas, vitória e derrota. Adicionar conteúdo original necessário para uma sequência real, somente com recursos aptos.
- Integrar menu de seleção, regras explicadas, configuração e histórico por modo. Se um modo ainda não tiver conteúdo suficiente, completar antes de habilitá-lo, e registrar limitações reais.
## Validação e conclusão
- Unitários por ModeRules e transitions, saída/derrota, recompensa, Treino sem ganho, wave counter e sequência chefe sem dup.
- E2E partida curta completa de cada modo, treino de ataque, endless com restart e stress prolongado, Boss Rush com sequência de chefes; screenshots e métricas segregadas por modo.
- **Critério de aceite.** modos habilitados têm um playthrough completo ou, no Endless, funcionamento prolongado e encerramento verificável; regras claras e sem compartilhamento indevido de progresso.

## Entrega e continuidade

Registre em `docs/specifications/p34/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
