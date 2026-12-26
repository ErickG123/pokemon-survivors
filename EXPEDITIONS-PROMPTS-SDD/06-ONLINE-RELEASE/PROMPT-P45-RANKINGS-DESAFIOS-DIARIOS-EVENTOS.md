# P45 — Rankings, desafios diários e eventos

**Pré-requisitos** · P43,P44,P31

**Estado** · Fase do roadmap principal.

## Instruções para o Codex

Leia `../PROMPT-MESTRE.md`, `../CONTRATO-IMPLEMENTACAO-E-QA.md`, o GDD em `../00-REFERENCIAS/`, AGENTS.md e os relatórios de fases anteriores no repositório real. Preserve trabalho existente e confirme os pré-requisitos relevantes por evidência. Atualize a especificação desta feature e execute as tarefas abaixo; desenvolva, teste, corrija e documente efetivamente o resultado.

## Objetivo
Criar atividades online revisáveis e classificações justas baseadas em resultado servidor-autoritativo.
## Implementação da fase
- Definir leaderboard por modo/região/dificuldade/temporada, métrica, desempate, período, versão de conteúdo, eligibilidade e limites. Excluir resultados locais/importados não verificados.
- Implementar cálculo de pontuação a partir de RunResult do servidor, validação de finalização, idempotência, controle de submissão e registros de integridade. Separar métricas locais e ranking.
- Implementar desafio diário com seed, regras, janela temporal definida e versão de catálogo/mapa congelada; UTC ou timezone registrado no servidor e horário de exibição localizado. Testar mudanças de período e incompatibilidade de conteúdo.
- Criar eventos/contratos rotativos configuráveis, sem depender de compras ou gacha paga, e UI de ranking, filtros, histórico, posição própria e regras de desafio. Definir privacidade de nomes e moderação básica quando aplicável.
- Adicionar observabilidade para pontuações anômalas e abuso, rate limit, paginação e índices. Evitar confiar em anti-cheat puramente cliente ou declarar invulnerabilidade.
## Validação e conclusão
- Testes de lógica de pontuação, tie-break, período, seed, versão, elegibilidade, entrada duplicada, concorrência e resultado forjado/rejeitado.
- Integração banco/API/servidor e E2E de desafio válido, ranking atualizado, filtro e resultado local excluído. Testar mudança de dia/temporada e privacidade.
- **Critério de aceite.** ranking verificável e desafios reproduzíveis, recompensas/posições consistentes e regras de elegibilidade transparentes.

## Entrega e continuidade

Registre em `docs/specifications/p45/` (ou estrutura equivalente) o escopo efetivo, as decisões, regras/contratos, tarefas e critérios validados. Atualize `docs/qa/`, `docs/production/phase-status.md` e `docs/production/handoff.md` com comandos executados, resultados reais, evidências, arquivos principais, bugs corrigidos e pendências. Informe PASS, PARCIAL ou BLOQUEADA por critério. Faça regressões pertinentes às funcionalidades anteriores. Não declarar conclusão de um teste que não foi executado.
