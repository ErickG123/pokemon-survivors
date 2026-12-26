# P37 — QA consolidado e release V1 local

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P37-QA-RELEASE-V1-LOCAL.md)

## Objetivo

Consolidar primeira versão completa do jogo web single-player, com qualidade verificável e funcionamento offline local após os recursos necessários estarem disponíveis. Este é um marco de release técnico, não autorização de distribuição.

## Resultado local

Estado **PARCIAL**. Build e playthrough locais executados.

## Continuidade

Sessões longas e gate visual completo pendentes.

## Escopo solicitado

- Auditar requisitos GDD e fases P00–P36, verificar escopo real do elenco, biomas, combates, captura, progressão, modos, acessibilidade, UX, performance e pipeline Blender/catálogo. Identificar divergências e corrigir bugs críticos/major.
- Revisar build produção, preload, caches, rotas e execução sem API externa, save/migração, créditos e status de cada asset. Verificar instalação limpa a partir de lockfile e bootstrap documentado.
- Executar suíte completa lint/typecheck/build/unit/integration/E2E/visual/asset/world/performance em ambientes declarados. Garantir report HTML/trace/screenshot, seeds reproduzíveis e ausência de testes vazios/ignorados sem motivo.
- Rodar playthroughs de novo perfil até conclusão da expedição, retorno, nova equipe, evolução, modos e persistência, incluindo derrota. Revisar experiência visual em movimento; corrigir problemas encontrados.
- Produzir build local verificado, release notes, guia de execução e relatório de QA com critérios por sistema, limitações e backlog. Não publicar o build em serviço externo sem autorização e direitos adequados.

## Critérios originais

- Checklist final com evidências de regressão por requisito e status. Não marcar V1 PASS se houver blocker que impeça jogar do título ao resultado e persistência.
- Registrar tempo/build, contagem de testes executados, falhas reais, hardware, presets, versões e capturas. Classificar como pronta para uso local, parcial ou bloqueada conforme evidências.
- **Critério de aceite.** V1 local jogável integralmente, conteúdo ativo aprovado pelo pipeline, build e QA completos no ambiente disponível ou limitações declaradas de forma precisa. Orientar transição para online mantendo modo local funcional.
