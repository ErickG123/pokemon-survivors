# Matriz de aceite executável (preencher com evidências reais)

Use esta matriz como checkpoint, não como relatório pré-aprovado. Indique ambiente, seed, commit, contentVersion, teste/reprodução, screenshot/trace/relatório, status e limitação. Fases anteriores permanecem conforme seus relatórios.

| ID | Validação mínima no jogo real | Fase |
|---|---|---|
| HOTFIX-AUTO-01 | Auto ligado + alvo elegível/alcance/LOS: sem input de ataque ocorre hit e HP muda com anim/FX; auto OFF não ataca; manual funciona | P90A |
| HOTFIX-AUTO-02 | Sem alvo, parede, aliado/KO, cooldown, loading/pause: não gasta nem ataca; manual/auto sem double-cast | P90A |
| HOTFIX-CAP-01 | Tentativa com item/HP/target válido, efeito e resultado de captura pendente; extração e coleção persistem após reload | P90B |
| HOTFIX-CAP-02 | Rejeição não gasta, falha válida com política explícita, sem item, disputa, retry e derrota sem duplicar/grant indevido | P90B |
| HOTFIX-DODGE-01 | Esquiva move em direção real, trail/anim, collider respeitado, estado/recarga/janela proteção verificáveis | P90C |
| HOTFIX-JOURNEY | Novo perfil completa run usando os três sistemas, resultado e volta à base | P90C |
| CONTENT | Catálogo ativo sem ID/ref/asset/learnset/evolução inválidos; versionado e offline | P91/P97 |
| XP | XP de run separado de permanente, level up legítimo, extração/reload/derrota e upgrade | P95 |
| EVO | Requisito + escolha + efeito + stats/forma/moves/persistência; tentativa proibida rejeitada | P96 |
| MOVES | Aprender, trocar/equipar, usar habilidade de slot real, cooldown/compat/locked e reload | P97/P98 |
| COMBAT | Dano físico/especial, imunidade/status, hit timing, telegraph, VFX legível, auto/manual e AI | P93/P94/P99–102 |
| BAG | Abrir bolsa e equipar/usar item real, stack/capacity/qty/protected, hotbar e save | P103/P103A |
| LOOT | Derrotar/coletar drop visível no mundo, satchel pendente e resultado correto, duplicate/derrota | P103B |
| SHOP | Comprar/vender em NPC com saldo/stock real, rejeição, cancel, retry e persistência | P103C |
| ACHIEVEMENTS | Desbloquear por fato real, visual/progresso/claim único, secret/replay/reload | P103D |
| BALANCE | Métrica DPS/TTK/XP/economia por perfis/tiers com seeds/antes-depois e gameplay | P104/P105 |
| CAMPAIGN | Playthrough capítulos reais, side quests, missões/extração/retry, progress sem softlock/grind obrigatório | P106/P107/P114 |
| WORLD-01 | Inventário de cenários, scorecards, screenshots revisados e trajetórias por mapa | P106A |
| WORLD-02 | Blender gera/exporta/importa GLB real, nav/colisor/ground/água/portal/spawn e visual melhorados | P106B |
| ENCOUNTER | Nenhum mítico/lendário/restrito em spawn normal, exclusivos só por gate/POI/arena/reward | P101/P108 |
| HUB | Loja/treino/recuperação/evolução/NPC/contrato reais no mapa, retorno/checkpoint | P109 |
| UI | Roster e preparação funcionam, auto/capture/dodge/loot feedback, CTA visível, viewport/controls | P110/P110A |
| LEARNING | Tutorial real e wiki sincronizada/offline, skip/replay, spoiler e remap | P111 |
| COOP | 2/3/4 clientes independentes, ledger/authority, reconexão e soak alvo 90 min | P112 |
| ENGINEERING | DDD/strict/boundaries/lint/build/test/CI, Fastify/DB, AGENTS/skills, docs/logs | P113 |
| GPU | GPU física confirmada, métricas comparáveis e cenários pesados, sem inferência por software | P114 |
| VISUAL | Review real screenshots/vídeo por mapa/estado/resolução, correções/reteste | P114 |
| RELEASE | Build real e smoke, backups/migration/rollback QA, todos gates e limitações documentados | P115 |

Gate pendente não é aprovação. Direitos/distribuição separados do release técnico. Testes humanos reportados apenas quando executados por pessoas reais.
