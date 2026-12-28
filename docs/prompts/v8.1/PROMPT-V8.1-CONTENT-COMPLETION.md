FIELD ATLAS / EXPEDITIONS — V8.1
Content Completion & Playable Quality
Fechamento das lacunas da V8, desempenho, evolução, incursões, equipamentos, eventos cooperativos e verificação real
Executor: Claude Code ou Codex, no repositório real.
IDs: C01–C13, subfases da V8.1; manter histórico P00–P158 (não renumerar).
Baseline relatado: commit local 372f12d, 28/12/2026, GitHub main ainda na V7, não sincronizado com o PC do proprietário.
Objetivo: completar conteúdo parcial, eliminar regressões e comprovar a qualidade do jogo antes de expandir indiscriminadamente a V9.
0. Instruções e situação atual
Atue como líder técnico de jogos web, especialista em TypeScript, Node/Fastify/PostgreSQL, QA Playwright, level design, Blender headless, acessibilidade e balanceamento. Execute o trabalho, não entregue apenas análise. Leia CLAUDE.md, AGENTS.md, .agents/, GDD/SPEC/ADR, phase-status/handoff, V6.2, V7, V8 e AUX-PROGRESSION-ECONOMY-01. Confirme o repositório, versão, scripts e ações realmente implementadas. Trabalhe incrementalmente; refatorar quando houver benefício, preservar engine/stack e sistemas que funcionam.
Relatório informado (não verificado neste documento)
- 499 sprites importadas; 418 espécies reportadas obtíveis (416 em campo/evolução + Marshadow e Tornadus em eventos), outras 81 em catálogo sem rota de obtenção. 474 espécies não incluídas devido à origem de sprites em jogo comercial, segundo outro trecho do relatório; não somar nem subtrair essas contagens sem auditar IDs/proveniência. Apenas 19 das quatro primeiras gerações, segundo relatório.
- 5 capítulos e 2 desafios pós-final, 7 regiões, Memorial das Lanternas, Torre do Véu, Gruta dos Ecos. Vigília da Sombra e Vigília do Vento Alto para solo. Fauna por saída até 11 espécies do habitat.
- 45 golpes, 18 tipos, 9 efeitos, equipe até 3, captura, evolução automática, treino/domínio; grama alta, baú, frutas/ervas/minério/pesca, noite e chuva; 20 itens (13 na loja), 5 tiers, 32 conquistas, pesquisa, clínica, comércio, bolsa, buffs/debuffs.
- Online 2–4 participantes, conta, salas, reconnect, desafio diário/ranking, Expedição/Defesa/Guardiões e 3 incursões. Não presumir suporte a Sem fim/Treino online se não anunciado.
- 230 unit, 2 integração, 27 browser E2E reportados PASS; testes curtos 2/4 clientes, campanha inteira. Gruta e Tornadus apenas em simulação, não browser. Soak V8 ainda não executado (90 min anterior V6.2).
- Floresta, Caldeira e Observatório ~15–20% mais lentos que V7 em GPU software. Sem GPU real/Windows/leitor de tela/humanos.
- Agente distraído perde caps. 4–5, Torre, Gruta e eventos; atento vence quase sempre. Isso não comprova balanceamento humano.
- Evolução automática, sem adiar/ramo; eventos restritos solo; ferido/KO efeitos procedurais por ausência de sprites autorizados; som simples.
- Pendentes Caverna da Brasa, Santuário dos Ventos, Cripta das Marés, Câmara do Horizonte, interiores e embarcadouro, equipamentos, música, controle/toque, recuperação de senha.
Restrições
- Preserve commits/diffs/saves/IDs/coleção/economia/progressão e contracts. Sem reset/clean/force push ou alterações em banco real, não publicar/push sem autorização expressa. Trabalhar em DB/perfil QA isolado.
- Use recursos de personagens fornecidos/autorizados e com proveniência compatível com o uso. Não extrair, remontar, obter ou mandar incorporar sprites/modelos/mapas/música de jogos comerciais sem permissão; não recriar elementos específicos de outros jogos. Para assets sem autorização ou faltantes, marcar indisponível, substituir apenas por arte neutra original se design exigir, não simular Pokémon reconhecível. Cenários, efeitos, interfaces, áudio e iconografia próprios. Informação factual permitida da PokéAPI não autoriza seus sprites/artes. Não prometer cobertura de espécies por dados ausentes.
- Manter lendários, míticos e classificação unknown fora de todos pools normais, mesmo fallback, random habitat, pesca, mob/dungeon, drops e coop. Eventos exclusivos somente por gate e species/formId explícitos.
- TypeScript strict, DDD pragmático, Clean Code/SOLID, boundaries, Fastify schemas e core determinístico. Estender contratos/renderer/UI, não duplicar motores ou reescrever stack. UI não determina resultado RNG, reward, stats ou autorização.
- Nenhum resultado, tempo, GPU, teste humano ou cobertura inventado. Fixtures/seed determinísticas isoladas, playthrough principal por controles reais; não manipular HP/XP/itens para fingir que jogou. Não afrouxar testes.
- Valores, nomes e políticas novas abaixo são propostas; ratificar contra design atual e documentar overrides. Não desconsiderar boas decisões já existentes.
Sequência
Fase	Entrega
C01	Preservação e sincronização segura do baseline
C02	Catálogo, disponibilidade real e procedência
C03	Diagnóstico/regressão de performance
C04	QA ausente de Gruta e Tornadus
C05	Evolução opcional, ramificada e feedback
C06	Eventos especiais cooperativos
C07	Balanceamento de dificuldade e onboarding
C08	Quatro incursões pendentes
C09	Interiores 3D e embarcadouro
C10	Equipamentos funcionais
C11	Acessibilidade, controles, som e conta (lote opcional)
C12	Testes integrados e playtests
C13	Documentação, release candidate e handoff
Gate A (C01–C04): estado preservado, catálogo auditado, baseline de performance e lacunas E2E comprovados. Gate B (C05–C07): evolução, coop e dificuldade consistentes. Gate C (C08–C10): fechar conteúdo pendente por fatia completa; não escalar antes de regressão resolvida ou justificada. Gate D (C11–C13): validações e limitações. Se bloqueio externo impedir GPU/soak/humano, registrar, continuar trabalho independente, não certificar release plenamente.
C01 — checkpoint, Git e entrega ao ambiente do proprietário
Verificar git status/log/branch/upstream, existência e ancestralidade de 372f12d, diferenças reais com HEAD e referência remota conhecida (pode estar desatualizada). Conferir alterações não commitadas e arquivos ignorados necessários. Proteger trabalho local; não criar um clone que perde untracked. Verificar secret scan (não imprimir segredos), dependências/lockfiles, GLBs e manifests, provenance, tamanhos e arquivos temporários. Não incluir .env, dumps, logs, caches, dados reais e material sem permissão de distribuição.

Preparar entrega revisada: diff estatístico e lista de commits, instrução de integração segura (branch revisada e merge/pull somente após confirmar árvore limpa/backup), backup privado dos arquivos legítimos, teste de build fresco em checkout isolado. Se necessário, oferecer bundle/patch revisado de código e arquivos permitidos que não contenha assets sem autorização ou segredos. Não incluir histórico com material restrito em artefato de transferência; não reescrever histórico por conta própria. Verificar restaurabilidade e dependências. Commit local conforme autorização/política, push somente após autorização expressa e revisão de destino/proveniência; sincronização remota não acontece apenas porque relatou hash. Não sobrescrever o PC do usuário.

Aceite: status do commit/branch/PC/remoto conhecido com evidência do que é verificável, versão restaurável e buildável; entrega/transferência efetiva só marcar PASS se realmente realizada e confirmada.
C02 — auditoria das espécies e catálogo obtível
Criar relatório por speciesId + formId (distinguir sprites/frames, espécies únicas e formas):
- registro de dados factuais, asset/frontend readiness, proveniência e autorização do uso/distribuição;
- estágio de descoberta, spawn comum/elite/dungeon/evento, captura, evolução, starter/gift se existente, condição/gate, habilidade e técnicas;
- classificação restrita e por que não obtível (evento não disponível, forma inválida, falta asset, sem branch, exclusividade planejada).
  Reconciliar 499, 418, 416, 2 especiais, 81 e 474 sem confundir unidades; contar por conjunto, não somar listas sobrepostas. Defender invariant: cada espécie rotulada “obtível” tem pelo menos uma rota real alcançável e permitida (direta ou cadeia de evolução); grafo validado a partir de starters/capturáveis/eventos. Unknown falha fechado. Não tornar 81 espécies obtíveis por spawn genérico. Criar conteúdo exclusivo apenas para IDs autorizados e completos, sem obrigatoriedade de liberar catálogo inteiro.
Pokédex: descoberta/registro/owned separados, formas/espécies e denominador de progresso definido por escopo acessível (incluindo gates conquistáveis, não placeholders). Conteúdo planejado/inacessível separado e sem spoiler. Corrigir índices, descrição, filtros, progresso de achievements e saves antigos sem inventar registros ou remover criaturas legitimamente possuídas.

Aceite: números reproduzíveis e versionados, todos IDs anunciados obtíveis têm caminho verificado, nenhuma classificação restrita em pool comum, nenhum asset sem autorização em entrega distribuível.
C03 — desempenho: recuperar regressão da V8
Comparar V7 e V8 em checkouts/fixtures isolados e builds otimizados, mesmo browser/driver/preset/resolução/cena/seed, mesma duração, carga de inimigos e aquecimento. Reproduzir 15–20% em Floresta, Caldeira, Observatório; medir p50/p95/p99 frame time (ms, não confundir percentual FPS), CPU/tick, draw calls, triangles, texturas/memória, GC, load/network e transições. Identificar se diferença vem de fauna/atlas maior, vegetação, batching, iluminação/chuva/água, status/drops, HUD, queries de spawn, cargas/preloads ou recursos mantidos; não assumir causa. Distinguir GPU software/física. Usar baseline V7 real quando disponível, caso contrário relatar comparabilidade limitada.

Otimizar por evidência: instancing/material share/LOD, culling, pooling de efeitos/status/drops, evitar loops/alloc, updates React somente quando necessários, preload seletivo/cache, liberar chunks/texturas/GLB/sprites após saída, evitar rerender por tick, escalonar efeitos por preset. Se random fauna busca muitos recursos no início, carregar combinação real com fallback autorizado e prefetch seletivo; não carregar todos assets desnecessariamente. Presets baixos preservam hit/telegraphs, chão e UI. Usar budget por mapa e workload, comparar screenshot para garantir que otimização não removeu gameplay. Testar mapa mais pesado, chuva/noite, equipe completa, vários inimigos, dungeon, trocas de região repetidas. Verificar tick de servidores e memória depois do warmup.

Meta proposta: recuperar baseline V7 sob carga equivalente ou justificar custo visual/funcional com métricas e preset; p95 16,7 ms no perfil desktop alvo se viável, 33,3 ms mínimo suportado conforme hardware ratificado. Não anunciar garantia universal 60 FPS. GPU Windows só evidência quando real.

Aceite: comparação medida antes/depois, regressão explicada e mitigada/priorizada, nenhum corte de funções/legibilidade, limites de hardware descritos.
C04 — provar a Gruta dos Ecos e a Vigília do Vento Alto
Não ampliar conteúdo antes de verificar os dois fluxos pendentes. Usar Playwright Chromium real e controles de jogador, conteúdo/seed reproduzível (fixture de perfil elegível para este teste, sem conceder vitória). Para Gruta: acesso/unlock, entrada, percurso, coleta/puzzle/guardião, falha/retry, extração, resultado e persistência; testar colisões, câmera, telegraph e problema histórico de boss heal na porta. Para Tornadus: pré-requisitos/trigger, entrada, ataque/esquiva/captura segundo regra própria, falha/retry, sucesso ou resolução alternativa, recompensa e coleção após reload. Conferir Marshadow e demais incursões para regressão.

Testar também ausência de species restrita no habitat normal, impossível burlar gate por contrato diferente/convite, objetivo e spawn safe, custos e idempotência. Abrir e inspecionar screenshots/clipes de ação. Simulação sozinha não é PASS E2E.

Aceite: ambos fluxos completos no browser e asserts de persistência, resultados e vídeos/frames revisados.
C05 — evolução com escolha e adiamento
Preserve evolução automática em campo como opção/configuração se for experiência ratificada (não alterar comportamento antigo silenciosamente). Proposta: ao se tornar elegível, oferecer “Evoluir agora” e “Adiar” em janela segura não invasiva, com opção de preferência automática para rotas simples; caso branch múltiplo, sempre escolha explícita entre elegíveis. Não exigir interrupção de combate, coop nunca pausa servidor. Estado PENDING permanece acessível em coleção/base ou momento seguro definido. Se evolução apenas de run, adiamento expira conforme política e informar; permanente só muda em commit/extração se regra real.

Definir state machine eligibility→pending→choice→commit→presentation, idempotência por creatureInstance/transitionId. Diferenciar nível de run, XP persistente, domínio/técnica e requisito. Usar evolução em dados permitidos + overrides de gameplay versionados; AND/OR de condições, forma e branch, item, contexto/tempo/troca quando suportado; condições desconhecidas bloqueadas, não fallback arbitrário. Item só consumido quando commit válido, cancelamento sem perda. Revalidar ao confirmar; evitar dupla transição e múltiplos eventos por tick. Atualizar stats/HP/hitbox/pivot/tipo/passiva/moves e assets autorizados preloaded, preservar identidade/cooldown/estado conforme regra. Registrar nova espécie na Pokédex sem duplicar recompensa. Animação e UI originais, sem recriar frames ausentes.

Tests: três famílias iniciais (se disponíveis), uma espécie capturada, evolução ramificada/item quando suportada, adiar e retomar, cancelar/rejeitar, condição depois de adiamento, forma final, swap, KO, reload e reconnect. Usar novo move após evolução via gameplay; validar sprites autorizadas, sombra e chão.

Aceite: jogador controla escolha quando aplicável, nenhum branch inválido, sem perda de item ou evolução dupla, persistência e HUD corretos em solo/online.
C06 — eventos especiais cooperativos
Estender as duas vigílias existentes (Marshadow/Tornadus), não criar novas até provar coop. Reaproveitar EventDefinition/EncounterDefinition. Sala host escolhe evento, worldVersion/seed e canon mission gate; todos elegíveis segundo política. Proposta padrão: grupo só entra se todos pré-requisitos cumpridos (modo ajuda pode existir apenas com regra clara sem avanço indevido). Não permitir convite liberar conteúdo restrito.

Boss com vida/ataques/dificuldade por tamanho de grupo calibrados (não simplesmente aumentar HP), telegraphs e padrões legíveis, leash/arena sem cura infinita na porta. Puzzle/fatos compartilhados idempotentes. Política de captura separada da derrota/recompensa: escolher explicitamente captura individual do participante elegível que conclui tentativa válida, arbitragem de concorrência pelo servidor, se outros participantes podem registrar avistamento/participação/repetir missão posteriormente, sem duplicar criatura ou conceder captura a todos automaticamente. Itens consumidos/reembolsados conforme regra de tentativa, não trapacear por disconnect. Reward de participação/primeira conclusão e replay por perfil, gate e ledger. Caso regra de captura especial não comporte multi, documentar decisão de design e implementar modo compatível em vez de anunciar falso suporte.

Testes integrações PostgreSQL, 2 e 4 browser contexts reais: unlock, start, combate/puzzle, tentativa de captura simultânea, queda/reconexão durante evento, extração e progressão por player, segundo clear sem reward única duplicada. Validar que espécie permanece só em encontro restrito; modos comuns não ganham spawn.

Aceite: duas vigílias jogáveis em grupo no escopo definido; injustiça e concorrência tratadas; solo preservado.
C07 — dificuldade, progressão e playfeel
Reproduzir testes robot atento/distraído com configs/seed/inputs, comparar cap. 1–5, Torre/Gruta/eventos, equipe e roles variadas. Agente distraído pode perder porque jogo exige atenção; não tornar tudo vitória AFK. Medir TTK, dano recebido, mortes, uso de itens/esquiva, falhas de telegraph, captura, tempo de missão, XP, recursos/drops e curva de equipamento/moves. Separar desafio justo de pico abrupto, inimigo invisível, spawn sobre player, cura do boss/leash, cooldown invisível e economia insuficiente. Controlar manual vs auto, early/mid/late, solo/2/4. Projetar níveis recomendados e risco/aviso no menu, checkpoints/retry quando condizente, dificuldade progressiva e onboarding contextual. Se dificuldade opcional fizer sentido, prever assist mode offline ou contrato com ajuste explícito e reward coerente, não manipular multiplayer unilateralmente.

Não balancear somente por robô. Playtest humano breve com jogador novo e experiente se disponível: aprender golpes, capturar, evoluir, explorar dungeon, reconhecer telegraph, usar cura/itens; coletar observações voluntárias (sem dados pessoais desnecessários). Ajustar parâmetros versionados e atualizar tabelas. Preserve achievements e campanha sem exploit.

Aceite: curva demonstrada por métricas; jogadores atentos têm rota viável com loadout acessível, derrota recuperável e causa compreensível; bots não equivalem a pessoas.
C08 — fechar quatro incursões restantes, uma de cada vez
Reutilizar DungeonDefinition/RegionDefinition, kit Blender original, graph, gates, puzzle/door state, collision/nav/minimapa, loot e event engine. Não reimplementar motor. Propostas de conteúdo original, ajustar a IDs/campanha. Cada mapa tem identidade/tarefa, não recolor da Torre.
Incursão	Identidade e desafio	Gate proposto
Caverna da Brasa	Galerias rochosas, calor, fissuras, termas e escolha de rota segura; guardião e minério	Caldeira desbloqueada
Santuário dos Ventos	Pátios elevados, passarelas, selos de orientação e travessia; guardião dos ventos	Progressão/chave de pesquisa elegível
Cripta das Marés	Caverna costeira, câmaras, pontes e controle de passagens aquáticas sem física falsa	Porto desbloqueado + pista/contrato
Câmara do Horizonte	Ruínas celestes, investigação, selos e arena de alto nível	Observatório + pós-campanha/progresso
Usar Blender CLI Python headless, recursos autorais, sem reproduzir mapas/elementos específicos de outros jogos. Não prometer novo Pokémon lendário se não houver asset autorizado/gate/handler; usar elite comum elegível ou conteúdo futuro não anunciado. Event link com os dois existentes somente se coerente e sem duplicar entrada/recompensa. Mecanismos particulares implementados (pressão/lava como hazard legível, ponte/door gate, puzzle simples, coleta), checkpoint/return/retry, telegraphs, distinct composition. Não exigir tipos raros para rota obrigatória. Fim do percurso e extração reais, loot tables/caps, quest unique vs repeat. Solo e coop capacidades declaradas honestamente; se coop pendente, indicar indisponível (não contar mapa completo para coop).

Gate por incursão: asset importado, visual inspeção, graph/nav/ground, combate e puzzle real, recompensa, falha/retry, E2E browser e regressão de performance. Só então próxima. Caso prazo curto, concluir mapa antes de adicionar outro placeholder; restantes PARCIAL.
C09 — interiores 3D, embarcadouro e lugares funcionais
Revisar Base Âmbar, Porto das Marés, Caldeira e outros serviços. Modelar kit autoral de casas/loja/laboratório/clínica com paredes/cobertura, bancada, portas, volumes simples, luz e props. Interiores compactos via portal/cena/camada já suportada; câmera e occlusion (teto desaparece seletivamente), colisões e anchors seguros. Usar mesmo use case de loja/serviços/treino/pesquisa e clínica, não regra duplicada. Hub seguro, NPC/placas e retorno; não forçar interações longas. Começar com centro de pesquisa/loja e porto/embarcadouro, demais conforme budget.

Embarcadouro original com cais/remadores/barco/placas próprias, serviço de transporte para área desbloqueada, pesca, contrato/loot quando permitido. Não viagem gratuita para região trancada. Água/shader estável, suporte ponte/cais e camadas de ground corretas. Testar entrada/saída, camera, nav/companion, coop e save return anchors. Não criar sistema de veículos pilotáveis só por cenário.

Aceite: interiores e cais usados pelo jogador, serviços e travel de fato funcionam, screenshots/percursos, performance medida. Parciais claramente identificados.
C10 — sistema de equipamentos simples e funcional
Implementar um MVP de equipamentos carregados/portados, com identidade e ícones próprios, antes de acessórios visuais vestíveis. Proposta: 1 slot por criatura (ampliar só após tuning) para amuleto, talismã, bracelete/insígnia de campo ou outros itens de suporte; não criar roupa/sprite overlay que altere arte protegida. Se usuário desejar aparência vestível, usar visual genérico original independente do sprite (ícone/halo discreto) e só assets autorizados. Não adicionar gear sem handlers funcionais aos 20 itens atuais.

ItemDefinition existing + EquipDefinition com slot, requirements, stat/effect/passive tags, tier, source e provenance. Inventário, equipamento por creatureInstanceId, compatibilidade, ownership/quantity, equip/unequip em hub/contexto permitido, item reservado não vendido; stats derivados de fontes e ordem de modificadores estável; não stack por re-equip, swap, evolução ou reconnect. HP/cooldowns preservados conforme policy. Não permitir multiplicador infinito, exclusividade e caps. Novos gear obtidos por loja/drops/dungeons/achievement conforme raridade e economia atual, sem confundir item lendário/espécie. Balancear com 45 moves e 9 status; distinguir equipamentos e buffs temporários.

UI: slot no perfil da criatura, opções elegíveis/locked, comparação real antes/depois (atributos, passiva, efeito, restrições), equipar/remover, erro e refresh. Testar item de cada categoria efetiva, compra/drop → bolsa → equip → efeito em combate → desequip → reload, ownership e race coop. Só exigir display estético aplicado ao personagem se suportado/autorizado.

Aceite: pelo menos família pequena útil e completa, efeitos verificáveis, buffs/debuffs consistentes, sem item fantasma/duplication ou power creep.
C11 — acessibilidade, som, controles e conta
Este lote é opcional/independente e não deve atrasar correções críticas. Não inventar suporte que não existe.
- Leitor de tela: landmarks/labels/semântica, foco modal/menus, teclado, estados/feedback acessíveis, texto/forma além de cor, ARIA live não spam. Testar manual de leitura de menu, Pokédex, loja e evolução com leitor real Windows quando disponível; automação complementa. Canvas tem limitações inerentes; documentar escopo de gameplay acessível, não prometer WCAG integral.
- Controle: proposta MVP gamepad via API/browser suportado e controles configuráveis, deadzone, navegação em UI, reconnect, mesma action map que teclado; teste dispositivo real se possível. Touch é escopo separado mobile, protótipo adaptativo apenas se capacidade e performance justificarem; não forçar agora.
- Som: auditar volume, mute, categorias (SFX/UI/ambiente/música), respeito a autoplay/prefs. Se música entrar, apenas composições originais ou arquivos autorizados pelo proprietário, sem reconstruir melodias, temas ou instrumentos reconhecíveis de jogos existentes; se não houver recurso original permitido, manter efeitos e registrar pendência. Não substituir por trilha clássica.
- Recuperação de senha: só se fluxo de conta real e infraestrutura autorizada. Token único com TTL, hash, invalidar após uso, retorno genérico contra enumeração, rate limit, sessão/renewal conforme política, entrega de email autorizada com testes em ambiente QA; nenhuma informação sensível em logs. Se SMTP/serviço não disponível, não prometer recuperação funcional; documentar dependência. Não contratar/enviar mensagens reais sem autorização.
Aceite: validar cada capacidade oferecida e documentar o que falta. Não confundir opcional com gate de release funcional já existente.
C12 — rodada integral de QA, validação física e soak V8.1
Executar scripts reais pnpm qa:all (boundaries, typecheck, lint, unit, integração PostgreSQL, assets, sprites, docs, build e E2E), registrar versão/seed/hardware/browser/contagens/duração/erros. Manter 230+2+27 como baseline informado, não meta fixa de quantidade; não excluir regressões. Testes adicionais:
- catálogo, obtainability, forms, pools restritos, Pokédex/achievements; compra/loot/bolsa/buffs e nenhuma duplicação;
- capítulo/dungeon/event gates e campanha inteira, derrota/retry, extração;
- browser Gruta/Tornadus, todas incursões adicionadas, evolução adiada/branch, equipar e efeito real; jogadores 2/4;
- interiores/embarcadouro, collision/ground e serviços; viewport/UI, clipping, focus/cooldown, reduced motion;
- reconnect durante captura, evolução, loot, puzzle e equipamento; versão de mundo, reward ledger e integridade após reload;
- profiler e transições com novos mapas, memória estabilizada, FPS/frame-time/tick/hardware.
Soak real de 90 minutos contínuos com quatro clientes efetivamente ativos na V8.1 e Postgres QA: alternar expedições, dungeons, 2 eventos, compras, captura, evolução/equipamento, reconnect e resultados, métricas de sessão e ledger final. Teste automatizado não equivale a humano; não reaproveitar soak V6.2 como evidência V8.1. Se ambiente não permitir, marcar pendente com roteiro reproduzível.

Windows com GPU física: instalar/verificar build no ambiente do usuário somente quando autorizado, registrar modelo/driver/browser/CPU/VRAM/res/preset; testar Floresta, Caldeira, Observatório e dungeons, equipe/chuva/carga. Medir p95 frame/tick e load, não extrapolar SwiftShader. Leitor de tela e playtest com pessoas (novo/experiente) se disponíveis, tarefas reais e feedback. Caso ausentes, não criar resultados.

Aceite: suíte existente e nova verde sem regressões críticas; screenshots/vídeos inspecionados (se não acessíveis, indicar); gates externos separados e honestos.
C13 — consolidação, docs e handoff
Organizar este prompt em docs/prompts/v8.1/ ou padrão real, índices, phase-status/handoff e docs/qa/v8.1/. Atualizar GDD/SPEC/ADR, catalog/provenance/obtainability, unlock, evolução, eventos coop, novos mapas, gear, performance, roteiro de testes físicos, manual/wiki. Estender .agents/ e CLAUDE.md/AGENTS.md para regras reutilizáveis (spawn exclusivity, branch/adiamento, event capture race, dungeon gate per map, equip modifiers, profiling comparable, QA browser). Preserve arquitetura limpa, TypeScript strict, modularidade e API; não duplicar rules/skills. Manter *.log, reports/traces/cache/dumps/DBs fora Git, evidências sanitizadas, secret scan e paths reais. Não push sem autorização. Repetir regressão final.

Relatório final por C01–C13: PASS/PARCIAL/FALHA/BLOQUEADA, requisitos e evidências, commits/diff, estado Git local/remoto/PC, catálogo (contagens por conjunto), gameplay antes/depois, performance V7/V8/V8.1, testes browser/DB/soak/hardware/humanos, limitações e responsável. Enumerar cada incursão e evento realmente implementado/testado, não usar “tudo concluído” baseado em testes parciais.

Classificação: NOT_PLAYABLE se falhas críticas; PLAYABLE_WITH_LIMITATIONS se loop principal funciona e faltam conteúdo ou gates externos; READY_FOR_CONTROLLED_PLAYTEST se escopo funcional e visual testado, pendências humanas explicitadas; classificação validada superior só com critérios completos. Não inferir autorização de publicação.

Comece preservando 372f12d e comparando o desempenho. Conclua C01–C07 antes de criar novos conteúdos grandes; depois feche dungeons uma a uma, interiores e equipamentos. C11 é extensão independente, não motivo para atrasar correções. O resultado esperado é um jogo mais completo, equilibrado e comprovadamente jogável, não uma lista maior de funcionalidades parcialmente implementadas.