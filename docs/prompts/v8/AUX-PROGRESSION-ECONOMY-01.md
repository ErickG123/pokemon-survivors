FIELD ATLAS / EXPEDITIONS — AUX-PROGRESSION-ECONOMY-01
Pokédex, Conquistas, Loja, Drops, Raridades, Bolsa e Efeitos de Status
Executor: Claude Code ou Codex, na raiz do repositório real.
Escopo: auditoria, implementação e integração de sistemas existentes com refinamento visual.
Integração: V6.2 (ST02–ST09), V7 (P135–P140), V8 (P146/P149/P155–158); não renumerar fases nem duplicar módulos.
1. Objetivo e instruções
Revise e implemente de ponta a ponta a Pokédex, coleção, conquistas, comércio, bolsa, drops de baús e inimigos, raridades e buffs/debuffs do Field Atlas. O objetivo é ter uma progressão de longo prazo satisfatória e uma economia funcional, com interfaces visualmente elaboradas de RPG, não apenas registros em JSON, telas ou botões decorativos.

Use como inspiração geral a experiência de jogos de coleção e ação 2.5D, com navegação por ícones, cards de criaturas, progresso de coleção e recompensas visuais. Preserve a identidade própria Field Atlas (atlas de pesquisa, pergaminho, verde-âmbar, HUD claro), com layout e iconografia originais; não copiar as telas, sprites, textos, efeitos ou outros assets do PokéBonk ou de qualquer jogo. Utilize apenas recursos de Pokémon fornecidos/autorizados para o uso; dados factuais permitidos da PokéAPI pertencem ao catálogo de referência, não são autorização para importar arte/música. Não desenhar frames/arte de personagens protegidos faltantes.

Leia CLAUDE.md/AGENTS.md, regras escopadas e skills em .agents/, GDD/ADRs, phase-status e relatórios QA, V6.2, V7 e V8. Audite paths e módulos existentes. Não começar outra arquitetura, não reescrever sistemas funcionais. Trabalhar em lotes, com testes RED/GREEN e evidências em browser. Se outras fases estiverem editando os mesmos arquivos, coordenar dependências antes de modificar.

Obrigatório: nenhuma feature apresentada ao jogador pode ser considerada funcional apenas por existir na UI. Verificar comando → domínio/core/servidor → eventos/snapshot → renderer/HUD → estado persistente quando aplicável. Corrigir bugs, não apenas relatá-los.
- Preserve stack pnpm/TypeScript strict, DDD pragmático, Clean Code, Node/Fastify/PostgreSQL online, engine e React existentes. Reuse contratos e core determinístico; servidor valida e determina resultados online, não confiar no cliente; offline funciona com dados locais.
- Preserve saves, inventário, coleção, pontos de pesquisa, créditos, compras, descobertas, achievements e progressão de usuários. Migrações compatíveis, backups/fixtures, sem reset destrutivo. Não force push/publicar sem autorização.
- A economia é somente de jogo, sem dinheiro real, gacha pago, loot boxes monetizadas ou mecanismos de pressão. Drops são recompensas de exploração e combate. Míticos/lendários/unknown restritos nunca entram em pools comuns ou sorteios de criatura; tier de item não é classificação de espécie.
- Todas as propostas de chance, limites, efeitos e preços abaixo são exemplos de tuning, não valores atualmente comprovados. Reaproveitar parâmetros ratificados da V6.2/V7/V8; mudanças justificadas por testes/balanceamento.
2. Ordem de trabalho
ID	Entrega
AUX01	Auditoria e catálogo unificado
AUX02	Pokédex e descoberta
AUX03	Conquistas e recompensas
AUX04	Raridade e loot tables
AUX05	Loot de baús, inimigos e coleta
AUX06	Loja, compras e vendas
AUX07	Bolsa e uso/equipamento de itens
AUX08	Buffs, debuffs e status
AUX09	UX e feedback integrado
AUX10	Persistência, coop, testes e documentação
AUX01 — diagnóstico, catálogo e invariantes
Iniciar o jogo e reproduzir fluxo: menu/base → Pokédex/coleção → compra → loadout → expedição → combater → receber drop de mob → abrir baú → coletar → usar item/status → extrair → bolsa/Pokédex/conquista → comprar/vender. Usar perfil/DB QA isolados. Registrar estados e screenshots antes, verificar regras existentes de extração, derrota, caps, upgrade, pesquisa e clínica. Não afirmar que estão defeituosas sem evidência. Inventariar sistemas parcialmente apresentados, handlers inexistentes e dados sem uso.

Evoluir catálogo canônico do projeto, sem criar fonte paralela. Conceitualmente:
- SpeciesDefinition: speciesId, externalRef, forms, type, rarityClassification, discoverability, asset readiness. Dados permitidos da PokéAPI cacheados/normalizados, versão/proveniência, fallback explícito; não exigir API externa em runtime.
- ItemDefinition: itemId, categoria, tier de raridade, descrição própria, stackLimit/ownershipLimit quando necessário, maxCarryPerRun, source/reward policy, preço de compra/venda, condição de acesso, uso/handler, cooldown, efeito, ícone autorizado/original, status. Distinguir item consumível, equipamento, recurso, chave, item de evolução e melhoria permanente. Item sem handler necessário não pode ser vendido como utilizável.
- LootTableDefinition: tableId/revision, sourceClass, condições, roll count, dropChance, tiers/weights, entradas, min/max quantidade, guarantees, uniqueness, caps/availability e política de owner. Ver AUX04.
- AchievementDefinition: achievementId, categoria, condição/fatos, target, dependências, segredo, recompensa e claim policy.
- StatusEffectDefinition: effectId, fonte, duração/tick, stacking, modificadores, tags, restrições, ícone/feedback.
- Versionamento, referências válidas, IDs estáveis, conteúdo ausente/unknown fail-closed. Não usar nome traduzido como chave nem código arbitrário em payload de item. Config data-driven e handlers tipados, sem eval.
Aceite: matriz feature → catálogo → caso de uso → core/API → UI → persistência e lacunas priorizadas; validators para IDs/chances/caps inválidos.
AUX02 — Pokédex funcional, separada da coleção
A Pokédex é o catálogo de espécies descobertas e pesquisadas; a coleção é o conjunto de criaturas pertencentes ao jogador e suas instâncias. Não misturar “número de indivíduos possuídos” com “espécies registradas”. Preservar views existentes e integrar UX.
Estados de descoberta
Definir no modelo a partir de fatos reais: UNKNOWN (não descoberta), SEEN (avistada segundo regra visível e válida), REGISTERED/CAPTURED (registro confirmado), eventualmente RESEARCHED (nível de estudo concluído). Estado owned atual separado de everCaptured/registered histórico. Evoluir criatura legítima registra nova forma/espécie conforme policy e preserva histórico anterior. Distinguir species, form/variety e shiny/variantes se suportadas; não somar forma como nova espécie sem regra. Não criar shiny apenas para completar Pokédex.
- Avistamento ocorre por encontro real e regra explícita (distância/observação/visibilidade), não importar todos species IDs, spawn distante inacessível ou preview de menu/lab. Deduplicar contagem de encontro por instance/eventId.
- Captura confirmada registra espécie uma vez e incrementa contagem de capturas conforme resultado. Captura em satchel pendente sinalizada até extração; na derrota/abandono, aplica política real sem registrar falsamente captura permanente. Avistamento/pesquisa podem persistir na derrota se regra GDD permitir, mas não confundir com owned.
- Roster inicial legítimo registra starters conforme política; migrar coleção existente sem conceder progresso fictício. Se criatura evoluiu, não apagar entrada histórica. Forma não suportada só aparece segundo regra de conteúdo.
- Lendários/míticos/eventos secretos: silhueta ou slot desconhecido, dados/área spoiler protegidos até pista/descoberta; não exigir encontro indisponível para 100% de um escopo jogável. Não transformar registro em spawn.
- Offline persistência versionada, online por profileId no servidor/Postgres, idempotência e reconexão. Não usar localStorage online como autoridade.
Interface
Criar/aperfeiçoar Pokédex autoral, acessível na preparação/hub/coleção e no menu de pausa quando permitido. Grade/lista de cards com número/ID legível, retrato autorizado, tipo, estado de descoberta, filtros por tipo/região/generation (se dados), busca localizada; desconhecidos tratados com silhueta genérica própria em vez de reproduzir sprite oculto. Lista paginada/virtualizada se necessário. Mostrar progresso: espécies vistas, registradas, estudadas e total de espécies efetivamente suportadas pelo escopo escolhido (explicitar denominador, formas e conteúdo futuro). Seleção exibe stats factuais e stats de jogo separadamente, tipos, habitat do Field Atlas conhecido, moves/abilities suportados, chain/requisitos de evolução, avistamentos e captura. Dados sem suporte não prometem gameplay. Não copiar flavor texts longos; descrições próprias.

Aviso breve de novo registro, destaque na tela de resultados, opção de ver entrada, feedback reduzido em reduced motion. Coleção permite seleção de equipe, moves, evolução e atributos individuais; Pokédex não equipa automaticamente.

Aceite: E2E novo jogador observa, captura, extrai e vê registro, evolui e preserva anterior, captura duplicada não aumenta espécies únicas, reload mantém dados; cancel/derrota e registro de restritos corretos. Comparar contadores do domínio e UI.
AUX03 — conquistas baseadas em fatos, recompensas reais
Aproveitar achievements existentes e persistência; não começar outro sistema. Mapear todas conquistas visíveis e critérios. Separar progresso, unlock (earnedAt) e claim/grant de recompensa (claimedAt ou auto-grant conforme regra existente). Não confundir achievement com quest, challenge repetível, título/cosmético ou capítulo. Uma condição só avança com fato aceito pelo domínio.

Sugestões de categorias e critérios mensuráveis (ajustar metas ao catálogo atual):
- Descoberta: primeiro avistamento, registrar primeiras 5/15/30 espécies suportadas, completar conjunto de habitat.
- Captura/evolução: primeira captura confirmada, 10/50 capturas legítimas, primeira evolução, completar cadeia suportada.
- Combate: derrotar primeiros inimigos e elites com fatos KO únicos, esquiva bem-sucedida quando evade ataque real (não contar pressionar tecla sem ameaça), usar técnicas de tipos suportados, vencer guardião.
- Exploração: concluir primeiro contrato válido, descobrir rotas/subáreas, abrir baús distintos, colher plantas, completar dungeon ou registrar evento exclusivo.
- Economia/serviços: comprar item legítimo, usar consumível com efeito válido, concluir pesquisa/serviço; não premiar loop abusivo de buy/sell.
- Coop: extrair em equipe, completar missão elegível em coop. Não contar sessão criada/afk como vitória.
- Marcos secretos: encontros especiais e desafios quando conteúdo existe, spoiler protegido. Nenhuma conquista impossível de obter no escopo disponível aparece como obrigatória para 100%.
Usar eventos tipados do domínio (CaptureCommitted, SpeciesSeen, EvolutionCommitted, EnemyDefeated, ChestOpened, ItemConsumed, ExpeditionCompleted, RegionUnlocked, entre eventos reais do projeto). Nomes são ilustrativos: adaptar aos existentes. eventId/profileId/sourceId/at/versão e contexto de run/mission. Persistir contadores/acumuladores/sets necessários e derivar progresso de fatos únicos. Não consultar DOM ou confiar em contador do cliente. Não incrementar por repetição de evento, reconexão, render, retry ou abertura de menu. Distinguir lifetime e run scope e definir reset/migração.

Recompensas pequenas e curadas: créditos, pesquisa, recursos/equipamentos permitidos ou título/cosmético original apenas se sistema existir. Claim por comando idempotente com transação/ledger e política one-time; auto-grant também idempotente; não permitir duplo clique/reload conceder de novo. Mostrar progresso atual/alvo, earned/locked/unclaimed/claimed, recompensa real, filtros por categorias, últimas conquistas, mini popup não intrusivo, efeitos discretos. Dados históricos ausentes não devem ser inventados; backfill apenas via fatos verificáveis ou política de migração aprovada.

Aceite: conquista progride com ação real, desbloqueia precisamente no threshold, recompensa exatamente uma vez, reload/coop coerentes, secret e impossível tratados corretamente. Teste de boundary antes/no/depois, evento duplicado, claim concorrente, save legado.
AUX04 — raridade e tabelas de drop
Criar sistema unificado de raridade de itens, independente de raridade de espécie. Exemplo de tiers visuais autorais: Comum (cinza), Incomum (verde), Raro (azul), Épico (violeta), Lendário (âmbar/dourado). Chaves de missão podem ter categoria especial separada, não necessariamente tier sorteável. Ícone/texto além de cor. Item “lendário” não significa Pokémon lendário, nem permite gerar espécie rara sem gate.
Tabelas exemplificativas, calibrar com jogo real
Distribuição condicional por um sorteio de tier, depois da chance de haver drop:
Fonte	Chance de gerar slot de loot	Comum	Incomum	Raro	Épico	Lendário
Baú comum	100%	65%	25%	8%	1,8%	0,2%
Baú de exploração especial	100%	30%	40%	25%	4,5%	0,5%
Inimigo comum	20%	80%	17%	2,8%	0,2%	0%
Inimigo elite	100%	40%	38%	18%	3,8%	0,2%
Cada linha de tiers soma 100%. São propostas de partida, não regras atuais fixas; ajustar com TTK/tempo de expedição, quantidades, oferta e consumo. Neste exemplo, um mob comum tem 20% de gerar um slot e chance absoluta de item raro de 20% × 2,8% = 0,56% por morte elegível para um slot. Não apresentar 2,8% como chance por mob. Se a fonte gerar mais de um roll, chances de pelo menos um resultado combinam conforme independência real; não confundir com chance por roll. Cada fonte pode ter adicional garantido de moeda/amostra, explicitamente separado; quest drops garantidos nunca dependem de sorteio que possa softlockar.
Motor de loot
- Escolher elegibilidade pela fonte real (chest/mob/elite/guardião/quest/node), bioma, tier do encontro, nível, modo, capítulo/evento, item pool e versão, sem permitir cliente selecionar tabela da recompensa.
- Determinar rolls por fonte e unidade (número finito configurado), aplicar dropChance, sortear tier por pesos e entry dentro do tier por pesos válidos, depois quantidade dentro de min/max. Documentar independent weighted rolls vs guaranteed slots; chance=0 impossibilidade e chance=100 certeza quando elegível; weights negativos/NaN/soma inválida rejeitados. Valores em inteiros/basis points ou método preciso consistente; sem truncar faixas.
- Filtrar pool por eligibility antes de calcular chances reais, tratar tier vazio com política explícita segura (rejeitar config, redistribuição configurada e refletida nas odds ou nenhum drop, conforme design), nunca fallback silencioso para item restrito. Se buff de sorte já existir, aplicar cap/version ao algoritmo único e recalcular chances; não adicionar RNG arbitrário no renderer.
- RNG determinístico por runSeed, sourceInstanceId/defeatId, roll index ou stream autorizada versionada, resultado produzido no core/servidor e persistido quando necessário, não reroll ao reabrir/reconnect. O cliente não envia seed escolhido para ganhar recompensas online; não revelar estado RNG explorável. Debug seed somente QA. Offline idêntico às invariantes.
- Registrar loot roll com definição/versão, fonte e resultado para QA/ledger sem serializar segredos ou logs enormes. Separar rarity visual de chance de drop, rarity individual e valor. Não fazer item barato “lendário” só para sensação artificial.
- Explicitar regras anti-duplicação, ownership, pickup/cap, falha/abandono/extrair e destino. Recompensas únicas de quest/achievement fora do sorteio ou regras explícitas.
Balance Lab
Reutilizar LabPanel/balance lab se disponível; tabela por source, tier, peso, probability condicional/absoluta, expected qty/value e custo/efeito. Simular muitas seeds (ex.: 100.000 rolls por tabela, ajustando para precisão dos tiers raros), comparar frequência e expectativa com intervalo estatístico/tolerância justificada; não exigir percentagem exata em amostra finita. Testes determinísticos de borda (RNG min/max, boundaries, peso zero, tier vazio, soma, quantidade), property tests de exclusões e idempotência; simulação não substitui integração. Medir drops por 10 min/expedição, economia de preços, upgrades e buffs. Funcionalidade lab somente DEV/QA, não cheating endpoint produtivo.

Aceite: algoritmo único testado, odds por fonte coerentes, exemplos substituídos por configs reais ratificadas, nenhum drop impossível/illegal, simulação e testes de distribuição com resultados documentados.
AUX05 — baús, mobs e drops físicos
Garantir que os objetos existentes deem recompensa real, sem duplicação.
- Baú: states CLOSED → OPENING/OPENED (ou equivalentes) e lootResolved; comando F/proximidade/LOS quando aplicável, lock por chestId/runId, resolver loot uma vez; animação original da tampa, brilho discreto conforme Tier, som original/autorizado se escopo, result feed. Reabrir, dois jogadores simultâneos, restart/rejoin não rerollam; reset só se nova run/política permitir. Baús de dungeon/quest/especial com regra separada de first-clear/replay.
- Mob: onKO real gera chance/tabela por species/archetype/bioma/elite, fonte válida hostil (não companheiro, captura bem-sucedida não é KO, não duplicar por multi-hit). Drops físicos no world position válido/grounded, fora de paredes e hazard inacessível ou regra de recovery explícita; pickup por raio/tecla/auto configurado com caps. Vida/TTL/ownership, perda/overflow e prioridade/coleta decididos no core. Não explodir centenas de entidades/partículas.
- Coleta plantas/minério/pesca: use nodes e tabela própria V8; feedback antes/depois, chance/qty/cooldown e ledger. Não duplicar loot ao interagir simultaneamente.
- Diferenciar itens de inimigos, baús, elites, chefe/dungeon, pesquisa e evento especial; evitar tudo dar as mesmas esferas/kits. Amostra e recurso por habitat, consumíveis comuns, chance de item específico por tabela, equipamento/perk apenas se implementado. Quest key sempre elegível conforme missão, não vendável quando regra exigir.
- Loot event -> renderer com original beams/outline/ícone, texto curto do item e quantidade; cores/tier acessíveis; log de expedição e resultado. Pendências de lootSatchel com confirmação/rejeição conforme extração, sem dizer “salvo” antes de commit. Em coop escolher regra (personal loot, party shared ou ownership/timing já existente) e informar na UI; nenhuma disputa dá prêmio a dois quando é único.
Aceite: abrir baú, derrotar mob, coletar e usar/vender item real após extração; tentativa repetida e race sem dupla recompensa; visual de raridade corresponde ao item dado, não RNG local. Testar derrota e expedição cancelada.
AUX06 — loja funcional e variedade de mercadorias
Revisar loja no hub e POI/NPC se existir, reutilizar comércio existente, catálogo e progressão. Proposta de categorias:
- Captura: esferas e suprimentos de captura com efeitos distintos somente se handlers reais.
- Recuperação: poções/berries de cura/status, kits de preparação existentes, preparo clínico separado.
- Preparação/combate: consumíveis temporários de velocidade, proteção e regeneração conforme AUX08; equipamentos portáteis apenas se slot real.
- Recursos e treino: materiais, catalisadores/itens de evolução e treino com requisitos, quando suportados.
- Especial: mercadoria desbloqueada por capítulo/dungeon/pesquisa, oferta útil e conteúdo explicitamente disponível; sem monetização e sem sortear compras.
Usar itens permitidos da PokéAPI como referência de dados quando aplicável; adaptar efeitos/economia e descrição própria ao gameplay. Priorizar poucas variedades com uso real antes de centenas de itens sem handler.
Transações e UI
- Servidor/core é autoridade de price, stock, unlock, quota, currency e capacidade. Comprar/vender comandos validados por itemId, qty inteira positiva, profileId autorizado, contexto seguro, offerVersion e idempotency key (adaptar protocolo real); preço nunca fornecido como verdade pelo cliente. Debit/credit e inventory delta atômicos, lock/constraint/transação no Postgres quando online. Prevenir double click, race, saldo negativo, overflow de quantidade e venda de quest item/equipado/reservado quando proibida. Rejeição não consome nada, retry retorna resultado anterior coerente.
- Política de stock/rotatividade opcional só se necessária; reset/clock consistente e não manipular com refresh. Limites por posse e por saída distintos. Respeitar caps e consumo da V6.2 (por exemplo Esfera de Campo+ e kit por expedição se já ratificados), não reaplicar toda pilha como bônus. Compra permanentemente no estoque, loadout seleciona/reserva e consome uma vez ao compromisso definido; cancels/refund conforme regra. Excesso legítimo não destruído.
- Venda: preço próprio menor/igual que compra salvo regra justificável, anti-loop lucro infinito; mostrar itens vendáveis e razões de bloqueio. Monetização ingame somente, sem caixa paga.
- UI original de loja de RPG: categorias, cards/ícones/tier, nome/quantidade/estoque, descrição factual, comparação/tooltip, preço unitário/total, quantidade +/- com cap, créditos atuais e posterior, requisitos unlock, CTA comprar/vender e estado disabled. Confirmação quando necessário e feedback de erro/sucesso, sem duplicar toast. Compra → bolsa atualiza do estado confirmado → loadout disponível → efeito real em expedição. Sem fake shop em que UI deduz moedas sem grant.
Aceite: testes unitários, integração DB concorrente e browser de compra, venda, insufficient funds, cap, invalid qty, stale offer, item locked, reload e uso real; comprovar saldo/estoque antes/depois e variedade funcional.
AUX07 — bolsa, loadout e uso de itens
Catálogo e inventário são distintos. Bolsa deve permitir filtrar categorias/tier, busca por nome, ordenar, quantidade/stack, detalhe, origem (quando útil), permitido em expedição, equip/use, quantidade a levar, vender no contexto permitido e descartar se regra existente. Equipados/reservados marcados. Sem adicionar botões sem ação. Acesso em hub, pausa/atalho conforme controls reais, no coop não congelar servidor.
- Separar estoque persistente, carga/reserva da próxima run, inventário em run (itens realmente disponíveis), satchel/recompensas pendentes e itens equipados/efeitos ativos. Incluir destino quando falta capacidade: rejeitar coleta sem sumir item ou overflow seguro definido; não perder silenciosamente.
- Consumíveis: selector/hotbar e atalho configurável quando suportado, validação de alvo, estado, recurso, cooldown e efeito. Cura respeita maxHP; se HP cheio e sem efeito adicional, rejeição sem consumo conforme regra. Não gastar se bloqueado (alvo inválido, status ausente, contexto proibido, cooldown, sem item); sucesso consome exatamente uma unidade ou quantidade definida. Itens de equipamento e evolução não são consumidos como poção. Acessibilidade de uso por teclado/mouse, visual quantity/cooldown real.
- Equipamento (somente se sistema real): slots/compatibilidade, requisito, stats e passiva; trocar não acumula modifiers nem reseta cooldown. Não equipar boost permanente comprando consumível. Suprimentos de saída conforme política V6.2, não contar estoque total como benefício.
- Drop/pickup → satchel/run bag → export/commit conforme missão; conciliação após reload/reconnect. Inventário possui ledger/identidade, operações idempotentes e quantidade finita não negativa. Evitar duplicação por simultaneidade, UI optimista revertida se rejeição, rollback com erro claro.
Aceite: percorrer loja→bolsa→carga→usar→extração→reload, alteração de HP/efeito/estoque e saldo reais; consumir/rejeitar/overflow e venda consistentes; UI e persistência concordam.
AUX08 — buffs, debuffs e estados alterados
Implementar/evoluir motor único de efeitos de status no core. Não confundir buff temporário, passiva inata, status de movimento e bônus persistente de item/evolução. Cada efeito: id, sourceId/actorId, targetId, category, apply tick, expiry tick/duração, tick interval, magnitude, stacking policy (refresh duration, replace stronger, capped stacks ou unique), maxStacks, status/immunity, remove/cleanse conditions e presentation event. Usar relógio de simulação; pausa offline e regra online documentadas. Não confiar em setTimeout da UI para expiração.
Exemplos de catálogo inicial (adaptar às regras atuais)
Tipo	Exemplo	Comportamento mensurável
Buff	Agilidade	Aumento de velocidade temporário limitado
Buff	Fortificação	Redução de dano recebido conforme cálculo
Buff	Regeneração	Cura por tick respeitando HP máximo
Buff	Foco	Modificador de ataque/recarga conforme regra
Debuff	Lentidão	Redução de velocidade com mínimo definido
Debuff	Veneno	Dano periódico, duração e fonte explícitas
Debuff	Queimadura	Dano periódico e/ou modificador conforme design
Debuff	Paralisia/atordoamento	Limitação temporária de movimento/ações com imunidade/counterplay
Debuff	Fragilidade	Aumento limitado de dano recebido
Remove status	Antídoto/berry permitida	Remove status elegível e só consome se houver efeito válido
Não afirmar equivalência canônica com jogos de Pokémon; tipos, imunidades/cálculo, duração e efeitos são regras Field Atlas verificadas. Somente status realmente suportados aparecem em itens, moves e descrições. Evitar stunlock permanente, dano negativo, multiplicadores sem cap e loop onDamage→status→onDamage; damage-over-time pode gerar KO conforme regra, sem duplicar loot.
- Definir ordem de modificadores de stats base, evolução, passivas, gear, buff/debuff, type/immunity e damage; round/clamp consistente, unidade tick/seconds. Stats derivados recomputados a partir de fontes, não incrementar/decrementar valores repetidamente (drift/stack bug). Status expirado remove efeito exatamente uma vez. Burn/poison tick count e fim da janela testados.
- Stacking por efeito/fonte e interações: refresh/replace/stack com cap; item e move não podem duplicar buff por evento. Cleanse remove status certo sem remover todo equipamento/passiva. Troca de membro, KO, ressurreição, evolução, captura, pausa, logout/reconnect, início/fim de run têm política de duração/cleanup explícita. Não persistir efeito temporário por engano nem resetar cooldown indevido.
- Aplicar a jogadores, aliados e inimigos conforme regra, e resistência/imunidade de elites/chefes explicitamente; comunicar rejeição. Cliente apenas envia intenção e mostra modificação autorizada. Multiplayer sincroniza effectId, magnitude e ticks/expiry; rejoin reconstrói sem reaplicar dano/custo.
- HUD: ícones autorais positivos/negativos, contraste, texto/nome, stacks e tempo restante, tooltip/foco, aviso de aplicado/removido/imune, indicador de stat relevante. Efeitos discretos no mundo ligados ao actor, não cobrir combate; reduced motion não muda simulação.
Aceite: testar cura, buffs, debuffs e cleanse com resultado medido em stats/HP/velocidade/dano/recarga; início, boundary de expiração, tick, cap, immunity, stacking e cleanup; uso de item em browser e coop, UI reflete duração real. Não aprovar por tooltip.
AUX09 — polimento visual e integração da progressão
Manter linguagem Field Atlas original, com qualidade de interface de jogo. Pokédex visual de cards/retratos, conquista com ícones e progresso, loja com categorias, bolsa com grade de slots e detalhes úteis; tabs claras e navegação consistente. Raridade pela borda/texto/ícone, não só color; tooltip para chances de fonte quando útil, sem prometer que drop raro é certo. Badges/efeitos somente quando informativos. Não copiar visual exato de PokéBonk. Use ícones originais ou autorizados, placeholders neutros somente se declarados indisponíveis.

Feedback conectado: registro novo; recompensa pendente/confirmada; conquista desbloqueada/claim; item raro coletado; compra/venda; buff/debuff; evolução. Fila de toasts com prioridade, deduplicação e tempo, não cobrir hotbar/combate/CTA. Menus de preparação/coleção/Pokédex/loja/bolsa com content scroll controlado, header/footer sem clipping, foco/teclado/Escape, overlay não vaza para ataque e online não pausa. 1366×768, 1280×720, 1920×1080, 2560×1440, escala HUD/zoom, reduced motion e contraste.

Aceite: screenshots comparáveis reais, nenhuma tab sem rótulo/CTA fora da tela, estados loading/empty/locked/reject, nenhuma informação falsa sobre rarity/chance/effect.
AUX10 — consistência, QA e entrega
Usar persistência/contratos existentes: versão do conteúdo, profileId, runId, stable ids e event ledger. Migration tests com saves antigos, rollback seguro. Fastify schema validation e auth/ownership; Postgres real QA para transações e idempotência, não por tick. Stable offline e coop; cross-client race tests (claim, buy/sell, pickup, chest, consume), reconnect e reload.
Matriz mínima
Área	Unit / integração	Playwright real
Pokédex	Seen/registered/owned, form/species, dedup, counters, migration	Avistar→capturar→extrair→registro/reload
Conquistas	Boundary, repeated event, unlock/claim atômico	Cumprir tarefa→avisar→claim→ver saldo/item
Loot	Percentuais/weights/zero/quantidade, distribuição e source ownership	Baú e KO→drop→coletar→extração
Loja	Preço/qty/stock/cap, saldo, idempotência, race	Comprar/vender/rejeitar→bolsa correta
Bolsa	Use/equip/carry cap/refund, overflow, satchel	Loadout→usar item, consequência real→reload
Status	Tick, expiry, cap, refresh, immunity, cleanse, cleanup	Aplicar buff/debuff→medir efeito→expirar/remover
Visual	Componentes e labels reais	Viewports, scroll, menus, feedback e hotbar
Coop	PostgreSQL e protocolos, race e reconnect	Dois clientes reais, loot/claim/compra/uso sem divergência
Executar pnpm qa:all e subcomandos existentes (boundaries, typecheck, lint, unit, integration, assets, sprites, docs, build, E2E), registrar comandos, browser/hardware, contagens, duração, falhas/retentativas. Adicionar casos com controles reais; fixtures e seeds isoladas para bordas raras, não modificar HP/XP/loot pelo console durante playthrough de referência. Revisar screenshots/clipes de fato, não só criar arquivos. Performance do motor de status e drops com carga representativa: número de entidades/efeitos, frame/tick time, memória, pooling/culling e efeitos. GPU física/soak quatro jogadores 90 min/playtest humano são gates distintos, se não disponíveis marcar pendentes.

Documentar em docs/qa/progression-economy/ (adapte padrão), GDD/SPEC/ADR, catálogo e regras de chance, fórmula e tabelas versionadas, shop/loot/ledger/Pokédex/status; atualizar phase-status/handoff, docs/prompts índice e mini wiki. .agents/ e CLAUDE.md/AGENTS.md skills/regra: Pokédex baseada em fatos; achievements idempotentes; loot chance condicional vs absoluta; caps/commit/ownership; buffs por tick; UI não determina domínio; Playwright e provenance. DDD/Clean Code e boundary tests, evitar arquiteturas duplicadas. Logs/traces/reports/caches/dumps pesados fora Git, não limpar trabalho local, não push sem autorização.
Aceite final
- Pokédex e conquistas são progressão persistente legítima, sem contadores falsos ou recompensa duplicada.
- Loja/bolsa têm variedade funcional com compras, vendas, loadout, uso e caps reais.
- Baús/mobs/recursos têm chances versionadas testadas e fluxo de drop/pickup/extração, sem duplicação, restrições preservadas.
- Buffs/debuffs e cleanse afetam simulação e expiram corretamente.
- Interface original legível, feedback e screenshots em gameplay.
- Matriz de evidências, resultados reais, limitações e status PASS/PARCIAL/FALHA/BLOQUEADA. Não declarar PASS com features somente visuais; não esconder lacunas. Classificação técnica conforme projeto, sem certificar GPU física/humanos não testados.
Execute os ajustes agora, começando pelo diagnóstico e catálogo. Priorize integridade e ciclo completo antes de criar mais itens/conquistas. Ao terminar, apresente mudanças implementadas, decisões de probabilidades e tuning, testes e melhorias visuais antes/depois, e o que permanece pendente.