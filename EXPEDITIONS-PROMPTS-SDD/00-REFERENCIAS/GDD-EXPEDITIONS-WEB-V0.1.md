# Expeditions — Game Design Document e arquitetura web

**Versão:** 0.1 · **Data:** 26/12/2026 · **Estado:** proposta para discussão antes da implementação

Expeditions é um codinome provisório para um novo fangame experimental. Esta especificação descreve uma direção de design original de expedições, usando dados e recursos Pokémon de fontes identificadas e admissíveis. Nenhum asset foi baixado, nenhum código de jogo foi escrito e nenhum nome de publicação foi decidido.

## 1. Visão do produto

### 1.1 Conceito

Action RPG 2.5D de expedições e combate em equipe, com pressão de hordas, exploração tridimensional, captura, builds roguelite, objetivos e extração. O jogador controla diretamente um Pokémon e pode alternar entre parceiros de uma equipe de até três. Fora das expedições, mantém sua coleção, configura equipes e prepara a próxima missão.

**Plataforma prioritária:** navegador de desktop, com suporte a teclado e mouse e adaptação planejada para controle e toque. **Formato inicial:** single-player local. **Expansão planejada:** cooperação online de 2–4 jogadores, desafios e rankings verificados.

### 1.2 Pilares

1. **Expedições com escolhas significativas.** O mapa contém rotas, eventos, alvos e saídas. O jogador decide até onde avançar e quando extrair.
2. **Equipe e identidade de espécies.** Tipos, funções, evolução, habilidades e troca de controle alteram o modo de jogar.
3. **Combate legível e responsivo.** Ataques ativos e básicos automáticos opcionais, esquiva, telegráficos de perigo, impactos visíveis e interações elementais.
4. **Ecossistema explorável.** Encontros, fauna, habitats, clima e recursos dão sentido ao mundo.
5. **Apresentação de jogo.** Tela inteira, cenário 3D estilizado, sprites direcionais pixel art, interface diegética moderada, acessos com controle e feedback audiovisual.

A inspiração em Survivors está no crescimento de poder, densidade de inimigos e decisões de build. O ponto central é concluir expedições com resultados diferentes. O jogo terá identidade visual própria em mapas, efeitos, interface, logotipo e composição.

### 1.3 Experiência desejada

- Entender o objetivo e entrar em ação em poucos minutos.
- Ter momentos de tranquilidade, exploração e pressão crescente.
- Aprender a ler cada ataque inimigo e experimentar sinergias.
- Descobrir novas espécies e criar equipes com papéis complementares.
- Ter razões para repetir regiões conhecidas sem depender de uma lista interminável de tarefas.

### 1.4 Restrições de escopo

- Sem MMO, mundo massivo contínuo, economia entre jogadores ou PvP no primeiro lançamento.
- Sem promessa de todas as espécies antes de auditar dados, formas e disponibilidade de animações.
- Sem dependência de conta ou internet para jogar uma expedição local após a aquisição autorizada dos recursos necessários.
- Projeto de estudo e fangame não comercial enquanto usar recursos Pokémon sem licença comercial adequada. A licença de contribuições comunitárias não concede por si só os direitos de Pokémon.
- Antes de distribuir publicamente, revisar as condições de uso e direitos de todos os recursos incluídos.

## 2. Ciclo de gameplay

### 2.1 Ciclo macro

1. Retornar ao centro de pesquisa e consultar Pokédex, equipe, equipamentos e missões.
2. Selecionar região, contrato, dificuldade, equipe e suprimentos.
3. Entrar na expedição com seed e regras definidas.
4. Explorar, lutar, coletar recursos, investigar ambientes, capturar e cumprir objetivos.
5. Enfrentar uma decisão de risco: extrair ou avançar para uma região mais perigosa.
6. Concluir a extração ou terminar a expedição por derrota.
7. Consolidar recompensas, registros e capturas conforme o resultado.
8. Evoluir a preparação da equipe e escolher outra expedição.

### 2.2 Estrutura de uma expedição

Duração alvo inicial de 15–25 minutos, ajustável após playtests. Um mapa deve oferecer um ponto de partida, áreas de baixa pressão, pontos de interesse opcionais, objetivo principal, encontro de elite ou chefe quando aplicável e pelo menos uma saída.

| Etapa | Experiência |
|---|---|
| 0–3 min | Ambientação, início do objetivo, encontros leves e primeira decisão de build |
| 3–10 min | Exploração em rotas alternativas, encontros, coleta e pressão progressiva |
| 10–20 min | Objetivo principal, elites, eventos, possibilidade de combo e captura rara |
| Final | Extração, última ameaça ou chefe conforme o contrato |

O relógio pode elevar a pressão do mundo, mas nem todo inimigo precisa procurar o jogador. A pressão utiliza tempo, área, encontros desencadeados e comportamento de combate. Deve haver previsibilidade e zonas de recuperação limitadas.

### 2.3 Objetivos e contratos

- Pesquisa: catalogar habitats, localizar espécies e coletar amostras.
- Resgate: encontrar um Pokémon perdido, escoltá-lo e sair.
- Caçada: rastrear um alvo de elite por pistas e encontros.
- Defesa: proteger um ponto por um período, com hordas.
- Recuperação: localizar itens ou artefatos em ruínas.
- Guardião: vencer um chefe e alcançar a saída.
- Exploração livre: completar pontos de interesse e capturar espécies.

Inicialmente, 2 tipos de contrato bem resolvidos têm prioridade sobre todos os tipos implementados superficialmente.

### 2.4 Extração e derrota

- Saídas com posição e requisito claros. Saída disponível apenas quando as condições daquele contrato forem satisfeitas; contratos livres permitem retirada antecipada.
- Ao iniciar extração, o jogador precisa permanecer na área durante uma breve janela de defesa ou cumprir uma condição explícita. Pode interromper por perigo.
- Capturas e recursos da expedição são consolidados por uma extração bem-sucedida. Registros de pesquisa podem ser parcialmente preservados na derrota conforme a tabela de recompensas.
- Pokémon permanentes, equipamentos já consolidados e progresso anterior não são destruídos quando a equipe perde.
- Exibir claramente o que será mantido, perdido e conquistado, evitando punições opacas.
- Uma pausa local congela a simulação. Cooperação não deve congelar a sessão compartilhada.

## 3. Equipe, espécies e progressão

### 3.1 Controle de equipe

- Equipe de até três Pokémon após o desbloqueio; onboarding começa com um.
- Controle direto de um Pokémon ativo. Dois parceiros podem acompanhar e agir por IA em formações simples.
- Troca instantânea de controle com pequeno cooldown inicial de referência (5 s, calibrável), feedback visual e preservação da posição física de cada membro.
- Vida, estados, habilidades e cooldowns pertencem a cada membro. Experiência de expedição é compartilhada pela equipe.
- Companheiros podem seguir, proteger, atacar o alvo designado ou recuar. Comandos simples e previsíveis, sem exigir microgerenciamento constante.
- Um membro derrotado fica indisponível até atendimento permitido pela missão. A expedição termina quando não restar nenhum combatente utilizável.
- Acessibilidade: opção de autoataque, redução de movimento de câmera, remapeamento e apresentação acessível de status.

### 3.2 Identidade e dados de espécies

Manter um identificador estável por espécie e forma. Importar dados canônicos disponíveis da PokéAPI em snapshot versionado e separados da configuração de balanceamento do jogo. Campos normalizados:

- Nomes localizados, número da Pokédex, espécie, formas e variantes.
- Tipos, atributos base, habilidades, altura, peso, categorias e descrição conforme dados pertinentes.
- Cadeia evolutiva, pré-requisitos, ramificações e condições disponíveis.
- Movimentos, poder base, precisão, PP, tipo, classe, prioridade, efeitos, alvos e métodos de aprendizado disponíveis.
- Relações de dano entre tipos, itens, habitats e encontros quando presentes na fonte.

Altura e peso são referências para escala e funções. A escala visual e a colisão de uma batalha podem ser ajustadas para legibilidade. Não expor ajustes do jogo como dados canônicos.

### 3.3 Captura

- Pokémon capturáveis identificáveis pela interface; guardiões e eventos podem ter regras próprias.
- O sucesso depende da espécie, vida, condições/status, tipo de Pokébola e circunstância válida.
- Capturas consomem item e têm feedback claro de tentativa, sucesso e fuga.
- Primeiro objetivo de onboarding ensina enfraquecer, selecionar item e capturar.
- Coleção persistente com formas, registros, espécies vistas/capturadas e favoritos.
- Capturas pendentes podem ocupar reserva de expedição; substituir um parceiro exige um ponto seguro ou evento explícito.
- A chance deve ser reproduzível por seed e dados do jogo. O balanceamento pode seguir referências canônicas sem copiar a fórmula de um título existente.

### 3.4 Evoluções

- Evolução temporária dentro da expedição quando condições de jogo forem cumpridas, com mudança de aparência, atributos e opções de ataque.
- Evolução permanente depende do treinamento e requisitos na base, com confirmação, sem destruir registros de formas anteriores.
- Condições complexas (troca, item, amizade, horário, localização) recebem equivalências próprias documentadas e configuráveis.
- Evoluções ramificadas exigem escolha explícita. Falta de sprite ou animação obrigatória bloqueia o conteúdo jogável até ser resolvida.
- Evolução nunca deve resetar cooldowns gratuitamente nem curar completamente por acidente.

### 3.5 Progressão persistente

- Pokédex, criaturas capturadas, experiência de treinamento, domínio de movimentos, missões, receitas e melhorias da base.
- Recompensas permanentes priorizam novas possibilidades, equipes e utilidades; ganhos numéricos precisam de limites para evitar trivializar as missões.
- Economia inicial simples: créditos de pesquisa e suprimentos adquiridos em jogo. Sem dinheiro real, anúncios, gacha pago ou loot boxes monetizadas.
- Dados de save versionados, exportação/importação local e recuperação contra corrupção.

### 3.6 Elenco inicial proposto

Começar com uma região inspirada em ambientes naturais, com as três famílias iniciais de Kanto como referência de conteúdo: Bulbasaur, Charmander e Squirtle e suas linhas evolutivas. O piloto usa as formas básicas. Depois validar evoluções e adicionar famílias contrastantes de mobilidade, suporte, controle e combate corpo a corpo conforme cobertura real dos assets. Selecionar também inimigos pequenos, grandes, voadores e terrestres, um elite e um chefe. O elenco não será anunciado antes das verificações de disponibilidade e direitos.

## 4. Combate

### 4.1 Controles propostos

| Entrada | Ação |
|---|---|
| WASD | Movimentar |
| Mouse | Direção da mira e seleção |
| Botão principal do mouse | Ataque básico manual |
| 1–4 | Técnicas equipadas, com cooldown e custo quando aplicável |
| Espaço | Esquiva com stamina ou cooldown |
| Q / E | Alternar membro anterior/próximo |
| F | Interagir / iniciar captura contextual |
| Tab | Mapa e objetivo |
| Esc | Pausa local / menu |

Ações podem ser remapeadas e terão equivalentes de controle/touch em etapas posteriores. Autoataque básico opcional com alcance e mira coerentes; habilidade e esquiva são decisões ativas. A experiência inicial não oferece três sistemas completos de combate concorrentes.

### 4.2 Modelo de ataques

Cada técnica possui definição de dados e parâmetros de gameplay independentes da aparência:

- Identidade, tipo, categoria, alvo, alcance, cone ou forma da área, velocidade, comportamento de projétil, tempo de preparação, instante de acerto, recuperação, cooldown e custo.
- Fórmula de dano, chance de aplicar status, hitbox, regras de colisão, número de alvos, duração e efeitos persistentes.
- Identificadores de animação, partículas, som autorizado, tela de impacto e sinais de perigo.
- Regras de combinação e escalonamento por melhorias de build.

O fluxo de resolução é entrada → validação → preparação → execução → colisão → dano/status → feedback → recuperação. A simulação decide o acerto independentemente do renderer.

Arquetipos reutilizáveis: disparo, feixe, área centrada, cone, golpe corpo a corpo, investida, explosão, ataque em cadeia, campo persistente, suporte e defesa. Um novo movimento configura um arquétipo quando possível; comportamentos especiais são implementados explicitamente.

### 4.3 Reações elementais

A matriz de tipos utiliza relações da PokéAPI. Efeitos ambientais adicionais são regras originais deste jogo, separadas das regras canônicas.

| Interação proposta | Efeito |
|---|---|
| Superfície molhada + eletricidade | Pequena área condutora, controlada por duração e alcance |
| Água + gelo | Piso escorregadio ou redução de velocidade |
| Fogo + vegetação seca | Área temporária de fogo, com propagação limitada |
| Ataque físico + rocha frágil | Destruição de obstáculo configurado |
| Vento + projéteis leves | Alteração limitada de trajetória ou alcance conforme técnica |

Cada reação deve ter identificador, condição, granularidade, cooldown interno, limite de propagação, counterplay e representação visual. Não simular reação química arbitrária para cada combinação.

### 4.4 Builds de expedição

Ao ganhar nível, escolhas adaptadas à equipe oferecem melhorias temporárias: desbloquear técnica, modificar alcance, adicionar projéteis, ampliar controle, melhorar proteção, modificar a mobilidade ou ativar sinergia. Proposta inicial: três opções, uma escolha, com reroll limitado. O conjunto disponível depende da espécie e movimentos permitidos. A simulação preserva o estado antes/depois da escolha para reprodução e testes.

Exemplo de caminhos para uma técnica elétrica: dano direto, cadeia entre alvos ou controle/área. Os caminhos alteram gameplay e VFX. Limitar stacking, chance e loops de recarga para que os inimigos continuem relevantes.

### 4.5 Inimigos e chefes

- Neutros: vivem no ambiente, respondem à aproximação e evitam combate em circunstâncias definidas.
- Predadores/territoriais: perseguem dentro de um raio, retornam ao território e podem fugir.
- Hordas: grupo com spawn fora do campo visível e rotas navegáveis.
- Elites: atributos e uma mecânica identificável, recompensa e telegráfico específicos.
- Chefes: 2–3 fases com padrões, janelas de punição, áreas de perigo, tempo de reação e transição clara.
- Inimigos não atravessam obstáculos sólidos nem aparecem dentro do jogador.
- Diretor de ameaça ajusta densidade e composição com limites. Dificuldade tem parâmetros explícitos e a telemetria de balanceamento é separada do comportamento aleatório.

## 5. Mundo e expedições

### 5.1 Representação

Cenário tridimensional com relevo, rotas verticais, desníveis, escadas, rampas, rochas, árvores, vegetação e água. Personagens representados por sprites direcionais em planos voltados à câmera, ancorados no ponto de chão da criatura. Colisões usam volumes/representações próprias, independentes da transparência da imagem.

### 5.2 Regiões planejadas

| Bioma | Oportunidade de gameplay |
|---|---|
| Floresta | Vegetação, trilhas, zonas de sombra, primeiros contratos |
| Litoral | Marés, água rasa, ilhas acessíveis |
| Cavernas | Iluminação, passagens, gargalos, minerais |
| Montanhas | Altitude, rampas, plataformas e visibilidade |
| Vulcânico | Calor, pisos perigosos, fontes termais |
| Pântano | Lentidão, névoa, veneno, rotas seguras |
| Ruínas | Puzzles ambientais simples, salas, armadilhas e guardião |

Primeira entrega: uma floresta compacta e bem construída. Mapas iniciais preparados manualmente com variações por seed, depois composição procedural modular. O gerador deve garantir conexão entre início, objetivos e saídas, spawn válido, densidade e geometria navegável.

### 5.3 Ecossistema

- Tabelas de spawn por habitat, período, clima, raridade, missão e dificuldade.
- Criaturas em estados simples: descansar, patrulhar, investigar, fugir, perseguir, atacar, retornar ao habitat.
- Dia/noite e clima com impacto limitado, previsível e configurável em encontros, visibilidade e terreno.
- Itens e pontos de interesse têm regras persistentes durante a expedição.
- Mini-mapa registra exploração e objetivos. Pontos raros podem exigir sinais e rastreamento.

### 5.4 Colisões e navegação

- Jogador segue chão navegável, com inclinações e degraus autorizados; nada de atravessar troncos ou pedras.
- Corpos pequenos, grandes e voadores têm regras separadas.
- Navegação em grid espacial/navmesh de acordo com a região, com steering de baixo custo para grupos e recálculo de caminhos escalonado.
- Evitar física rígida completa por criatura. Broadphase espacial, volumes simples e consultas de chão para atores; física dedicada somente onde necessária.
- Água visual estável. Animação de superfície por shader, sem variar a altura real da colisão involuntariamente.
- Previsão de oclusão: objetos que escondem o player podem ficar translúcidos ou ser contornados pela câmera com transição suave.

## 6. Arte, animações, efeitos e interface

### 6.1 Direção artística

Mundo 3D estilizado low-poly com iluminação suave, personagens em pixel art nítida, proporções coerentes e sprites com profundidade visual. A estética híbrida é uma hipótese de design a validar em movimento. O fato de usar sprites de uma coleção não determina o gênero do jogo.

- Câmera inclinada em terceira pessoa, perspectiva calibrada, zoom limitado e rotação inicialmente opcional.
- Projetar árvores, pedras e materiais com geometria simples e variações de silhueta.
- Textura pixel art com filtro nearest quando apropriado, alinhamento de pixels e prevenção de cintilação.
- Sombras de contato estáveis junto ao pé. Escala definida por grupos de tamanho com exceções justificadas.
- Paletas, formas de placas, HUD, mapas e menus próprios, guiados por legibilidade e consistência.
- Transições curtas entre telas, música original apropriada se produzida no futuro e efeitos sonoros originais/licenciados.

### 6.2 Recursos externos e proveniência

O aviso oficial do PokéBonk identifica PMD SpriteCollab para animações e retratos, PokéAPI para dados e determinados recursos, e produção própria de cenários, modelos, VFX e interface. Isso separa fontes de terceiros de conteúdo feito especificamente para aquele projeto.

| Recurso | Fonte a avaliar | Tratamento |
|---|---|---|
| Sprites, retratos e animações | PMD SpriteCollab | Importar contribuições com condição de uso compatível e crédito individual; controlar separadamente material original de Chunsoft e direitos subjacentes |
| Dados de espécies, formas, movimentos, tipos, itens, habilidades, evolução | PokéAPI | Snapshot versionado, cache local, normalização e validação |
| Ícones disponíveis de Pokémon/itens/tipos | PokéAPI Sprites | Auditar proveniência, cobertura e direitos antes de distribuição |
| Sons de criaturas e outros SFX | Fontes documentadas/arquivos autorizados | Manifesto, auditoria de direitos; usar alternativa original/licenciada quando necessário |
| VFX de ataques | Biblioteca reutilizável com licença compatível e produção própria | Usar texturas autorizadas e shaders/partículas próprios |
| Mundo, modelos, vegetação, interface | Criação própria ou pacotes licenciados | Blender/glTF e materiais consistentes; evitar cópia dos recursos exclusivos do PokéBonk |
| Fontes | Fontes abertas adequadas | Licença e atribuição conforme cada pacote |
| Música | Produção original ou recurso autorizado | Não extrair nem recriar música dos jogos Pokémon ou do PokéBonk |

O repositório PMD SpriteCollab informa que suas contribuições são reutilizáveis em condições não comerciais com crédito (CC BY-NC 4.0 para contribuições abrangidas). Essa informação não deve ser aplicada indiscriminadamente a material de terceiros no repositório. Não extrair bundles, arquivos exclusivos ou código do PokéBonk. A disponibilização pública de um arquivo não equivale a permissão de redistribuição.

### 6.3 Pipeline de assets

1. Inventariar fontes, condições de uso, créditos e versões, antes de importar em massa.
2. Usar importador reproduzível e cache; armazenar hash, URL, versão/commit e identificadores.
3. Processar metadados de animação fornecidos, como XML, folhas de frames, offsets, duração e direções quando presentes; não impor layouts iguais a todos.
4. Validar forma, transparência, dimensões, pivot, direção, alinhamento, duração, estados e cobertura.
5. Gerar manifests/atlases, mantendo associação a cada contribuição e seus créditos.
6. Fazer lazy-load por região e elenco. Precarregar recursos essenciais na tela de carregamento.
7. Exibir galeria de validação interna com preview em espécie/forma/direção, comparação de frames e VFX.
8. Marcar cada entrada como completa, parcial, inválida, ausente ou não aprovada para distribuição.
9. Exigir revisão visual da criatura antes de habilitá-la como jogável. Sem fallback silencioso de sprite quebrado; fallback visual explícito permitido apenas em laboratório.

Campos mínimos do manifesto: `speciesId`, `formId`, `source`, `sourceRevision`, `hash`, `license`, `contributors`, `usageStatus`, `animationSet`, `atlasId`, `pivot`, `scale`, `collisionProfile`.

### 6.4 Animações

Máquina de estados inicial com idle, movimento, preparação, ataque, tomada de dano, esquiva, derrota e evolução. Outros estados podem incluir sono, comemoração, habilidade e captura conforme cobertura.

As direções dos sprites são escolhidas a partir do vetor de movimento ou mira no espaço do mundo, transformado para a orientação da câmera. A troca de frames usa tempo de simulação, não velocidade de render. Preservar pivots, offsets e ciclos fornecidos. Nunca deformar quadrúpedes usando animação de bípedes. Espelhamento exige revisão de assimetrias. Espécies com silhueta ou cobertura incomum recebem tratamento configurável.

### 6.5 VFX de combate

Cada ataque precisa mostrar sua execução e consequência. O efeito é vinculado ao evento de simulação e aos estados de animação, não apenas à redução de HP.

| Família | Composição visual proposta |
|---|---|
| Elétrico | Arcos ramificados, trilha, clarão curto e impacto local |
| Fogo | Emissor direcional, brasas, fumaça leve, área de chamas |
| Água | Jato, gotículas, respingo e superfície molhada |
| Gelo | Feixe/fratura, partículas cristalinas, área congelada |
| Planta | Folhas, cipós e marcas de crescimento |
| Fantasma | Sombras, dissipação e esfera estilizada |
| Terra | Onda no chão, poeira e fragmentos limitados |
| Normal/físico | Trilhas de golpe, linhas de impacto, poeira e hit stop curto |

Sistema de VFX data-driven com pooling, limites por distância/quality preset, emissores e materiais compartilhados, degradando efeitos cosméticos antes dos sinais de perigo. Telegráficos inimigos precisam coincidir com a hitbox e jamais ser ocultados por partículas aliadas. Opções de reduzir flashes, tremor e números de dano.

### 6.6 Experiência da interface

A aplicação abre como jogo fullscreen, sem rolagem de página na área jogável. React organiza menus e HUD; a composição final recebe direção artística própria e navegação por teclado/controle.

Fluxo: tela de título → perfil local → tutorial/centro de pesquisa → seleção de contrato/região/equipe → loading → expedição → resultados → centro de pesquisa.

- Menu principal: Jogar, Coleção, Configurações, Créditos e ajuda.
- Seleção de equipe: preview animado no cenário, tipos, funções, evolução, atributos de jogo, técnicas desbloqueadas, comparação e estado de disponibilidade.
- Hub: mapa de contratos, treinamento, inventário, coleção e histórico, inicialmente menus ilustrados. Hub 3D explorável é expansão opcional.
- HUD: HP e status da equipe, técnicas/cooldowns, XP, esquiva, mini-mapa, objetivo atual, interação e ameaça. Mostrar o essencial e abrir detalhes sob demanda.
- Level-up: escolhas legíveis, estado de pausa local e comparação do efeito.
- Captura: alvo, item, condição, custo/feedback; nenhum modal bloqueia ações de combate indevidamente.
- Pausa: retomar, configurações rápidas, informações de build, sair com confirmação de perda não consolidada.
- Resultado: objetivos, tempo, equipe usada, dano por habilidade, capturas, recursos mantidos/perdidos, motivo da derrota e botão para nova expedição.
- Configurações: resolução/escala, qualidade, idioma, áudio, acessibilidade, entradas, remapeamento e persistência.
- Criação de wireframes e protótipos antes de codificar interface. Testar 1280×720, 1920×1080, ultrawide e telas menores sem recortes.

## 7. Modos e multiplayer

Modelo de extensões sobre o mesmo núcleo de simulação, separados por regras explícitas.

| Modo | Regras | Prioridade |
|---|---|---|
| Expedição | Objetivo, exploração, captura, decisões e extração | Essencial |
| Defesa / Survivors | Pressão de hordas em arena com upgrades | Após expedição |
| Treino | Alvos, movimentos, VFX, equipe e testes | Cedo, também ferramenta de QA |
| Caçada | Pistas, alvo raro, comportamento e captura | Expansão |
| Boss Rush | Chefes em sequência | Expansão |
| Endless | Sobrevivência escalável | Expansão |
| Diário | Seed, desafios e regras fixos | Após base estável |
| Cooperação 2–4 | Mesma missão com jogadores, regras de loot e objetivos compartilhados | Etapa online |
| PvP | Arena com balanceamento específico | Avaliar no futuro |

O multiplayer deve aproveitar o núcleo, com servidor autoritativo para partidas cooperativas verificadas e rankings. Não prometer MMO. A arquitetura local é construída de maneira a permitir reaproveitamento de regras no servidor, mas networking só será implementado quando houver um single-player sólido.

Para cooperação: salas privadas por código, estado de prontidão, início coordenado, identificação de host/servidor, desconexão/reconexão, coleta sem duplicação, reanimação ou regras de derrotas, retorno ao hub e sincronização de recompensas. O servidor decide dano, captura, loot, evolução, saída e consolidação. Offline e online são perfis separados ou importações explicitamente não ranqueadas. Sincronizar saves não torna uma partida offline confiável para ranking.

## 8. Arquitetura web proposta

### 8.1 Escolha de frontend e engine

| Alternativa | Pontos positivos | Custo no projeto |
|---|---|---|
| Babylon.js | Serviços de engine, sprites, partículas, cenas e suporte WebGL/WebGPU | Exige integração de simulação, atlas e navegação customizados conforme necessidade |
| Three.js | Controle fino da renderização e ecossistema 3D | Mais subsistemas de jogo a reunir |
| Phaser | Ótimo para 2D web | Menos adequado à ambição de relevo e cenário 3D real |
| Godot Web | Engine/editor de jogos, workflow próprio | Toolchain e integração web distintas, avaliar se mudarmos a prioridade |
| React + Babylon.js | UI de aplicativo rica com engine de jogo independente | Exige disciplina na fronteira entre engine e UI |

**Recomendação:** Babylon.js, React, Vite e TypeScript strict. WebGL2 como alvo base; WebGPU como aprimoramento opcional depois de medir regressões. React para menus, HUD, acessibilidade e fluxo de telas. Babylon.js para mundo, câmera, sprites, modelos e efeitos. Simulação de gameplay em TypeScript independente do DOM e do renderer.

Babylon.js dispõe de managers de sprites e sistemas de partículas, inclusive GPU. Isso torna o primeiro experimento diretamente alinhado com a proposta híbrida. Um spike deve comparar legibilidade, atlas, desempenho real e integração de VFX. Manter Three.js como alternativa se houver bloqueio concreto. Selecionar versões estáveis compatíveis e registrar lockfile depois do spike.

### 8.2 Stack

| Componente | Proposta |
|---|---|
| Linguagem | TypeScript strict |
| Organização | Monorepo com pnpm workspaces |
| UI | React + CSS com tokens e componentes próprios de jogo |
| Build | Vite |
| Engine | Babylon.js |
| Sistema de jogo | Core TS, entidades/componentes/sistemas separados, estado explícito |
| Física | Colisões cinemáticas e broadphase espacial; motor de física seletivo após spike |
| Assets | Blender + glTF, atlas PNG, shaders/materiais e pipeline Node TS |
| Estado UI | Zustand ou store pequena equivalente, com seletores; não sincronizar toda a simulação a cada frame |
| Persistência local | IndexedDB com schemas/migrações e export/import |
| Backend | Node.js LTS + Fastify + TypeScript quando necessário |
| Contratos API | JSON Schema compartilhado, TypeBox ou equivalente, OpenAPI |
| Banco online | PostgreSQL e migrações; Redis só se sessões/fila/presença justificarem |
| Comunicação realtime | WebSocket; avaliar biblioteca de salas na etapa coop |
| Testes | Vitest, Playwright, integração da API e banco, validação de conteúdo |
| CI | Lint, format, typecheck, build, unit, integration, E2E, relatórios QA |
| Ferramentas | ESLint, Prettier, Conventional Commits, AGENTS.md, scripts cross-platform |

Node.js não é necessário para servir a simulação local após o build estático, mas é a escolha para importadores, QA, serviços de perfil/sync/contratos e partidas autoritativas online. Evitar um backend distribuído complexo antes dessa necessidade.

### 8.3 Organização sugerida do monorepo

```text
apps/
  web/                  # React, entrada de jogo, HUD, telas, integração renderer
  api/                  # Fastify, perfis, catálogo, progressão online (quando necessário)
  realtime/             # Sessões autoritativas online (fase futura)
packages/
  game-core/            # Simulação TS pura: regras, entidades e sistemas
  game-content/         # Configs, schemas, balanceamento, catálogos normalizados
  renderer/             # Babylon, sprites, câmera, terrain, VFX, áudio
  input/                # Ações, mapeamentos, teclado/controle/toque
  contracts/            # Protocolos, schemas de API/save/realtime
  asset-pipeline/       # Importação permitida, metadados e atlases
  ui/                   # Componentes e tokens próprios
  testing/              # Fixtures, seeds, cenários e driver
tools/
  content-lab/          # Galeria de assets, ataques, mundo, debug e métricas
docs/
  design/               # GDD, sistemas, UX, direção artística
  architecture/         # ADRs, fluxos, módulos, contratos
  data/                 # Mapeamento de origem, versões, balanceamento
  qa/                   # Plano, métricas, testes, evidências e limitações
  legal/                # Inventário de licenças, créditos e condições
```

A estrutura é destino de médio prazo. Criar apenas pacotes que possuam responsabilidade e código real na etapa, evitando módulos vazios por antecipação.

### 8.4 Simulação e performance

- Loop de atualização com passo fixo inicial de 60 Hz, render desacoplado e interpolação onde útil; validar 30 Hz ou outra divisão em multiplayer via medição.
- Comandos do jogador e eventos tipados; RNG com seed e ordem estável. Não assumir determinismo exato entre dispositivos até medir; usar quantização/validação se necessário.
- Sistemas independentes de movimento, IA, combate, status, progressão, captura, objetivos, loot e spawn.
- Render via snapshots/estado de apresentação e eventos; React recebe estado de UI atualizado em frequência adequada.
- Spatial hashing/grid para vizinhança, evitar comparar todos os inimigos com todos os outros.
- Instancing/batching de elementos repetidos, atlas por grupos, partículas GPU quando pertinentes, pooling de entidades cosméticas, LOD e culling.
- Atualizações de IA em frequências diferentes por relevância. Budget de spawn e partículas conforme qualidade.
- Carregamento por região/espécies, cache de assets versionados, liberar recursos ao trocar cena.
- Instrumentação de tempos de simulação/render, entidades, projéteis, draw calls, memória disponível, erros, carregamentos e long frames.
- Tratar perda de contexto gráfico, resize, foco, aba inativa e retomada de pausa sem saltos de simulação.

### 8.5 Comunicação e persistência

Uma fronteira explícita diferencia o modo local do modo online.

Local: controlador → core TS no cliente → renderer/UI → persistência IndexedDB.

Online: controlador → comando autenticado e limitado → simulação do servidor → snapshot/eventos → previsão local/interpolação → renderer/UI. API HTTP cuida de identidade, catálogo, histórico e progresso, não de coordenadas por frame.

API candidata após single-player:
- GET /health e GET /ready.
- GET /v1/catalog e /v1/catalog/versions/:version.
- GET/PUT /v1/profile e recursos de equipe/inventário conforme modelo final.
- POST /v1/sessions, POST /v1/sessions/:id/join e endpoints de histórico.
- WebSocket /v1/realtime com versão de protocolo, autenticação, comandos tipados, snapshots, ping e reconexão.

Recompensas online consolidadas em transação idempotente, com identificador de expedição, versão de conteúdo, resultado calculado pelo servidor e prevenção de duplicação. Tokens seguros, CORS restrito, validação de mensagens, limitação de taxa, logs sem segredos e autorização por recurso. Não confiar em valores de dano ou inventário enviados pelo cliente.

Persistência online candidata: perfil, catálogo de versão, roster/capturas/formas, equipe, inventário, progresso de missão, histórico de expedição, sessão e recompensa. Use PostgreSQL, constraints, migrações testadas e backups. Não escolher ORM até avaliar consultas e necessidade.

## 9. Integração PokéAPI e conteúdo

### 9.1 Fonte e transformação

PokéAPI é uma API de leitura. Sua política de uso pede cache local das consultas. A ferramenta Node TS de importação fará chamadas controladas, retries com backoff, cache e atualização explícita. O runtime depende de conteúdo local versionado, evitando milhares de requisições na seleção ou no combate.

| Endpoint/categoria | Destino normalizado |
|---|---|
| pokemon | Espécie/forma, tipos, stats, habilidades, movimentos, links |
| pokemon-species | Metadados de espécie, nomes, relações e evolução |
| pokemon-form | Formas e atributos disponíveis |
| evolution-chain | Árvore e requisitos de evolução |
| move | Técnica canônica e efeitos disponíveis |
| type | Categorias e matriz de dano |
| ability | Dados de habilidade |
| item | Itens e categorias |
| location / location-area / encounters | Referências de habitat e encontros disponíveis |
| generation / version / pokemon-habitat | Contexto e filtros do catálogo |

Manter tabelas de origem, mapeamento de IDs, snapshot canônico e overrides separados. Dados ausentes/descrições sem tradução recebem indicação explícita. Números da fonte não são necessariamente bons para combate em tempo real. Converter atributos em parâmetros do jogo por regras documentadas e calibráveis. Não sobrescrever o snapshot original.

### 9.2 Qualidade e versionamento

- Validar duplicatas, referências quebradas, tipos desconhecidos, valores ausentes, formas sem espécie, chains cíclicas e ataques sem mapeamento válido.
- Manifesto de conteúdo com versão, data/commit, hashes e schema.
- Importação idempotente e reexecutável, com diff de versões.
- Regras de progresso/save vinculadas à versão e migrações.
- Catálogo da base pode listar espécie vista, disponível ou futura. Só espécies aprovadas pelo pipeline entram em spawn/captura/jogo ativo.
- Endpoint interno ou arquivo estático para catálogo; nenhuma dependência de disponibilidade externa no loop de gameplay.

## 10. Testes e critérios de aceite

### 10.1 Testes automatizados

- Unitários: dano/tipos, cooldowns, condições/status, RNG, capturas, progressão, evoluções, comandos, troca de controle, extração, recompensa, inventário e regras de derrota.
- Propriedade/invariantes: HP e cooldowns não negativos, efeitos sem duplicação, eventos sem IDs repetidos, estado bem formado; caminhos e spawns válidos para seeds de teste.
- Integração: catálogo, importador, animações e manifests, migration save, API e banco quando presentes.
- E2E Playwright: início até conclusão de tutorial/expedição, troca de criatura, combate, captura, escolhas, extração, derrota/reinício, persistência após refresh, configs e navegação por teclado.
- Visuais: screenshots por resolução e seed; menus, seleção, sprites em cada direção, animação de golpe, efeito de ataque, hitbox/telegráfico, elevação, água e colisão. Comparar baseline revisado e revisar manualmente discrepâncias.
- Stress: densidade de atores e projéteis em degraus, ondas longas, transição entre regiões, 30 minutos contínuos, perda de foco, resize e repetição de partidas.
- Online: latência simulada, jitter, perda/reconexão, duplicação de recompensa, comandos inválidos e divergência de snapshots.

### 10.2 Laboratório e usabilidade

O laboratório interno deve permitir selecionar uma espécie/forma, direção e animação, mostrar pivots/hitboxes, tocar técnicas e visualizar impacto, ajustar sliders de densidade e inspecionar desempenho. Render de teste sem dependência de menus online.

Sessões de usabilidade com tarefas concretas: iniciar partida, entender objetivo, selecionar e trocar Pokémon, descobrir técnica, capturar, extrair e retomar. Registrar tempo, erros, hesitações e comentários. Não tratar opinião do próprio desenvolvedor como evidência de teste com jogadores. Revisar gravações/screen captures e bugs reproduzíveis.

### 10.3 Metas iniciais de QA

São metas de engenharia a validar em hardware de referência registrado, não resultados já obtidos.

| Área | Critério inicial |
|---|---|
| Desktop | 60 FPS como alvo; registrar p50/p95 de frame time, resolução, presets e GPU |
| Stress | Escalonar fixtures de 50, 100, 200 e 400 atores; identificar capacidade sustentada e limites de degradação |
| Combate | Acerto visual alinhado ao instante de dano, técnicas com feedback distinto |
| Sprites | Todas as animações obrigatórias do elenco ativo aprovadas em direções aplicáveis |
| Câmera e colisão | Sem atravessar sólidos, tremor injustificado ou esconder jogador permanentemente |
| UX | Sem scroll no jogo, sobreposição ou recorte de ações essenciais |
| Persistência | Save íntegro após refresh, migração e importação/exportação testadas |
| Estabilidade | Sem erro crítico ou bloqueio em playthrough de referência e stress |
| Acessibilidade | Teclas remapeáveis, texto legível, opção reduzir flashes/tremor |
| Conteúdo | Manifests e licenças registradas, sem referência de asset inválida no conteúdo ativo |
| CI | Evidências de lint, typecheck, build, testes unitários, integração e E2E |
| Publicação | Direitos e condições de distribuição revisados separadamente |

Relatórios incluem ambiente, commit, versão de dados e conteúdo, seed, passos, screenshots/trace quando válido, duração, falhas e limitações. Não inventar resultados nem classificar o jogo como completo se critérios essenciais falharem.

## 11. Plano de desenvolvimento por entregas

As fases são propostas de Specification-Driven Development. Antes da implementação, revisar esta GDD, prototipar UX e registrar decisões. Cada etapa gera especificação, tarefas, critérios de aceite, implementação, testes, documentação e evidência.

| Fase | Resultado | Gate de qualidade |
|---|---|---|
| P0 — Design | GDD, wireframes, fontes, decisões técnicas e escopo de V1 aprovados | Fluxo, diferenciais, dados/asset provenance e QA definidos |
| P1 — Spike visual/técnico | Um cenário 3D, câmera, 3 sprites direcionais permitidos, movimento/ataque e benchmark | Escolha de engine, escala, atlas, VFX e desempenho documentados |
| P2 — Vertical slice | 1 mapa, 1–3 Pokémon, 1 objetivo, inimigos, técnica, chefe simples, extração e resultados | Partida completa jogável e testes de UX |
| P3 — Core de combate | Arquétipos de técnicas, IA, status, dano, telegráficos, combos, progressão temporária | Animações/FX alinhados e teste de stress |
| P4 — Equipe e captura | Troca, parceiros IA, capturas, coleção, evolução, saves | Ciclo completo de expedição e persistência |
| P5 — Mundo e conteúdo | Variações de mapa, contratos, loot, ecossistema, elites e segundo bioma | Seeds navegáveis, variedade e balanceamento |
| P6 — Hub e experiência | Interface completa, onboarding, acessibilidade, galeria de créditos e resultados | Playtests e regressões E2E/visuais |
| P7 — V1 local | Conteúdo aprovado, otimização, QA final, documentação e build web | Gates reais e escopo de distribuição revisado |
| P8 — Backend | API Node TS, PostgreSQL, perfis, backups, progresso online verificado | Segurança, contratos, migrações e idempotência |
| P9 — Coop | Realtime autoritativo, salas e reconexão | Testes multi-cliente e falhas de rede |
| P10 — Expansões | Modos, eventos, regiões e novos Pokémon aprovados | Cada expansão com QA, balanceamento e proveniência |

### Escopo mínimo da primeira versão jogável

- Um mapa 3D compacto de floresta e saídas navegáveis.
- Três iniciais e conjunto pequeno de inimigos aprovados, com identidade visual e ataques diferentes.
- Um contrato de exploração e um contrato de combate (podem entrar em etapas diferentes do vertical slice).
- Ataques básicos e técnicas especiais, esquiva, escolha de builds, derrota, captura simples, extração.
- Equipe reduzida no início, até três membros quando o sistema amadurecer.
- Um elite/guardião, itens, XP, tutorial, resultados e save local.
- Telas com aparência de jogo, animações direcionais, colisões e efeitos funcionais.
- Testes e relatório de QA com evidências. O objetivo imediato é um recorte completo e divertido, seguido de crescimento iterativo.

## 12. Decisões e pontos ainda abertos

| Tema | Proposta inicial | Estado |
|---|---|---|
| Gênero | Action RPG de expedições com hordas, roguelite e extração | Para aprovação de Erick |
| Plataforma | Web-first e single-player local como base | Para aprovação |
| Arte | Sprites direcionais + mundo 3D, identidade própria | Spike antes de congelar |
| Engine/UI | Babylon.js + React + Vite + TS strict | Recomendada, validar P1 |
| Backend | Node TS/Fastify, PostgreSQL em fase online | Direção proposta; escolha de ORM pendente |
| Nome | Expeditions (codinome) | Aberto |
| Tom | Exploração e descoberta, com tensão crescente e sem monetização | Para aprovação |
| Elenco e assets | Kanto inicial, cobertura e direitos auditados antes de liberar | Auditoria pendente |
| Dificuldade | Normal primeiro; assistido/desafios após playtest | Balanceamento pendente |
| Cooperação | 2–4 depois da V1 local | Arquitetura prevista |
| Mobile/PWA | Adaptação e benchmark depois da experiência desktop | Aberto |
| Publicação | Somente após revisão de permissões de recursos | Não decidida |

## 13. Referências primárias consultadas

- PokéBonk, aviso de recursos e licenças: https://pokebonk.com/legal
- PMD SpriteCollab, comunidade, créditos e termos de contribuições: https://github.com/PMDCollab/SpriteCollab e https://sprites.pmdcollab.org/
- PokéAPI V2 e política de cache: https://pokeapi.co/docs/v2
- PokéAPI Sprites: https://github.com/PokeAPI/sprites
- Babylon.js, sprites: https://doc.babylonjs.com/features/featuresDeepDive/sprites
- Babylon.js, partículas: https://doc.babylonjs.com/features/featuresDeepDive/particles/
- Babylon.js, WebGPU: https://doc.babylonjs.com/setup/support/webGPU/
- Three.js, renderização WebGL: https://threejs.org/docs/pages/WebGLRenderer
- Vite, integração React/TypeScript e build: https://vite.dev/guide/
- Fastify, TypeScript e validação: https://fastify.dev/ e https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/

As referências foram consultadas para orientar as escolhas. Não comprovam a arquitetura interna do PokéBonk. Licenças, disponibilidade, compatibilidade e versões devem ser novamente confirmadas quando a implementação e a distribuição forem planejadas.
