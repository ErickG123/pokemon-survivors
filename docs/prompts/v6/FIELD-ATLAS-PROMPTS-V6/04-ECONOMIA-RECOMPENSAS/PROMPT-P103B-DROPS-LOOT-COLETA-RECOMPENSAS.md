# P103B — Drops, coleta no mundo, tabela loot e extração

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P103A,P101  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Fazer inimigos e objetivos gerarem recompensas tangíveis, com coleta real e economia segura.

## Implementação da fase
- Audite drop/reward atual, KO sources/capture/quest/chest/event, dupla emissão e rewards de extração. LootTable versionada por enemy/profile/biome/mode/difficulty/event/source, weights/chance/quantity limites, tiers de rarity, currency/material/supply e gated rewards; RNG seed/roll reproduzível no core/servidor. Defina pity/garantia somente se necessário e documentar, sem loot box monetizada.
- Ao ocorrer fato KO/objetivo válido, criar drop entity ID/eventId, spawn point em superfície válida/nav acessível, cap/pool/expiry, visual de raridade acessível, ícone/label/beam discreto original, bounce/attraction cosmética sem mudar ground lógico. Coleta por proximidade ou interação configurada, raio/LOS/owner e capacidade validados; feedback toast/contador/sonoro original. Sem drop em obstáculo/agua/cliff inacessível, sem inundar HUD.
- Policy individual/shared/participation loot em coop; pickup atomically claim by unique ID e qty, duplicate/race/reconnect/pause/retry, asset/fallback não ignora regra; não duplicar drop de alvo capturado/KO disparado duas vezes. Pending run satchel e extração consolidada com ledger idempotente, derrota/abandon policy explícito, itens perdidos/conquistados na tela resultado. Quest key/special drops garantidos por objetivo para não softlock e não farmáveis.
- Balance tables por capítulos/bioma/mode, gasto/ganho de suprimentos (captura, cura, treinamento), caps/anti-farm, rare drop não obrigatório para main quest. Use histogramas simulação, fontes/sinks e tempo até upgrade, compare rare exclusive policy. Não ajustar chance com dinheiro real.
- Integre bolsa P103A, HUD resultados, shop stock P103C e achievements event facts. Valide item IDs/stack/weight/spawn/versions, lab loot inspector e logs dev.

## Testes específicos e evidências
- Unit/property loot weight/qty/seed, event dedup, source eligibility, unreachable spawn, pickup radius/full capacity/expiry, concurrent pickup/ledger/retry/rollback and loss.
- Playwright derrotar inimigo real ou cumprir POI, drop visível no ground, coletar via input/movement, satchel/qty/HUD, extrair→bag→reload; derrota/replay, 2 clientes disputam drop. Screenshots e stress densidade.

## Critério de aceite
Drops visíveis e realmente coletáveis, economia versionável e recompensas únicas, comportamento íntegro local/coop.

## Entregas e continuidade
Atualize SPEC de P103B (docs/specifications/p103b/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
