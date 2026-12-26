# P45 — Rankings, desafios diários e eventos

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P45-RANKINGS-DESAFIOS-DIARIOS-EVENTOS.md)

## Objetivo

Criar atividades online revisáveis e classificações justas baseadas em resultado servidor-autoritativo.

## Resultado local

Estado **PARCIAL**. Desafio diário e ranking opt-in com resultados verificados.

## Continuidade

Eventos e auditoria de abuso ampliados pendentes.

## Escopo solicitado

- Definir leaderboard por modo/região/dificuldade/temporada, métrica, desempate, período, versão de conteúdo, eligibilidade e limites. Excluir resultados locais/importados não verificados.
- Implementar cálculo de pontuação a partir de RunResult do servidor, validação de finalização, idempotência, controle de submissão e registros de integridade. Separar métricas locais e ranking.
- Implementar desafio diário com seed, regras, janela temporal definida e versão de catálogo/mapa congelada; UTC ou timezone registrado no servidor e horário de exibição localizado. Testar mudanças de período e incompatibilidade de conteúdo.
- Criar eventos/contratos rotativos configuráveis, sem depender de compras ou gacha paga, e UI de ranking, filtros, histórico, posição própria e regras de desafio. Definir privacidade de nomes e moderação básica quando aplicável.
- Adicionar observabilidade para pontuações anômalas e abuso, rate limit, paginação e índices. Evitar confiar em anti-cheat puramente cliente ou declarar invulnerabilidade.

## Critérios originais

- Testes de lógica de pontuação, tie-break, período, seed, versão, elegibilidade, entrada duplicada, concorrência e resultado forjado/rejeitado.
- Integração banco/API/servidor e E2E de desafio válido, ranking atualizado, filtro e resultado local excluído. Testar mudança de dia/temporada e privacidade.
- **Critério de aceite.** ranking verificável e desafios reproduzíveis, recompensas/posições consistentes e regras de elegibilidade transparentes.
