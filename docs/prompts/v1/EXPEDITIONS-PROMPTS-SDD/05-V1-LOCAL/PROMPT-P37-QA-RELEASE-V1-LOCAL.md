# P37 — QA consolidado e release V1 local

**Pré-requisitos** · P32,P33,P34,P35,P36

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Consolidar primeira versão completa do jogo web single-player, com qualidade verificável e funcionamento offline local após os recursos necessários estarem disponíveis. Este é um marco de release técnico, não autorização de distribuição.
## Implementação da fase
- Auditar requisitos GDD e fases P00–P36, verificar escopo real do elenco, biomas, combates, captura, progressão, modos, acessibilidade, UX, performance e pipeline Blender/catálogo. Identificar divergências e corrigir bugs críticos/major.
- Revisar build produção, preload, caches, rotas e execução sem API externa, save/migração, créditos e status de cada asset. Verificar instalação limpa a partir de lockfile e bootstrap documentado.
- Executar suíte completa lint/typecheck/build/unit/integration/E2E/visual/asset/world/performance em ambientes declarados. Garantir report HTML/trace/screenshot, seeds reproduzíveis e ausência de testes vazios/ignorados sem motivo.
- Rodar playthroughs de novo perfil até conclusão da expedição, retorno, nova equipe, evolução, modos e persistência, incluindo derrota. Revisar experiência visual em movimento; corrigir problemas encontrados.
- Produzir build local verificado, release notes, guia de execução e relatório de QA com critérios por sistema, limitações e backlog. Não publicar o build em serviço externo sem autorização e direitos adequados.
## Validação e conclusão
- Checklist final com evidências de regressão por requisito e status. Não marcar V1 PASS se houver blocker que impeça jogar do título ao resultado e persistência.
- Registrar tempo/build, contagem de testes executados, falhas reais, hardware, presets, versões e capturas. Classificar como pronta para uso local, parcial ou bloqueada conforme evidências.
- **Critério de aceite.** V1 local jogável integralmente, conteúdo ativo aprovado pelo pipeline, build e QA completos no ambiente disponível ou limitações declaradas de forma precisa. Orientar transição para online mantendo modo local funcional.

## Entrega e continuidade

Registre em `docs/specifications/p37/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
