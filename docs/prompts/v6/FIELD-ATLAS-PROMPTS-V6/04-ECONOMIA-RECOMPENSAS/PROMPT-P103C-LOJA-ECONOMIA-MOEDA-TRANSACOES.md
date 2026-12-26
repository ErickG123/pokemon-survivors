# P103C — Loja, compra/venda, serviços e economia

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P103B,P103A  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Entregar economia funcional e loja integrada às bases, usando moeda obtida jogando e sem monetização.

## Implementação da fase
- Audite serviço de comércio/clinic/treino atual, currency sources (drops/quests/contratos) e sinks (captura/recuperação/treino/gear). ShopDefinition por NPC/região, catalog stock, qty/price integer, currency, gates capítulo/reputação, item trade/sell policy, restock determinístico por regra (server clock se online; local policy separada). Preserve moeda/saves existentes e limites.
- Implementar buy/sell/quote/confirm cases: owner e local seguro/loja aberta, item disponível e quantidade válida, balance/stock/capacity suficientes, preço esperado e versão, tax/discount só se aprovados; transaction atomic debit+grant+stock/credit+remove e ledger unique idempotency, rollback/retry/expected version, no negative/overflow/duplicate. Missão/key item/equipped/pending restritos não vendáveis, não permitir arbitragem infinita. Sem real money/gacha/trade player-player.
- NPC/loja em mapa/base com entrada/socket e visual original da construção, interação contextual e state safe. UI game-like tabs comprar/vender, saldo, ícone/detail, quantidade/preço unit/total, comparação, confirm, loading/erro como insufficient/capacity/stock changed, cancelar sem custo, retorna ao gameplay. Atalho acessível e keyboard/focus; manter CTA visible/responsive; não painel DOM mock.
- Serviços clínica e treino podem usar mesmo domínio de custo/transaction sem duplicar saldo, recuperação e aprendizado reais; preços/caps calibrados para campanha (não bloquear história por grind), consumíveis mínimos acessíveis. Shop preview mostra item real effect e origem/destino.
- Simulate economy per chapter/run, income/outflow/stock, duração para comprar supplies, testes de exploração por revenda, migrations/backups isolated, server auth/rate/DTO; offline no backend. Manual e tutorial de compra/venda, conquistas fatos reais.

## Testes específicos e evidências
- Integration DB real: compra/venda ok/insuficiente/preço stale/stock concorrente/full capacity/forbidden item/retry/rollback, repeated request/reconnect, old save, authority; no arbitrage across two shops unless intended and capped.
- Playwright visitar loja via NPC/porta, comprar item real, saldo/qty e usar em expedição, vender elegível, cancelar/rejeitar item protegido, retorno e reload. Coop não duplicar transação. Screenshots shop em resoluções alvo.

## Critério de aceite
Loja real e economia útil, compras/vendas persistentes e atômicas, UI acessível e sem travar campanha.

## Entregas e continuidade
Atualize SPEC de P103C (docs/specifications/p103c/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
