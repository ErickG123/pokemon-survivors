# PROMPT AUXILIAR — Field Atlas / Expeditions · Grounding, movimentação, UX, menus e regras permanentes

## 1. Missão e contexto

Atue como agente responsável pela qualidade da movimentação, integração dos Pokémon com o terreno, apresentação visual e experiência de jogo do projeto Field Atlas / Expeditions. Leia o repositório existente, AGENTS.md, a pasta .agents, o GDD, o prompt mestre, as especificações de assets/Blender, os relatórios de QA e a implementação atual. Preserve a arquitetura, os sistemas funcionais, o conteúdo existente e as alterações do usuário.

O jogo utiliza Pokémon em sprites direcionais dentro de cenários 3D. A primeira necessidade é garantir que cada criatura pareça realmente apoiada no plano/terreno quando seu perfil de movimentação exigir contato com o chão, inclusive durante a movimentação, animações, mudanças de direção, interações, trocas de equipe e alterações de câmera. Algumas versões anteriores desse tipo de jogo apresentavam sprites aparentemente flutuando, deslizando ou atravessando o terreno. É possível que a implementação atual já tenha corrigido o problema. **Audite e valide primeiro, preservando qualquer solução que esteja correta.**

A segunda necessidade é aprimorar a linguagem visual, a usabilidade e a apresentação inicial do jogo. A interface atual já possui uma identidade de pesquisa/expedição com nome Field Atlas, paleta verde e dourada, cenário estilizado e uma tela de título. Preserve a identidade e faça a evolução necessária para uma apresentação moderna, dinâmica e convincente de videogame.

A referência externa de menu é o PokéBonk, especialmente a composição com mundo visualmente vivo, criaturas animadas, ambientação, hierarquia de ações e tela de entrada convidativa. Utilize essa referência apenas para compreender os princípios de direção artística, dinamismo e UX. Crie interface, composição, cenários, efeitos, logotipo e animações do próprio Field Atlas. Não copie a tela, marcas, arquivos exclusivos ou layout indistinguível do PokéBonk. Utilize os sprites existentes do projeto e novos recursos somente quando suas condições de uso e proveniência forem compatíveis.

A terceira necessidade é consolidar na pasta `.agents/` regras, decisões técnicas, procedimentos de validação e checklists reutilizáveis. Os próximos agentes devem conseguir preservar a qualidade de grounding, animação, cenários e UX independentemente da sessão ou fase em que estiverem trabalhando.

Execute todo o escopo que for tecnicamente possível. Produza melhorias concretas, testes, evidências visuais, documentação e regras permanentes. Não crie uma nova implementação paralela se a arquitetura atual já resolve o problema, nem declare o problema corrigido sem comprovar.

## 2. Diagnóstico inicial e baseline

Antes de alterar código:

1. Identifique a fase já alcançada pelo projeto e os sistemas disponíveis. Mapeie renderer, core de simulação, física/colisão, mundo/Blender, animações, pipeline de assets, camera, input, spawn, IA de companheiros, seleção de equipe, HUD e navegação.
2. Localize os caminhos reais de código, contratos, manifesto de espécies/formas e configurações de animação/escala. Identifique as convenções de eixos, unidades, espaço de coordenadas, origem dos meshes GLB, altura do terreno, perfil do collider e posição lógica das entidades.
3. Identifique como o jogo calcula a posição vertical e a âncora de cada sprite. Verifique se utiliza pivots por frame, offsets fornecidos pelos assets, bounds alfa, offsets de sombra, cálculo de billboard e interpolação. Determine como a altura de spawn, do chão e a posição de render se relacionam.
4. Execute o jogo real antes das mudanças. Capture imagens e, se possível, sequência de frames com uma seed e condições registradas. Reproduza estado parado, caminhada, giro, movimento diagonal, troca de personagem, companhia de outros Pokémon, câmera, passagem por terrenos elevados e spawn.
5. Investigue se a aparência de flutuação é realmente observável. Uma imagem isolada com sombra oval não prova ausência de contato. Diferencie sombra de contato, perspectiva, espaço transparente no sprite, offset incorreto, perfil de movimento ou problema do chão.
6. Faça baseline da interface nas telas disponíveis. As referências apresentadas ao usuário mostram um HUD com painéis escuros grandes, marcadores de missão e barra de técnica/atalhos bastante ocupada, além de uma tela de título com composição editorial e um fundo de floresta visto do alto. São observações a verificar no estado atual, não pressupostos de bugs. Investigue ainda hierarquia visual, seleção de Pokémon/equipe, feedback de ações, estados vazios e experiência de navegação.
7. Registre versão/commit, ambiente, resolução, DPR, qualidade gráfica, mapa, seed, câmera, species/form ID e animação. Liste o que está correto, problemas reproduzidos, requisitos ainda não implementados e hipóteses a testar.

Classifique o estado inicial de cada requisito como comprovado, com defeito reproduzido, inconclusivo ou não disponível. Se grounding já estiver correto, preserve o comportamento, adicione cobertura automatizada da solução e corrija apenas desvios concretos identificados.

## 3. Grounding e posição no mundo

### 3.1. Contrato de coordenadas e ponto de apoio

Defina e documente uma representação única e compatível com a arquitetura atual para separar:

- Posição lógica da entidade no mundo.
- Ponto de suporte/contato com a superfície navegável.
- Altura do terreno ou superfície de suporte escolhida.
- Volume de colisão e seu centro/feet offset.
- Posição e transformação visual do sprite.
- Pivot/âncora do frame, escala, comportamento de billboard e offsets documentados.
- Posição da sombra e deslocamentos intencionais de animação ou habilidade.
- Estado locomotor (grounded, airborne quando aplicável, aquático, voador ou outros perfis realmente suportados).

Use nomes consistentes com o código existente. Evite caminhos alternativos em que cada sistema calcula a altura independentemente. Se o estado lógico já usa a origem nos pés, mantenha isso. Caso use o centro do collider, derive a posição de apoio de maneira explícita. Não modifique a origem de todas as entidades sem necessidade.

Para criaturas terrestres em estado de repouso ou movimento sobre superfície permitida, o ponto visual de apoio deve corresponder à localização lógica de suporte dentro da tolerância definida pelo projeto. Um exemplo conceitual em mundo com eixo Y vertical é:

- groundY = altura da superfície navegável efetiva em (x, z).
- supportY = groundY + distância intencional definida para o perfil/estado.
- visualAnchor = transformação da âncora do frame para o ponto de suporte apresentado.

A fórmula é conceitual. Verifique os eixos reais, unidade e transformação da engine/GLB antes de implementá-la. Não aplique offset vertical genérico com base apenas na altura total da textura ou metade do collider. O cálculo deve continuar correto quando escala do sprite, perspectiva, frame e câmera mudarem.

### 3.2. Fonte confiável da altura de apoio

Audite o sistema de amostragem de chão, heightmap, consulta de colisores, raycast, malha navegável ou mecanismo equivalente existente. Verifique:

- Piso plano, inclinações, elevações, rampas, degraus permitidos e pontes/caminhos.
- Sobreposição de objetos em diferentes alturas e superfície de suporte correta quando houver vários níveis.
- Máscaras/camadas de colisão coerentes. Decoração, árvores, efeitos, sprites e colliders não navegáveis não podem ser selecionados por engano como chão.
- Terreno gerado no Blender, escala/unidades/eixos exportados em GLB e ligação com collider/navmesh.
- Água visual e superfície lógica. Ondas cosméticas não devem levantar e abaixar indevidamente criaturas terrestres.
- Spawn sobre superfície válida. A altura inicial deve ser resolvida antes de apresentar o primeiro frame, sem mostrar entidade atravessando o chão ou caindo de uma posição arbitrária.
- Perda de suporte e recuperação segura quando aplicável, sem snap injustificado entre níveis e sem simulação instável.

Não acrescente um raycast por entidade a cada frame indiscriminadamente se o sistema já fornece suporte confiável. Avalie caching, broadphase, frequência de atualização e impacto em hordas. Se houver interpolação de X/Z, a apresentação precisa seguir uma altura coerente com a posição interpolada ou com o suporte calculado para o movimento, evitando atravessar terreno entre ticks. Mantenha o core independente do renderer quando a arquitetura exigir.

### 3.3. Ancoragem de sprites, transparência e animações

Audite a forma como são recebidos os sprites do PMD SpriteCollab e outras fontes aprovadas. Inspecione folhas e metadados existentes, como dimensões dos frames, offsets, pivots, duração, direções, variante, sombra separada e elementos adicionais. Não altere a arte original nem introduza deformação para compensar bug de apresentação.

- Um frame pode conter margem transparente acima ou abaixo do desenho e o limite inferior da textura frequentemente difere dos pés. Não considere automaticamente o centro, a base do retângulo ou o pixel opaco mais baixo como ponto de apoio correto.
- Utilize os metadados de origem quando adequados, ou âncoras explicitamente validadas por espécie/forma/animação/frame. Caso o fluxo use detecção automática de bounds alfa, trate-a como proposta verificável e exclua sombras/efeitos/caudas ou detalhes que não representem apoio.
- Padronize escala por grupos de tamanho e preserve proporções do recurso. A âncora deve continuar correta quando o atlas for recortado, packed, espelhado, trocado ou escalado.
- O pivot de um sprite possui função visual; não deve deslocar implicitamente o collider ou a posição autoritativa da entidade.
- Valide direções disponíveis, idle, caminhada/corrida, ataque, dano, esquiva, captura, derrota, evolução e estados presentes no elenco ativo. Mudanças de frame não devem causar salto vertical indevido, deslizamento involuntário ou afundamento.
- Diferencie movimento de pernas no ciclo de caminhada e movimentos intencionais do corpo. Um salto, investida, pose elevada ou efeito de habilidade deve manter semântica definida e retornar ao apoio esperado.
- Use perfil específico para criaturas que voam, levitam, nadam ou têm locomoção especial. Não forçar todas ao chão; a altitude intencional precisa ser documentada e visualmente consistente com seu estado. Um Pokémon terrestre não deve receber offset de voo por herança equivocada.
- Verifique a escala de pixels, filtering nearest quando apropriado, transparência, ordem de renderização e nitidez após alterações de câmera/zoom. Evite borrões, serrilhado excessivo e cintilação.

Quando houver billboard, verifique a transformação de âncora após enfrentar a câmera. Para uma câmera 3D inclinada, prefira a estratégia que mantém o ponto de apoio fixo no chão, como billboard vertical/cilíndrico quando apropriado, ou uma transformação de sprite equivalente. Não alterar todas as sprites para um modo de billboard novo se a implementação atual resolve o problema. Teste rotação, zoom, mudança de direção e oclusão. Um sprite inclinado não pode aparentar flutuar por causa de rotação em seu centro.

### 3.4. Sombra e contato visual

Alinhe sombras de contato ao suporte real, considerando orientação e inclinação da superfície quando aplicável. A sombra de uma criatura terrestre deve reforçar a leitura de apoio. Verifique o tamanho por espécie, transparência, posição horizontal, altura, z-fighting, deslocamento por perspectiva e comportamento em rampas/levitação.

Não oculte uma falha de grounding aumentando a sombra, desenhando círculos ou marcadores mais grandes, alterando apenas a câmera ou aplicando um offset visual arbitrário global. Corrija a causa comprovada. Se a sombra antiga já for correta, preserve-a.

Para voadores ou estados intencionalmente elevados, a sombra pode ficar no terreno abaixo; use diferenças configuráveis de opacidade/escala conforme a altura e a direção de arte. VFX cosméticos não devem modificar a posição lógica.

### 3.5. Movimento, colisão, spawn e companheiros

Valide ambos os lados da integração, lógica e apresentação:

- Movimento relativo ao input e à câmera, direções cardeais/diagonais, velocidade normalizada, aceleração, parada, pausa, retomada e troca de orientação.
- Nenhum salto vertical involuntário ao movimentar ou parado, nenhum jitter de frame, snap indevido, clipping ou deslizamento persistente de sprite por causa de offsets.
- Colisões existentes com árvores, pedras, muros, obstáculos e bordas. Apoio sobre rampas, pontes, desníveis e superfícies suportadas.
- Spawn inicial e respawn, posicionamento de Pokémon selvagens, parceiros de equipe, inimigos, capturas, troca de controle e entrada/saída de regiões.
- A IA dos companheiros utiliza as mesmas convenções de altura, apoio e colisão relevantes. Evite soluções especiais que funcionem só para o jogador. Cada membro tem sua posição/estado real, sem cópias visuais inconsistentes.
- Atualizações de anim/renderer não alteram movimento lógico, hitbox e dano. A câmera acompanha a posição apresentada de forma estável.
- Efeitos de zoom, alteração de resolução, devicePixelRatio, presets, resize, FPS variável e retorno de aba não podem modificar o contato com a superfície.
- Perfis especiais são testados apenas onde suportados e registram o comportamento intencional.

Se for encontrado um defeito, prepare a menor correção robusta que preserve os sistemas existentes. Prefira corrigir a fonte comum (por exemplo um contrato de âncora, transformação de billboard, suporte do terreno ou importador de metadados) a distribuir ajustes isolados por espécie.

## 4. Laboratório de grounding e regressões automatizadas

Aproveite o Content Lab/laboratório visual existente. Se não existir, acrescente uma ferramenta estritamente de desenvolvimento integrada ao jogo, seguindo os padrões do projeto.

### 4.1. Inspeção

Implemente recursos observáveis úteis para diagnóstico:

- Seleção de espécie/forma, animação, direção, perfil de locomoção, câmera/zoom e seed.
- Visualização da posição lógica, ponto de apoio, referência da superfície, pivot do sprite, transform visual, bounds, collider, vetores de movimento e sombra. Utilize gizmos e controles de debug rotulados.
- Valor da altura real de apoio, altitude intencional, altura da âncora de apresentação e diferença residual. Exiba quando condição de contato é inaplicável por estado/perfil.
- Congelamento de frame e passo de animação para depurar offsets.
- Cenário controlado de teste com piso, rampa, degrau, obstáculo, borda e área de água, usando geometria do pipeline real do jogo quando possível.
- Telemetria/reproduções por species/form ID, frame, direções, cena, seed e versão do conteúdo. Logs de regressão úteis e sem excesso no runtime de produção.
- Opção de ocultar overlays na captura final para avaliar a aparência normal.

### 4.2. Critérios técnicos e tolerâncias

Defina tolerâncias documentadas para erro de apoio em unidades do mundo e em pixels projetados no viewport. Determine-as pelo tamanho real de uma unidade/sprite, escala de textura, geometria, precisão do solver e comportamento confirmado. Não escolha uma tolerância arbitrariamente ampla para encobrir erro. Não imponha zero absoluto se a matemática, resolução de pixels ou interpolação legítima introduzirem uma tolerância pequena.

Registre a diferença entre ponto lógico de suporte e âncora visual transformada e, quando aplicável, compare suas projeções em tela. Para frames onde os pés visíveis não coincidem com a âncora de apoio por design ou pela animação, documente o comportamento esperado; não use inspeção cega do último pixel opaco. Verifique por medidas no core e no renderer, além de imagens reais.

Crie fixtures de sprite com margens transparentes diferentes, pivots deslocados, tamanhos/frames variados, espelhamento e direção. Use fixtures originais simples para testes internos, sem criar cópias de sprites protegidos ausentes. Adicione casos de regressão dos reais casos reproduzidos no elenco autorizado.

### 4.3. Matriz de testes mínima

| Cenário | Validação |
|---|---|
| Idle em terreno plano | Pés/ponto de apoio alinhados à superfície e sombra |
| Movimento em oito direções quando disponíveis | Âncora consistente e frame correto, sem flutuação |
| Animação e troca de frame | Movimento intencional preservado, sem deslocamento indevido do root |
| Espécies de tamanhos diferentes | Escala e pivots coerentes |
| Bípedes e quadrúpedes | Contato conforme anatomia e animações próprias |
| Spawn e respawn | Apoio válido desde o primeiro frame |
| Equipe e troca de controle | Todos os membros seguem a mesma semântica de grounding |
| Rampa, degrau e elevação | Apoio estável durante percurso e transição |
| Colisão e parada | Sem atravessar sólidos, escorregar ou alterar altura indevidamente |
| Água e margem quando presentes | Superfície lógica estável e perfil de locomoção correto |
| Voadores, aquáticos, saltos/levitação quando suportados | Altitude intencional e estado correto |
| Ataque/poder/dano/evolução | Offset temporário com retorno previsto, sem efeito no collider por acidente |
| Câmera e zoom | Âncora visual permanece coerente |
| Resize e DPR | Contato e UI sem degradação |
| FPS variável e pausa | Sem saltos/descida artificial após retomada |
| Stress de entidades | Custo aceitável e grounding preservado |

Execute testes unitários de cálculo, transformações, metadados, perfis e suporte; testes de integração com cenário real e execução E2E Playwright no Chromium. Inclua cenário de seed fixa, movimento verdadeiro, inspeção de posição/eventos e screenshots em momentos previsíveis. Não use diferenças de screenshot como única forma de validar a mecânica. Combine estado observável, medidas numéricas e revisão visual.

Em cada caso, registre o critério, esperado, valor observado, espécie, animação/cenário, tolerância e resultado. Se nenhum bug existir, o relatório deve comprovar o comportamento e os testes permanentes. Não modificar código funcional apenas para mostrar atividade.

## 5. Redesign visual do menu inicial

### 5.1. Direção artística do Field Atlas

A identidade deve remeter a expedições, pesquisa e exploração de um mundo vivo. Utilize a linguagem visual Field Atlas que já existe, com uma evolução coerente de cores, materiais, tipografia e iconografia. Caso a identidade final do jogo esteja definida em outro documento, siga-a. Não trocar nome ou conceito de forma arbitrária.

Parta da tela anterior com o título Expeditions e ambiente de floresta. O novo menu precisa parecer parte de um videogame e ter uma composição própria, com cenário tridimensional vivo, boa profundidade, leitura clara e interação satisfatória.

Referência conceitual de dinamismo: menus de jogos com ambiente animado no fundo, personagens em atividades pequenas, iluminação, clima e partículas ambientais. A captura do PokéBonk apresentada pelo usuário mostra como uma cena pode criar interesse visual sem exigir interação imediata. Crie uma composição original baseada no mundo de Field Atlas, sem reproduzir a organização do login, a tipografia distintiva, a logo, a arte, a composição específica ou os recursos do concorrente.

### 5.2. Cena de entrada viva

Desenvolva o menu inicial via engine existente, reaproveitando o pipeline de assets/Blender e sprites autorizados do projeto.

- Crie uma câmera cinematográfica de apresentação, com enquadramento e profundidade planejados. Exemplo de conceito original: posto de pesquisa em um bosque ao entardecer, trilha que segue para ruínas distantes, vegetação e água, criaturas de companheirismo passeando e luz de lanternas. Adapte ao conteúdo real e ao bioma disponível.
- Organize primeiro plano, plano médio e fundo, com objetos de escala coerente. Use composição visual que deixe os controles legíveis. Evite fundo simplesmente igual ao gameplay com filtro escuro, ou floresta de objetos excessivamente repetidos.
- Implemente movimento ambiental suave (folhas/grama, partículas discretas, água, iluminação, sombras ou névoa quando adequado) e animações leves de Pokémon existentes. Aplique as regras de grounding da seção anterior também aos personagens decorativos do menu.
- Configure idle behaviors originais e simples, como pequeno percurso, pausa, orientação e interação ambiental. Evite caminhos cruzando obstáculos, movimento aleatório excessivo e uso de combate real atrás do menu.
- Crie movimento de câmera limitado ou transição de enquadramento, com opção de redução de movimento e fallback para composição estática bonita. Não usar zoom constante, parallax agressivo, flashes, transições longas ou animações que dificultam cliques.
- Use uma cena de apresentação independente do estado da expedição. Não consumir progresso, gerar recompensas, iniciar partida ou gastar recursos enquanto a tela de título estiver aberta. Dispose de câmera, listeners/animadores, objetos, timers e recursos ao trocar de cena; quando possível, reutilize assets sem vazar memória.
- Garanta carregamento progressivo, fallback legível enquanto assets carregam, capacidade de navegar sem esperar toda animação decorativa e orçamento de renderização apropriado para o menu. Otimize conforme benchmark.

Use Blender via scripts Python se novos objetos, terreno ou composição 3D forem necessários. O agente deve gerar/exportar GLB, carregar, capturar previews, revisar e iterar. Não exigir modelagem manual do usuário.

### 5.3. Hierarquia e controles do menu

- Logo/título próprio Field Atlas / Expeditions com identidade e contraste equilibrados, sem ocupar área visual desnecessária.
- Ação principal clara e imediatamente reconhecível (por exemplo Jogar / Continuar expedição conforme estado), seguida de ações reais de seleção de missão, coleção, treinamento, configurações e ajuda/créditos disponíveis.
- Crie composição moderna, adaptável e com elementos de jogo. Priorize um caminho de acesso rápido à ação. Evite tratamentos visuais típicos de landing page corporativa, grandes parágrafos promocionais, excesso de molduras, links sublinhados isolados e botões indistinguíveis. Use texto compacto e funcional.
- Cards, botões, ícones e seletores com estados normal, hover, foco, pressed, disabled, loading e erro. Use acabamento visual sutil, profundidade controlada e microanimação coerente. Não introduzir decoração puramente vazia.
- Exibir versão/estado da aplicação discretamente quando for útil. Debug/status de protótipo e métricas podem ficar em área de desenvolvimento, sem poluir a experiência principal. Não ocultar informações importantes de erro ou offline.
- Se autenticação online ainda não existir, o menu deve priorizar a experiência local. Não criar login, ranking, multiplayer ou botões fictícios que não funcionem. Se essas features já existirem, integrar estados reais e manter navegação local independente.
- Garantir mouse, teclado e controles suportados; ações de Enter/Esc, foco inicial, navegação direcional onde aplicável, remapeamento e feedback. Redução de movimento deve afetar animações cosméticas sem impedir uso.

## 6. Revisão de todas as telas e HUD

Faça inventário das telas disponíveis. Aplique a identidade visual de forma consistente em menu principal, seleção de modo/região/contrato, escolha de Pokémon e equipe, coleção/Pokédex, carregamento, configurações, pausa, level-up, resultados e hub quando existirem. Preserve os fluxos e os dados reais. Funcionalidades de fases futuras não devem ser simuladas como prontas.

### 6.1. Seleção de Pokémon e equipe

- Elimine ambiguidades entre criatura ativa, companheiros, indisponíveis, formas e slots, usando estados visuais e descrição breve.
- Mostrar sprite/retrato aprovado do Pokémon, preview animado, tipos, função, estatísticas relevantes, técnicas e evolução quando esses dados estiverem presentes. Evitar círculos genéricos sem informação se houver retrato/sprite disponível.
- Seleção, filtro, busca, comparação e troca de membros de maneira simples conforme recursos já implementados. Exibir corretamente IDs de espécie/forma, disponibilidade, gênero/variante quando aplicável e regras de duplicatas.
- Verifique visualmente poses, escala e chão nos previews em cenário 3D. Renderizações apenas 2D sem chão podem usar composição própria documentada.
- Caso aparecem múltiplos Pokémon da mesma espécie, confirme se duplicata é legítima pelo modelo de equipe ou se é bug de identidade/exibição. Não proibir duplicatas por mera aparência.

### 6.2. HUD durante gameplay

Redesenhe o HUD de acordo com a necessidade real em combate. A tela de gameplay apresentada possui caixas escuras importantes, estado da equipe à esquerda, contrato à direita e uma barra inferior que ocupa parte da área jogável. Melhore escala, prioridades e legibilidade.

- Equipe com retratos/sprites quando permitidos, indicação de criatura ativa, nome, vida/status e dados essenciais. A troca de controle precisa ter feedback claro.
- Contrato com objetivo principal, progresso, direção/distância quando disponíveis, sem excesso de texto. Informação expandida sob demanda e mapa/mini-mapa quando já funcional.
- Técnicas como hotbar compacta ou arranjo próprio de ícones/cartões com teclas efetivas, nomes úteis, cooldown visual e estado de recurso. Não colar uma longa frase de controles permanentemente sobre a área de combate. Ofereça ajuda contextual, tutorial ou painel curto.
- XP/nível e recursos pertinentes em posição legível, com feedback de eventos. Não inserir medidores fictícios.
- Priorizar campos realmente necessários; reduzir a área de painéis, manter distância das bordas, transparência equilibrada e contraste. Evitar excesso de degradês, blur e sombras que obscureçam perigo, objetos ou criaturas.
- Feedback de dano, captura, interação, troca, conclusão de missão e estado de pausa. Sinalização de perigos e telegráficos deve continuar claramente visível.
- Adotar escala configurável, leitura sem depender somente de cor, tratamento de textos longos/localizados e foco visível.
- UI não deve correr a cada tick de simulação inteiro. Preserve separação entre source of truth de gameplay, seletores de estado e apresentação.

### 6.3. Consistência e acessibilidade

Crie ou refine tokens, tipografia licenciada, tamanhos, cores, superfícies, espaçamento, bordas, estados, comportamento de animação e componentes reutilizáveis. Verifique o design nas resoluções 1280×720 e 1920×1080, 16:10/ultrawide quando aplicável, viewport menor e diferentes DPR. Se o projeto declara suporte mobile, teste os dispositivos/controles disponíveis de fato.

Controle de foco, teclado, Esc, navegação e retorno precisam funcionar. Animações decorativas devem respeitar preferências de movimento reduzido e configuração do jogo. Não impedir navegação enquanto carrega cenário de fundo. Evite botões recortados, scroll durante gameplay, sobreposição de ações essenciais e espaços em branco sem função.

## 7. Implementação e documentação permanente em .agents

Inspecione a estrutura existente. Abaixo está uma sugestão de organização, a adaptar sem duplicar regras, mover arquivos desnecessariamente ou conflitar com orientações existentes.

```text
AGENTS.md
.agents/
  README.md
  rules/
    world-grounding-and-movement.md
    sprite-anchors-and-animation.md
    world-assets-and-collisions.md
    game-ui-ux-and-visual-identity.md
    title-scene-and-animated-menus.md
  checklists/
    grounding-and-world-regression.md
    visual-ui-ux-regression.md
  workflows/
    validate-grounding.md
    validate-visual-ux.md
docs/
  qa/
    grounding-audit.md
    visual-ux-audit.md
    evidence/
  design/
    visual-direction.md
```

### 7.1. Regras escritas para agentes

A pasta .agents deverá conter conhecimento estável e orientações aplicáveis às próximas fases. Cada regra precisa explicar o comportamento esperado, onde está implementado, o motivo técnico, exceções legítimas, como validar e quais mudanças exigem regressões. Inclua referências aos módulos reais após auditoria, não caminhos presumidos. Evite transformar offsets, valores ou decisões provisórias de uma seed em requisitos universais.

- Grounding e movimentação: convenção dos eixos, posição lógica, suporte, collider, altura, interpolação, spawn, perfis de locomoção, testes mínimos e correções proibidas que apenas mascaram sintomas.
- Sprites e animações: origem, metadados/pivots/offsets, transparência, escala, direção, billboard, contato, sombra e transição. Uso somente de materiais permitidos; não deformar arte para compensar erros.
- Mundo e assets 3D: GLB, conversão de coordenadas, Blender headless, terreno/colisor/navmesh, validação de spawn/conectividade e superfície de água estável.
- UI/UX: identidade visual Field Atlas, hierarquia de ações, composição de HUD, controles, acessibilidade, responsive layout, estado funcional, feedback, requisitos de interação real, critérios de review visual.
- Menus animados: cena original, pipeline de geração/ambientação, orçamento de desempenho, ancoragem dos personagens decorativos, lifecycle, redução de movimento e fallbacks.
- Checklists de regressão: itens testáveis para alterações em renderer, camera, sprite/atlas, animação, terreno, spawn, IA/companheiro, gameplay, UI, menus, configurações e resize.
- Workflows: instruções operacionais com comandos reais, fixtures, seeds, captura de screenshots, evidências e interpretação de resultado.

### 7.2. Descoberta e atualização

Atualize o AGENTS.md raiz e os AGENTS.md relevantes já existentes para apontar explicitamente para `.agents/README.md`, regras e checklists aplicáveis. Uma pasta .agents isolada não garante por si só que ferramentas ou agentes carreguem seus arquivos automaticamente. Use a infraestrutura de regras já adotada pelo projeto e instruções de leitura explícitas. Evite replicar o mesmo texto em muitas pastas; manter uma fonte canônica facilita correções e atualizações.

Defina quando cada workflow deve ser executado. Mudança que afete o ponto de apoio, câmera, importador/atlas, mapa, colisões ou locomoção dispara regressão de grounding pertinente. Mudança de UI, identidade, layout e cena de menu dispara regressão visual/UX pertinente. Não exigir rodar testes de todos os subsistemas a cada detalhe irrelevante; selecione regressões pelo impacto.

Mantenha evidências voláteis, histórico de resultados, screenshots e relatórios em docs/qa (ou estrutura QA existente), enquanto regras e procedimentos estáveis ficam em .agents. Links claros para o relatório recente, módulos atuais e comandos de teste. Atualize documentos de continuidade e GDD quando decisões efetivas mudarem.

## 8. Comandos e automação de qualidade

Reutilize scripts reais existentes. Crie comandos específicos apenas se necessários e com implementação efetiva. Sugestões de contrato:

```text
pnpm qa:grounding
pnpm qa:world
pnpm qa:sprites
pnpm qa:visual
pnpm qa:ux
pnpm test:e2e
```

Um comando de QA deve produzir resultado observável e falhar quando um critério obrigatório do respectivo teste não for atendido. Não criar scripts vazios, esconder falhas, aceitar screenshots novos sem revisão ou desativar testes para conseguir aprovação. Integre regressões relevantes ao CI e QA existentes, respeitando disponibilidade de hardware gráfico e sem exigir Blender em todo teste que não dependa de regeneração.

Planeje os testes da nova apresentação:

1. Abrir jogo e aguardar estado de prontidão verificável do menu.
2. Capturar screenshot sem overlays, e evidência de frames posteriores mostrando movimento ambiental real quando animações estiverem ativas. Confirmar que o movimento está estável e discreto.
3. Interagir com ação principal, seleção de modo/equipe/contrato, carregar expedição e mover criatura real.
4. Testar ataque, troca, objetivo, interação, pausa, configurações, retorno ao menu e reinício conforme features existentes.
5. Testar foco, teclado, estados de loading/erro, assets ausentes, resize, redução de movimento, navegação e menu sem backend quando suportado.
6. Verificar não duplicação de simulação/listeners ao alternar menus e gameplay, estabilidade do frame time e consumo de recursos por ciclos.
7. Capturar imagens de todas as telas alteradas e compará-las com baseline, guia de estilo e critérios da fase. Reproduzir movimento/câmera, e não apenas abrir DOM estático.

Medir o desempenho do gameplay e do menu com ambiente, resolução, preset e métricas registradas. Não invente FPS, memória ou testes humanos. Se a máquina de execução usa renderer por software, reporte isso, compare antes/depois no mesmo ambiente e registre o que precisa de teste no dispositivo alvo.

## 9. Ordem de execução

### A — Auditoria e validação do grounding

- Inventário da implementação e qualidade atual.
- Reprodução por seed e baseline com screenshots.
- Diagnóstico da posição, terreno, colisão, pivots e sombra.
- Adição/execução dos testes e laboratório.
- Correções mínimas fundamentadas quando houver falha.
- Reexecução integrada e revisão visual das espécies/perfis afetados.

### B — Evolução de UX e interface

- Auditoria visual e fluxo real do estado atual.
- Direção artística própria e wireframe funcional do menu/HUD.
- Implementação da cena inicial animada e sistema de menus com assets reais.
- Revisão do HUD, seleção de equipe e demais telas disponíveis.
- Testes de usabilidade, navegação, resolução, câmera, loading e desempenho.
- Ajustes após inspeção de screenshots e comportamento real.

### C — Regras permanentes e consolidação

- Registrar decisões e convenções já validadas em .agents.
- Vincular regras/checklists no AGENTS.md.
- Automatizar regressões úteis e preservar as soluções existentes.
- Atualizar documentação, planos/roadmap e relatório de QA.
- Executar bateria final de lint, typecheck, build, testes unitários, integração e E2E aplicáveis.

As frentes podem ser iteradas. Por exemplo, uma cena animada nova pode revelar um caso de grounding que deve retornar à auditoria. Não interrompa a entrega de UX apenas porque o grounding existente já foi comprovado. Não force uma refatoração de grounding para completar o redesign.

## 10. Critérios finais de aceite

| Área | Critério |
|---|---|
| Auditoria | Implementação atual compreendida, baseline, fontes de altura/âncora e caminhos reais documentados |
| Pokémon terrestres | Contato com o suporte demonstrado para estados de repouso e movimento aplicáveis, sem flutuação involuntária |
| Estados especiais | Altitudes de voo/água/salto/levitação intencionais e documentadas onde suportadas |
| Animações e câmera | Direções, frame, zoom, transformação e troca preservam apoio conforme perfil |
| Mundo | Spawn, rampas, colisões, companheiros e água validados em cenários reais existentes |
| Regressões | Testes unitários, integração, E2E, depuração e evidência visual reproduzíveis |
| Menu | Cena de apresentação original, moderna, viva, legível, com navegação funcional e fallback/redução de movimento |
| HUD/seleção | Hierarquia clara, Pokémon identificáveis, técnicas e objetivos legíveis, sem sobreposição de ações |
| Performance | Custo de grounding, render e menus medido, sem regressões críticas no ambiente avaliado |
| Regras .agents | Regras, checklists e workflows permanentes ligados pelo AGENTS.md, com comandos e módulos reais |
| Qualidade final | Testes executados, bugs encontrados corrigidos, screenshots revisados, documentação e continuidade atualizadas |

O relatório final precisa:

- Separar o que já estava correto, o que foi confirmado por novos testes e o que precisou de correção.
- Informar causas técnicas reproduzidas, mudanças efetivas e impactos.
- Listar cenário/seed/espécies/estados cobertos, tolerâncias, ambiente, métricas, comandos e resultados reais.
- Apresentar comparação visual antes/depois das telas e casos identificados de grounding, com caminhos para as evidências.
- Descrever o novo fluxo de menu e interface, os elementos animados implementados e diferenças entre modo local/online se aplicáveis.
- Listar os arquivos de .agents e AGENTS.md atualizados e como executá-los/consultá-los.
- Informar critérios PASS, PARCIAL ou BLOQUEADA, limitações reais e pendências. Não alegar que todas as espécies/estados/resoluções foram validados sem cobertura.

Conclua com um jogo que preserve a lógica funcional existente, tenha Pokémon visualmente apoiados no cenário por padrão quando terrestres, ofereça uma experiência inicial mais interessante e possua orientações permanentes que impeçam regressões nas próximas fases. Não entregue somente uma auditoria ou redesign visual estático: execute, teste, revise e corrija o produto.
