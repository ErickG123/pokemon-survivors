FIELD ATLAS / EXPEDITIONS — V8
World Discovery, Habitats & Special Encounters
Prompt mestre para Claude Code — expansão de regiões, recursos, eventos, masmorras, evolução e polimento visual
Tipo: implementação de expansão integrada, com SDD e QA de jogo real.
Fases propostas: P145–P158 (usar IDs se livres; caso contrário registrar equivalência sem sobrescrever histórico). Esta expansão depende da estabilidade funcional dos fluxos anteriores.
Executor: Claude Code na raiz do projeto real. Utilizar o modelo e esforço selecionados pelo proprietário. Não alterar essas configurações automaticamente.
Repositório: Field Atlas / Expeditions (historicamente D:/pokemon-survivors). Use os paths reais.
0. Missão e baseline
Atue como engenheiro sênior de jogos web, game designer de exploração RPG 2.5D, level designer, technical artist Blender, engenheiro TypeScript/Node/Fastify/PostgreSQL e QA Playwright.

Faça implementação real. Não entregue somente um GDD, dados de API em JSON, modelos sem função, ícones que não interagem ou um relatório com o nome dos sistemas. Refine o jogo que existe, não reinicie projeto/engine nem duplique os sistemas da V7. O objetivo desta V8 é um mundo memorável, com rotas, habitats, recursos coletáveis, serviços e acontecimentos especiais que motivem exploração, captura e progressão.

Leia CLAUDE.md, AGENTS.md e regras/skills escopadas em .agents/, GDD, docs/production/phase-status.md, handoff, QA e prompts V6.2/ST01–ST12, World Overhaul V2, Visual Polish e V7/P128–P144. Confirme o que foi efetivamente executado. Se a V7 estiver em andamento, evitar editar módulos concorrentes; finalize dependências ou integre esta expansão ao planejamento. Não declarar fases antigas PASS automaticamente.
0.1 Observações das imagens atuais
As screenshots do usuário mostram evolução em relação ao primeiro protótipo: folhagem/grama, terreno texturizado, água, ponte, ruínas, minimapa circular, HUD com ícones, indicadores de alvo, captura e coleta, menus em identidade de pergaminho/atlas. Preserve essas melhorias antes de redesenhar.

Investigue, em vez de assumir causas:
- Floresta com poucos tipos de planta/árvore/props, rotas ainda repetitivas e recursos apresentados como objetos genéricos. Outras regiões mostram coleta e baú com apresentação semelhante.
- Elite, inimigo e companheiros muito próximos de HUD/indicadores e oclusão de árvores. Mensagens de tutorial, boss, interação e captura podem disputar espaço.
- Preparação de expedição: uma aba de modo aparentemente sem texto, duas colunas e cards com conteúdo inferior cortado pelo rodapé, CTA “Entrar na floresta” embora outra região esteja selecionada, possíveis problemas de alinhamento/estados de contraste.
- Coleção: comparação Quaxly/Quaxwell e nível de técnica 3 com XP visível; é preciso distinguir nível de técnica, nível da expedição, nível persistente e requisito de evolução. Não há evidência de falha de evolução só pela screenshot.
- Indicador “Captura garantida” precisa significar chance efetivamente 100% conforme política real, não mero rótulo de alvo elegível.
- Base & Serviços mostra preparo clínico de 10 créditos com recuperação do primeiro membro derrotado a 40% HP na próxima saída; suprimentos de +2 esferas por unidade até cinco por saída e +15 HP máximo até três kits. Tratar como comportamento informado pela UI, validar em domínio, não substituir por cura permanente arbitrária ou zerar estoques.
Baseline vindo de imagens e relatos, não testes realizados neste prompt. Reproduzir cenários reais e documentar problemas confirmados.
0.2 Restrições
- Preserve trabalho local, commits/working tree, saves, roster, itens, XP, capítulos, compras, protocolos e IDs estáveis. Sem reset/clean destrutivo, reescrever Git, excluir banco real, publicar ou push sem autorização. Proteja alterações antes de editar.
- Use stack, engine, scripts e pipeline existentes. Node/TS/Fastify modular, PostgreSQL real para online. DDD pragmático, Clean Code, TypeScript strict, boundaries, core determinístico offline/online, UI e renderer consumidores do estado. Não transformar jogo em CRUD ou microserviços.
- Crie ambientes, layouts, arquitetura, props 3D, texturas, símbolos, UI, narrativa e efeitos originais que remetam a princípios gerais dos RPGs clássicos: rotas, grama alta, áreas aquáticas, vilas, torres, cemitérios, cavernas, templos, segredos e guardiões. Não reproduzir mapas, tilesets, layouts de andares, cenas, personagens/artes, modelos, trilhas ou elementos gráficos específicos de jogos existentes. Sem extrair assets de ROMs/sites. Recursos de Pokémon somente os já fornecidos/autorizados para o uso; não gerar frames ou modelos protegidos faltantes. Dados factuais permitidos não conferem licença sobre arte/música/texto. Não copiar descrições longas; escrever descrições próprias.
- Míticos/lendários e classificação desconhecida ficam fora de TODOS os pools comuns, inclusive hordas, pesca, evento de enxame, dungeons comuns, fallback e spawn procedural. Encontros restritos somente por definição exclusiva e gate explícito; preservação de roster existente.
- Conteúdo não implementado não deve ser apresentado como jogável. Capabilidade real, assets autorizados, handlers e testes são requisitos para exposição. Evite quantidade de mapas superficial.
- Nenhum resultado QA inventado. Reprodução por controle real no navegador, integração real com DB de QA, antes/depois revisados. Sem substituir gameplay por laboratório, manipulação de estado durante playthrough ou simplesmente criar screenshot.
1. Planejamento
Fase	Entrega
P145	Auditoria V7 e catálogo de conteúdo
P146	Integração expandida de dados PokéAPI
P147	Atlas, rotas, acessos e progressão regional
P148	Kit Blender de flora/props/interações
P149	Habitats, grama alta, recursos, pesca e coleta
P150	Vilas, interiores e serviços
P151	Motor declarativo de masmorras
P152	Torre Espectral e Memorial das Lanternas
P153	Cavernas, ruínas e templos especiais
P154	Eventos de campo, lendários e míticos
P155	Evolução, moves, captura e progressão consistente
P156	Polimento UI/HUD, mapa e coleção
P157	Integração coop, persistência e balanceamento
P158	QA, documentação, skills e entrega
Gate inicial: estabilidade de campanha/economia/coop/moves e saves da V6.2/V7 avaliada, regressões críticas corrigidas. Gate piloto: uma rota interativa e uma masmorra vertical slice completas, antes de ampliar outras. Gate final: cada região/evento publicamente ofertado funciona do desbloqueio ao resultado/reload.
P145 — auditoria, planejamento e catálogo
1. Iniciar build real, jogar do menu ao hub/expedição, coletar screenshot/clip do estado atual, listar regiões, quests, restrições, POIs, serviços, espécies/formas/frames autorizados, itens e handlers, evolução e cap. Identificar ativos que já podem ser reutilizados.
2. Conferir progresso da V7 e STs. Reproduzir problemas visuais citados, captions de captura, diferença de nível e evolução, loadout e preparo clínico. Registrar causa real, severidade, requisito e teste. Criar backlog P0 (integridade/softlock), P1 (fluxo essencial), P2 (polimento/conteúdo).
3. Mapear world IDs reais: Floresta de Âmbar, Bosque/Trilha Norte, Bosque/Trilha Sul, Porto das Marés, Base Âmbar, Vila da Caldeira, Observatório Esquecido, e demais existentes. Não renomear nem apagar sem migração. Confirmar relações de capítulos e nomes exibidos.
4. Propor roadmap de conteúdo pequeno mas completo: rota de bosque viva, torre/memorial, caverna e santuário, com mechanics e rewards distintas. Novas zonas podem ser subáreas de regiões atuais, sem obrigatoriamente criar mundo gigante. Definir esforço/budget visual, reuso de kit e requisitos de captura/raridade. A priorização abaixo é proposta a adaptar ao GDD.
Aceite: mapa de dependências real e plano versionado, não adicionar duplicatas ou conteúdo antes de estabilizar críticos.
P146 — PokéAPI: dados e ecologia, não assets de cenário
Documentação oficial consultada: https://pokeapi.co/v2 (API v2), https://pokeapi.co/v2/openapi (schemas) e https://pokeapi.co/v2/openapi/operations/pokemon_encounters_list. A documentação deve ser conferida antes de alterar integração, pois cobertura e campos variam. Não confundir dados de jogos diferentes nem assumir completude.
Recurso REST /api/v2	Dados relevantes / aplicação
region, location, location-area	IDs, relações de região/área, encounters de referência; usar como pesquisa de habitat, não plantas de mapas
pokemon/{id}/encounters	version_details, métodos, condições e níveis quando disponíveis
encounter-method, encounter-condition, encounter-condition-value	Classificar métodos e condições (grama, água etc. conforme dados reais)
version, version-group	Identificar versão/política de ingestão e learnsets; rastrear proveniência
pokemon, pokemon-species, pokemon-form	stats/tipos/variedades, evolução/habitat quando disponível, growth rate e capture_rate, is_legendary/is_mythical da species
evolution-chain, evolution-trigger	Cadeia ramificada e condições; mapear regras implementadas e restrições
move, ability, type, growth-rate	Catálogo factual, balanceamento/XP/condições, não execução automática de regras
item, item-category, item-attribute	Classificação e efeitos/dados quando presentes; implementar handlers e preços próprios
berry, berry-firmness, berry-flavor	Relação com item, crescimento, colheita e características conforme geração
Não existe nesses recursos um kit de modelos 3D de árvores, plantas, mesas, casas, torres, mapa completo, tileset, geometria de cenário ou script de puzzle. A referência a sprites de item não autoriza download/reutilização de arte. Criar props e ícones originais, aproveitar recursos já autorizados. Não copiar descrições ou números de preço/chance de forma cega.
Pipeline
- Aproveite importador/cache TypeScript já existente; separar raw versionado → normalização/validação → curated game content. Criar provenance manifest com recurso/ID/versão/API, data de importação, checksum, relação species/form, campos incompletos e overrides de game design. Sem rede na partida, reload, evolução ou escolha de item: offline funciona com snapshot local válido.
- Obter apenas subset necessário, pagination, cache, concurrency limitada, retry/backoff e respeito à política de uso da API. Não baixar tudo a cada start/build. Não fetch de assets externos sem autorização. Aberturas de endpoint de debug/ingestão restritas.
- Separar ids canônicos externos de ids internos estáveis. Nulidade e variantes desconhecidas não viram defaults silenciosos; reject/skip com diagnóstico. Dados incompletos de habitat/encounter são tratados como ausência, não prova de que espécie não existe naquele bioma.
- Selecionar política version-group e versão por categoria; uma espécie moderna pode não aparecer em dados de encontros clássicos: completar curadoria manual por tipo/habitat coerente, sem afirmar que foi encontrada na API. Não misturar todas as chances de diferentes jogos como se fossem um único pool. Raridades/chances/níveis do Field Atlas são decisões próprias calibradas.
- Evolução: mapear alternativas e conjunto de condições de cada branch (OR entre alternativas, AND dentro da condição, quando aplicável ao schema), distinguish min_level/game level vs run/technique rules. Não aproximar condição desconhecida por “qualquer nível”.
- ItemDefinition: itemId, externalRef opcional, categoria, stack/caps, valor, uso/handler, condições, efeito, icon original/autorizado, provenance e availability. Item sem handler não pode ser drop, compra ou equipável interativo. Em dungeons e quests algumas chaves não são comercializáveis.
- SpeciesEncounterProfile: species/formId, restrição legendary/mythical/unknown, habitats, faixa de nível, comportamento, rarity tier, encounters permitidos, asset readiness. Restrição fail-closed.
Aceite: fixture de importação, nulidade/IDs/branches/versões validados, rerun/cache reprodutíveis e partida sem internet externa. Relatório de cobertura de itens/espécies/formas e dados indisponíveis; nenhuma alegação de cobertura universal.
P147 — Atlas, rotas e desbloqueio
Aplicar a decisão anterior: Trilha Norte disponível após concluir legitimamente capítulo 1, Porto das Marés após capítulo 2. Floresta de Âmbar e hub seguro iniciais conforme dados. Demais regiões seguem world data/campanha. Não liberar por visita, seleção, vitória em contrato errado ou convite de host. Validar UI/domínio/API/coop. Mapas bloqueados visíveis no atlas com motivo (sem revelar segredo). Sinalizar novas regiões e preservar saves/recompensas legítimos.
- Rotas autorais com entrada e saída, bifurcações curtas com propósito, landmarks visíveis, gramados, áreas rochosas, águas, pontes, taludes, cercas, placas, áreas de descanso e atalhos liberados por missão. Caminhos devem levar a locais reais; não fazer cross-shaped layout repetido.
- Planejar conexões entre regiões e subáreas, graph de travel e return anchors; escolher se deslocamento é portal, viagem pelo atlas ou continuação física conforme engine atual. Uma única source of truth para mundo/campanha/minimapa. Transição de área com loading e câmera controlados, no spawn dentro de obstáculos. Evitar abertura de novo mapa com HUD antigo.
- Criar subáreas distintas: campo de grama alta, pomar, lago, trilha rochosa, caverna lateral, vila, clareira e memorial. Cada subárea tem habitat, loot, interação/descoberta própria, não apenas cosméticos.
- Informações de região: preview real, bioma, risco/nível recomendado, regiões conectadas, descobertas/contratos, recursos, avistamentos já conhecidos e eventos ativos (spoilers protegidos).
- Campanha e contratos livres não se confundem. Modo de treino/DEV separado não concede recompensas/progresso indevido. Replays de áreas já desbloqueadas com variação seed.
Aceite: novo jogador percorre rota de início e unlock correta, não acessa restrito por modo/coop/API, atlas e minimapa coesos; teste de save legado.
P148 — kit Blender autoral de cenário e vegetação
Reutilizar scripts do World Overhaul/V7, CLI oficial validada (headless, Python/bpy). Desenvolver biblioteca modular com variações, não criar tudo de novo a cada mapa. A inspiração é a função de objetos em RPG clássico, não a reprodução de um tileset. Modelar do zero.
Grupo	Elementos e variações sugeridos
Vegetação baixa	Touceiras/grama alta em manchas, flores, samambaias, ervas, cogumelos, arbustos, musgo
Árvores	Copas arredondadas/alongadas, coníferas, carvalhos estilizados, palmeiras, árvores antigas com raízes e troncos caídos
Plantas coletáveis	Frutos de cores/formas genéricas em arbustos e árvores, flores/ervas de campo, frutos maduros/colhidos
Rotas	Placas originais, cercas, estacas, caminhos de terra/pedra, taludes, rochas, pedras quebráveis somente se funcional
Água	Vitória-régia, juncos, canavial, margem, riacho, ponte, cais, boias e barco genérico
Vilas	Casas de madeira/pedra, telhados, janelas, balcões, postes, bancos, jardim, tendas, caixas, barris
Ruínas/masmorras	Pedra modular, colunas, arcos, pilares, degraus, portões, pedestais, símbolos próprios, cristais/minérios
Memorial/torre	Lápides originais respeitosas, lanternas, grades, hera, vitrais, sinos e escadarias
Itens de campo	Pequenos recipientes/esferas estilizadas próprias, saquinhos, caixas, livros de pesquisa, minérios e baús variados
Cada modelo: id, dimensions/unit, pivot/ground anchor, material/texture provenance, variations, collision shape/walkable/interactable tags, navigation exclusion, sockets, LOD/instance flags, glb/hash/version. Não usar uma cor para todos os estados: berry madura visível, colhida sem fruto, baú aberto/fechado, minério extraído, portão trancado/aberto. Animar folhas/grama com raízes fixas; água com nível estável, VFX de coleta/partículas originais. Não alterar collider por movimento cosmético.

Distribuição por zones, clusters, clearances, seeds e categorias de densidade; variation de escala controlada. Contraste de plantas coletáveis sem círculos gigantes em tudo. Gramados altos não escondem inimigos/telegraphs importantes. Sombra/oclusão e chão coerentes. Reutilizar materiais/instâncias/culling/pooling; validar presença no navegador e desempenho comparável. Renderer não executa regra de loot.

Aceite: preview do kit, export reproduzível sem modelagem manual do usuário, piloto com variedade visível e interação, manifest/ground/collision/nav coerentes. Não aprovar só porque GLB foi gerado.
P149 — ecologia e recursos de campo
Criar conteúdo curado por habitat, subárea, intensidade de encontro, horário/clima (se suportado), nível/capítulo e tipo de missão. Classificação de níveis e raridade deve evitar formas finais muito fortes aparecendo de forma incoerente perto do spawn do iniciante. Validar Arboliva na floresta inicial e elites como Kleavor: são escolhas de balanceamento, não bugs automáticos; definir zonas e faixas por curva de TTK/captura.
Mecânicas
- Grama alta: volumes/zonas de habitat que alteram encontros de maneira explícita, não somente textura. Pode manter criaturas visíveis (RPG action) e aumentar descoberta ao entrar, com animação/dicas sutis; não forçar batalha aleatória em cada passo. Server/core controla spawns e cooldown por zona; não farm infinito cruzando borda.
- Árvores e plantas: resourceNodeId e estados available → harvested → respawn elegível; interação F, animação, item correto, quantidade/cap e recompensa pendente/confirmada conforme expedição. Tipos berry/erva/cogumelo/amostra e planta de decoração. Frutas a partir de dados permitidos, valores/ritmo adaptados a partidas (não esperar horas de API indiscriminadamente).
- Horta no hub (se custo razoável): plantar semente/fruta, growth stages, coleta, limite e clock autoritativo/seed. Offline clock policy evita multiplicação por mudança de relógio. Primeiro priorizar coleta em rota completa; horta opcional não deve bloquear V8.
- Pesca/margens: locais sinalizados, requisito item/serviço, breve telegraph ou janela de interação, resultado determinístico e habitat aquático; se natação ainda não suportada, realizar da margem/cais. Não spawn dentro da água inacessível sem meio de captura. Sem loot de lendários/míticos via pesca comum.
- Minérios/itens ocultos: use nodes em cavernas/rotas, interação detectável por observação/instrumento de pesquisa; receber item real. Tokens únicos por run, cooldowns e no duplication em coop. Recursos necessários à campanha não dependem de spawn aleatório impossível.
- Avistamentos e pesquisa: registro de habitats, espécies e recursos, recompensas por fatos únicos, utilidade do sistema de pesquisa ST08. Não revelar eventos secretos no atlas sem descoberta.
Expandir catálogo inicial com berries e suprimentos de cura/status, ferramentas simples, amostras, minérios, itens de evolução permitidos e relíquias/chaves próprias. Cada item tem finalidade concreta e economia; nenhum placeholder em loja. Reuse inventário e caps ST03. Exemplos de dados de berry: Oran, Pecha, Cheri se o catálogo contiver e houver efeito implementado; confirmar dados permitidos; não usar imagem de fruta oficial sem autorização. Itens de evolução elegíveis por branch e condição; nunca consumir item sem evolução aceita. Balancear ganho/custo/estoque e reward caps.

Aceite: jogar e coletar em grama/árvore/minério/margem; retorno do item correto no inventário conforme regra; animação de estado, respawn e save/reconnect; nenhum spawn restrito ou recompensa duplicada.
P150 — vilas, interiores e serviços
Integrar Base Âmbar e Porto das Marés/Caldeira aos mapas com construções e POIs autorais. Praças navegáveis, centro de pesquisa, clínica, loja, depósito, treinamento, embarcadouro e mural de missões. Priorizar serviços que já existem no menu; interação no mundo usa o mesmo use case, nunca duplicar lógica. Interior compacto quando útil, entrada/retorno explícitos e câmera/occlusion; se custo alto, utilizar balcões externos e interiores apenas de locais principais, não fazer fachada falsa que promete acesso. NPCs/placas com diálogos próprios curtos e diretos.

Validar preparo clínico real (UI atual indica efeito no próximo run), loadout e caps. Não mudar regra de recuperação se estabilizada. Loja com recursos e preços reais, treino permite moves/evo autorizados, pesquisa informa habitat e eventos descobertos. Serviços disponíveis conforme unlock/capítulo. Sem permitir gastos indevidos em combate online.

Aceite: hub explorável com pelo menos serviços existentes funcionais, porto com função de acesso/pesca/expedição quando elegível, validação de compra/treino/pesquisa, entry/return e persistência.
P151 — motor de masmorras e áreas especiais reutilizável
Construir sobre RegionDefinition/contratos existentes, não criar segundo jogo. Conceitualmente DungeonDefinition: dungeonId, worldVersion, requiredProgress, entrance/exit, difficulty/recommendedLevel, floorGraph/roomGraph, checkpoints, objectives/puzzles, encounter pools por piso, resources, uniquePrizePolicy, bossPolicy, attempt/retry/reset, extractRules, solo/coop capabilities.
- Começar com dungeons de layout autoral fixo ou modular seed determinística; graph testado entrada → desafio → saída. Pisos reais como subáreas ou camadas com transition/portal, não simular 3D completo sem suporte. Manter world seed/version e nav/colliders iguais no server/cliente.
- Elementos de puzzle simples e legíveis: inspecionar inscrições próprias, ativar lanternas/selos, usar chaves de expedição, escolher rota, abrir portão, enfrentar guardião, resgatar amostra. Não copiar sequência, andar, puzzle ou narrativa de jogo existente. Não usar tipo de Pokémon raro como requisito obrigatório que pode softlock; oferecer rota/serviço acessível.
- Rooms com contraste de atmosfera, exploração, combate e descanso, áreas de esquiva; telegraph e sinais não se perdem na escuridão. Checkpoint e extração definidos, derrota/retry/cancel/travel e disconnect tratados, estados de puzzle autoritativos/idempotentes. Chave/loot por ledger e owner; reward única por clear quando previsto.
- Proteger progressão: concluir dungeon não desbloqueia capítulo diferente. Dungeons da campanha e opcionais têm objetivos e run binding próprios. Desabilitar coop de dungeon se ainda não implementado com motivo, não anunciar funcional; objetivo completar com coop conforme capacidade real.
Aceite: engine/graph reutilizável e piloto de pequena dungeon do acesso ao boss/saída, derrota e retry; mundo e puzzle validados em browser.
P152 — piloto: Torre do Véu e Memorial das Lanternas
Criar locais originais com ambientação espectral. Não reproduzir Lavender Town/Pokémon Tower, seus andares, layout, enredo, música, sprites ou elementos específicos. A torre e o cemitério são novos lugares do universo Field Atlas.
Memorial das Lanternas
Área externa opcional junto à rota/floresta elegível; jardim memorial, lápides respeitosas originais, lanternas, neblina leve, árvores antigas, caminhos sinuosos. Descobrir amostras de energia/fatos de campo e acender símbolos de orientação; não usar conteúdo chocante. Encontros de fantasmas comuns por curadoria. Exemplo de candidatos de dados/roster: Gastly, Misdreavus, Shuppet, Litwick, Phantump, conforme assets autorizados, disponibilidade, nível e compatibilidade de movimentos. Não gerar esses personagens nem importar assets faltantes. Outros tipos coerentes podem aparecer (sem exigir somente ghost).
Torre do Véu
Subárea desbloqueável por capítulo/pesquisa do memorial (proposta após capítulo 2; ratificar com campanha existente). Três segmentos curtos com identidade e função próprias: vestíbulo de investigação e waypoint, galeria com objetivo de lanternas, câmara de guardião. Desenhe planta completamente original. Luz localizada, vitrais/volumes de pedra, sombras suaves e particles discretas; telegraph nunca fica invisível.
- Inimigos com comportamento distinto (perseguição, emboscada visível, projétil espectral, controle de área) por regra já implementada, não apenas HP alto. Guardião elite não lendário, candidato autorizado do tipo/nível coerente; nome/identidade e desafio próprios. Evitar captura garantida de guardião sem política explícita.
- Objetivo (exemplo): pesquisar três sinais, estabilizar lanternas, derrotar/alternativamente cumprir condição de guardião conforme design, recolher amostra e extrair. Rewards: pesquisa, recurso/objeto de evolução elegível e registro da área (limitados e sem duplicação). A torre não concede capítulos que não lhe correspondem.
- Mini tutorial contextual no primeiro acesso, dificuldade/tempo de partida calibrados, replays com rotas/recursos variantes, recompensa única de descoberta separada de repeat reward.
Aceite: piloto jogável inteiro, com arquitetura e atmosfera distintas da floresta, encounters coerentes, dungeon mechanics reais, boss telegraph, loot/research, unlock e saída. Antes/depois e vídeo de gameplay.
P153 — cavidades, santuários e dungeons adicionais
Somente escalar após piloto P152. Propostas originais; encaixar no atlas e capítulos reais sem criar novas dependências injustificadas.
Área	Identidade e mecânica própria	Gate sugerido
Gruta dos Ecos	Câmara cristalina, corredores, água e minerais; ativar passagens/rotas e coletar amostras raras	Após unlock de rota adequada
Caverna da Brasa	Rocha quente, fissuras/lava como hazard real e termas; rota segura com telegraphs e guardião	Vila da Caldeira elegível
Santuário dos Ventos	Pátio elevado, arcos e plataformas/rampas, selos de orientação; desafio de domínio de mecanismos	Capítulo avançado + pistas
Cripta das Marés	Cavidade costeira, níveis de água/ponte visualmente coerentes com navegação; investigar câmaras	Porto elegível + contrato
Câmara do Horizonte	Relíquias celestes, símbolos próprios e desafio final	Observatório + pré-requisitos de evento
Criar ao menos uma segunda dungeon funcional completa além da torre. Outras ficam backlog/locked por conteúdo se não houver capacidade; não criar cartões “em breve” desnecessários ou declarar implementadas. Não copiar mapas, portas, templos ou câmaras específicas das franquias. POIs de interesse e recompensas com finalidade existente; preservar progressão de campanha e rotas alternadas. Cada região nova precisa de terrain/anchors/collision/nav/manifest, minimapa, encounter profile, preview real, testes de reachability e screenshots em cliente, não apenas assets gerados.

Aceite: diversidade comprovada em topologia, objetivos e arte; todos locais oferecidos têm percurso/saída, conteúdo e persistência verificados.
P154 — eventos de campo, lendários e míticos
Transformar encontros especiais em acontecimentos raros com preparação, descoberta, desafio e recompensa; não distribuir lendários pelo mapa normal.
Eventos comuns, sem dependência de servidor externo
- Enxames/avistamentos temporários por bioma, mudança de clima/horário quando suportado, expedição de coleta incomum, guardião não lendário, baú de pesquisa e trilha de pistas. Usar event clock determinístico da sessão; calendário real de servidor só se necessário e com timezone/reconnect definido. Offline usa política explícita e não exige internet. Evitar eventos que expiram para sempre/farm por alteração de relógio.
- Avisos no atlas e pesquisa, condições e estado; xp/reward budget no core. Repetibilidade e cooldowns por perfil, seed e run. Recompensa única separada de repetível; não usar técnicas predatórias de urgência.
Encontros restritos
EventDefinition/EncounterDefinition com id, type, species/formId explícito, rarity classification, worldId/dungeonId/arena, chapterGate e prereq quests, min progression, start trigger, attempts/reset policy, objectives, boss mechanics, captureEligibility/rule, rewards, uniqueClaimScope, solo/coop participation, contentVersion e provenance/asset readiness. Fluxo: pista → pesquisa → requisito/entrada → investigação/puzzle → encontro → resolução (vencer/capturar quando autorizado) → registro/extração. Não iniciar boss ao carregar mapa sem gatilho.

Propostas temáticas baseadas em espécies somente se existentes/autorizadas e completas; não são promessa de disponibilidade ou reprodução de eventos oficiais:
- Evento Windwatch no Santuário dos Ventos: candidato lendário associado à atmosfera/voo; se roster autorizado contiver, avaliar Articuno/Zapdos/Moltres por tema, sem recriar seus locais/enredos.
- Anomalia temporal no Observatório: candidato mítico com perfil de evento próprio (ex.: Celebi ou Jirachi se suportados e pertinentes aos dados/tema); nunca usar fallback comum.
- Câmara mineral/relíquia: candidato restrito coerente com tema, somente quando houver assets/handlers e regra completa. Se não houver, evento fica de guardião comum autoral e não é rotulado de lendário.
- Ao menos um evento restrito completo se existir espécie elegível/autorizada, caso contrário implementar infraestrutura e evento de elite comum, registrar bloqueado por asset/conteúdo. Não desenhar personagem protegido faltante.
Criar encontros com fases legíveis, telegraphs e counterplay, sem tornar boss esponja de HP. Exclusividade: pools comuns filter hard invariant para todos modos/seed/region/floors/habitat; encounter único referenciado diretamente, gated server/core, spawn cap 1 por instância, cleanup, retry e desconexão. Definir separadamente derrota, captura, registro e recompensa. Para lendários/míticos, captura só se regra dedicada permitir, não herdar generic “captura garantida”; balanceamento especial, possivelmente missão de conquista/captura opcional, possibilidade de repetir se falhar sem exploit/recompensa infinita. Não conceder captura a todos automaticamente em coop; regra explícita e concorrência idempotente. Coleção preserva criaturas legítimas.

Aceite: testes de milhares de seeds/pools sem lendário/mítico/unknown em encontros normais, casos positivos e negativos de gate, tentativa falha e retry, encontro exclusivo somente por evento; E2E de evento completo e save/reload. Se não existe asset autorizado não expor encontro defeituoso.
P155 — garantir evolução e continuidade da equipe
Prioridade do usuário: fazer o simples funcionar. Auditar evolução no core/content/contracts/renderer/UI e os níveis existentes. Screenshot do Sprigatito indica evolução no nível 3 da expedição; Quaxly mostra nível 3 de técnica e comparação de forma seguinte. Esses são contadores possivelmente distintos. NÃO forçar níveis clássicos da franquia em uma run curta, não concluir que nível técnico 3 deveria evoluir.
- Definir fonte de verdade de cada contador (nível da expedição, nível individual persistente, proficiência técnica, research rank). Rótulos e requisitos explícitos; fórmula/rules do Field Atlas versionadas, mapeamentos conscientes da API. Se há evolução temporária na expedição e permanente na coleção, separar ambos e explicar resultados; preserve design já ratificado.
- Testar via gameplay as três famílias iniciais, com roster suportado: Sprigatito → Floragato → Meowscarada, Fuecoco → Crocalor → Skeledirge, Quaxly → Quaxwell → Quaquaval. Não assumir que todos os estágios/clipes já existem; usar apenas assets autorizados, registrar bloqueios. Teste também espécie capturada e ramificação por item/condição quando suportado, forma final sem evolução. Regras de nível/estado corretas para companheiro e personagem ativo.
- Fluxo: ganho XP autorizado → condição alcançada → evento elegível → confirmação se opcional/automática em momento seguro conforme policy → transação única → troca de forma e atualização de stats/tipo/hitbox/feet anchor/moves/passiva/asset → animação/feedback → save/extração/reconnect coerentes. Acertar limites e multi-level; evitar repetir evento a cada tick, perda de item, HP/stats duplicados, reset de cooldown injustificado e rollback visual. Em coop modal não trava servidor; preservar idempotência.
- Aprender/equipar/cast real em combate, stats e power/cooldown da move equipada, técnica level/XP com barra/label claros; comparação atual/futura na coleção, requisito e status, botão disponível somente quando elegível. Nenhuma previsão enganosa.
- Captura: avaliar se status “Captura garantida” corresponde mesmo a RNG chance 1 (tutorial excepcional explicitamente sinalizado se houver). Mostrar elegível/fora de alcance/HP alto/restrito/esferas insuficientes e chance qualitativa ou exata conforme core. Não permitir garantia indevida em elite/evento restrito. Captura deve respeitar atômico custo/lock, autoataque, falha/sucesso, storage e extração. Testar alvo forte e iniciante.
Aceite: vídeo/browser e teste de evolução real em partida e após persistência conforme regra, três famílias suportadas, item branch quando suportado, forma/nível/atributos/move/ui corretos; garantia de captura só literal e comprovada. Não aprovação por comparação de catálogo.
P156 — melhorias de interface e apresentação
Preservar paleta e identidade do atlas/pergaminho da UI atual, aumentar clareza e acabamento. Sem copiar interface de jogo existente ou transformar tudo em site administrativo.
- Preparação: corrigir label/estado do botão de contrato aparentemente em branco, CTA deriva de região/modo (“Partir para Porto das Marés” ou ação correta), headers/tabs alinhados e itens/avistamentos inteiros. Layout responsivo 3 colunas desktop com body scroll claramente localizado/indicado, header/footer fixos dentro do modal sem cobrir campos, breakpoint duas/uma colunas; CTA acessível. Região selecionada/desbloqueada/locked distintas; CTA não deixa iniciar combinação inválida.
- Coleção: lista/grid com seleção e busca/filtro por tipo, espécie/forma e evolução quando útil. Card de criatura e detalhes com tabs ou seções claras para stats/técnicas/evolução/passivas; não ocultar linha final ou botão. Mostrar nível e XP que realmente está sendo exibido, requisito de evolução e comparativo acessível; cores/ícones não únicos indicadores.
- Atlas/campanha/eventos: mapa com conexões, badges só quando úteis (novo/bloqueado/evento), condições de acesso, descobertas, progresso de dungeon, contratos e preview real. Evento secreto não revela espécie antes de descoberta definida. Tela de resultado explica XP, itens, pesquisa, captura/evo, desbloqueios e próximo objetivo com estado pendente/confirmado.
- HUD: compactar barra de aliados, boss e tutorial sem sobreposição; captura próxima do centro/contexto, interação em posição legível, números de dano e telegraphs em espaço do mundo. Alvo e inimigos não ficam ocultos atrás de árvore/HUD persistentemente. Minimapa e contrato compactáveis; distância correta, objetivo/portal/recursos descobertos distintos. Hotbar/tooltips, cooldowns, status e inputs reais. Reduzir textos duplicados, debug labels e adornos.
- Mundo: ajustar escala de sprite/props e pixel filtering, pivots/sombra, alinhamento da ponte/margem, oclusão/fade seletivo, luz e contraste. Materiais coerentes do piloto para os demais, sem apagar efeito texturizado/água bons. Combate/captura/evolução têm feedback próprio e reduced motion. Efeitos originais; áudio somente original/autorizado se já há escopo sonoro.
- Responsividade: inspecionar 1366×768 (screenshots fornecidas), 1280×720, 1920×1080 e 2560×1440, zoom e HUD scale. Sem overflow global, texto invisível, clique em camada errada ou rodapé encobrindo conteúdo. Teclado/foco/Escape, menus sobre canvas não disparam ataque. Online overlay não pausa todos.
Aceite: screenshots comparáveis de todas telas afetadas, nenhum conteúdo essencial cortado, labels e CTA coerentes, fluxo de evolução/captura/atlas/serviços acessível/real.
P157 — coop, persistência, balanceamento e performance
Integre tudo ao core e ao servidor autoritativo. WorldVersion, EventDefinition, encounter/loot/quest, dungeon state, loadout e evolução em contratos versionados; snapshot/reconnect restaura estados/tempos sem duplicar partículas, rewards ou trancar portas. Reutilizar PostgreSQL e ledger, sem DB por frame. Offline continua jogável e separados profiles conforme regra.

Medições: tempo de percurso de rota/dungeon, TTK por tier, distribuição de encounters, taxa/tempo de captura/exclusivos, XP/tempo para evolução, entrada/saída de suprimentos e pesquisa, recompensas únicas/replay, quantidade de coleta e tempo de reload. Ajustar por dados, não igualar formas iniciais/finais ou boss por número arbitrário. Caps e custos do ST03/08 preservados.

Profiling antes/depois com seed/preset/resolução/carga iguais: frame time p50/p95/p99, tick, draw calls, memória/network/assets e transições. Instancing/material share/LOD/culling/pooling conforme dados. Presets baixos reduzem efeitos cosméticos e flora animada sem apagar telegraphs. Não usar performance de software como GPU física. Novas áreas carregam e liberam recursos, testar várias idas/voltas de dungeon, sem leak. Não criar engine de streaming se desnecessário.

Aceite: solo/coop oferecem regras equivalentes para recursos/dungeons/eventos/evo; ao menos dois clientes reais com captura/loot/puzzle concorrente, progressão e reconnect, DB QA; invariantes de dados. Gate externo de soak/GPU separado.
P158 — QA completa e documentação
Executar scripts reais pnpm qa:all e seus subcomandos (boundaries, typecheck, lint, unit, integration DB, assets, sprites, docs, build, E2E). Não reduzir asserts, ignorar console errors ou trocar gameplay por mocks. Adicionar casos relevantes:
Grupo	Evidência obrigatória
Importação	Cache, nulidade, version-group, classification e evolução ramificada; jogo offline
Atlas/rotas	Desbloqueio capítulos 1/2, tentativa indevida frontend/API/coop, grafo e retorno
Vegetação/itens	Grama/habitat, frutos/minérios/coleta/pesca suportada; states, caps, persistência
Serviços	Compra/loadout/treino, preparo clínico, pesquisa e custos reais
Masmorras	Unlock, floors, puzzle/reset, guardião, falha/retry, saída/extração e rewards
Raros	Invariante legendary/mythical/unknown em todos pools; gate/trigger/timeout/replay/claim
Evolução/captura	XP real, estágios/condições, formas, move, item, fail/success/capture garantida
Visual/UI	Todos mapas novos, clipping, estados de seleção/locked, câmera/hud, zoom e teclado
Coop	Clientes reais, concorrência, reconnect, loot/puzzles/evo/eventos, ledger
Performance	Transições/reloads/carga/low preset; GPU física/soak/humanos quando disponíveis
Playwright com inputs reais, fixtures isoladas e seeds para cenários específicos; não alterar XP, HP ou status via console durante jornada principal. Capturar e abrir de fato screenshots/clipes de antes/depois, comparar em seed/câmera/resolução/preset equivalente. Revisar visuais dos mapas existentes e novos, registrar limitações se não for possível visualizar. Soak 90 minutos quatro participantes, Windows GPU física e playtest humano permanecem pendentes se indisponíveis; não declarar aprovação sem evidência.

Atualizar GDD/SPEC/ADR sobre dados externos, habitats/items, dungeon/event policies, evolução, raridade, campaign gates, design bible, manifest Blender, guia de UI, manual/wiki. Usar docs/qa/v8/ e docs/prompts/v8/ ou padrão real, atualizar índices e phase-status/handoff. .agents/ e CLAUDE.md/AGENTS.md: estender skills e regras já existentes com scripts/testes reais, pipeline de importação (cache, provenance), map building original, regras de encounters restritos, evolução e QA. TypeScript strict, API modular, sem duplicar layers; preservar documentação histórica. .gitignore/verificação de tracked *.log, caches, traces/vídeos/dumps temporários, sem limpar arquivos do usuário. Não push sem autorização.
Critério final e handoff
Entregar:
1. Inventário de conteúdo adicionado vs reutilizado, com estado realmente implementado/testado e justificativa.
2. Mapa/rotas e eventos: gates, requisitos, encounter pools e replay/reward policy, screenshots e clipes.
3. Relatório de importação PokéAPI: recursos utilizados, cobertura real, dados ausentes e overrides, nenhuma arte não autorizada.
4. Evoluções verificadas por espécie/forma, tipo de XP, condição, stats e persistência; itens, passivas, moves e capturas comprovados.
5. Melhorias UI e alinhamento antes/depois, screenshots por viewport.
6. Comandos, resultados e contagens reais de testes, métricas comparáveis, status de Git e compatibilidade, pendências por severidade e owner.
7. Estados por P145–P158: PASS/PARCIAL/FALHA/BLOQUEADA; não aprovar área vazia ou evento indisponível. Classificação PLAYABLE_WITH_LIMITATIONS se houver gates externos/qualidade não comprovada; NOT_PLAYABLE se bloqueios críticos; critérios superiores só com evidência.
Prioridade de execução: antes de escalar, corrigir erros de UI e validar evolução da equipe; concluir catálogo e rota viva; entregar Memorial/Torre com começo-meio-fim, uma dungeon distinta e um evento exclusivo se autorizado, integrar demais funcionalidades com QA. Se não houver tempo, finalize fatias completas antes de criar novos lugares incompletos. Este prompt é instrução de implementação, não autorização de publicação ou de uso de assets externos.