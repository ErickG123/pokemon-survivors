# Índice e ordem de execução — P47–P89 + P54A/P64A

45 prompts: 5 consolidação, 18 V2, 13 V3, 4 V4 e 5 V5. P54A e P64A são obrigatórios e ficam imediatamente após P54 e P64; não representam expansões opcionais. As dependências são técnicas; seguir o contrato mestre para gates externos pendentes. V4/V5 só após aceite de escopo e pré-requisitos.

| Fase | Prompt / tema | Depende de | Resultado esperado |
|---|---|---|---|
| P47 | [Auditoria do repositório e continuidade P00–P46](01-CONSOLIDACAO-V1/PROMPT-P47-AUDITORIA-REAL-BASELINE-V1.md) | — | Obter diagnóstico reproduzível do jogo atual antes de qualquer expansão, separando o relato do proprietário de resultados comprovados. |
| P48 | [Regressão V1: quatro jogadores, GPU real e revisão visual](01-CONSOLIDACAO-V1/PROMPT-P48-FECHAMENTO-LACUNAS-V1-REAL-QA.md) | P47 | Reproduzir, corrigir e fechar os requisitos de QA explicitamente pendentes do relato atual. |
| P49 | [Revisão de arquitetura, bounded contexts e Clean Architecture](01-CONSOLIDACAO-V1/PROMPT-P49-DDD-CONTEXT-MAP-ARQUITETURA.md) | P47 | Definir fronteiras eficazes de negócio e arquitetura real sem reinventar o motor. |
| P50 | [Implementar melhorias de arquitetura e Clean Code](01-CONSOLIDACAO-V1/PROMPT-P50-REFATORACAO-INCREMENTAL-CLEAN-CODE.md) | P49 | Corrigir violações de fronteira e problemas de manutenção verificados, preservando jogabilidade. |
| P51 | [Quality gates, CI e regras permanentes AGENTS/skills](01-CONSOLIDACAO-V1/PROMPT-P51-GOVERNANCA-SDD-SKILLS-CI.md) | P50 | Tornar boas práticas e conhecimento do projeto executáveis, descobertos pelos agentes e verificáveis em CI. |
| P52 | [Unificar ciclo do jogador e lifecycle dos modos](02-V2-GAMEPLAY-WORLD/PROMPT-P52-FLUXO-END-TO-END-ESTADO-DE-JOGO.md) | P48,P51 | Consolidar fluxo base→expedição→resultado→base e contrato de integração com a futura campanha. |
| P53 | [Grounding 2.5D, câmera, navegação e colisões](02-V2-GAMEPLAY-WORLD/PROMPT-P53-GROUNDING-MOVIMENTACAO-CAMERA.md) | P52 | Garantir que sprites e objetos pareçam fisicamente apoiados no plano do cenário e se movam corretamente. |
| P54 | [IA, encontros selvagens e companheiros](02-V2-GAMEPLAY-WORLD/PROMPT-P54-SPAWN-IA-ECOSSISTEMA-HORDAS.md) | P53 | Preencher regiões com inimigos/selvagens vivos, variados e previsíveis sem spawn inválido ou horda excessiva. |
| P54A | [Política de encontros, habitats, raridade e Pokémon exclusivos](02-V2-GAMEPLAY-WORLD/PROMPT-P54A-POLITICA-ENCONTROS-RARIDADE-LENDARIOS.md) | P54 | Eliminar a aparição de Pokémon lendários, míticos e outras espécies especiais em hordas comuns; tornar a distribuição de inimigos coerente com cada mapa, raridade, progressão e missão. |
| P55 | [Combate, habilidades, feedback e partículas](02-V2-GAMEPLAY-WORLD/PROMPT-P55-COMBATE-FEEL-TECNICAS-VFX.md) | P54A | Melhorar a experiência de ataque, opções de técnicas e legibilidade sem alterar regras por efeito visual. |
| P56 | [Dados, captura, evolução e progressão revisados](02-V2-GAMEPLAY-WORLD/PROMPT-P56-CATALOGO-BALANCEAMENTO-EQUIPE.md) | P55 | Estabilizar dados e regras que alimentarão regiões, campanha e manual. |
| P57 | [Projeto de mundo semiaberto e contrato de regiões](02-V2-GAMEPLAY-WORLD/PROMPT-P57-WORLD-DESIGN-REGIOES-TOPOLOGIA.md) | P56 | Criar fundação de mundo interconectado para cidades, rotas, biomas, cavernas e áreas da campanha. |
| P58 | [Pipeline Blender headless e biblioteca modular de construções](02-V2-GAMEPLAY-WORLD/PROMPT-P58-BLENDER-KIT-MODULAR-CONSTRUCOES.md) | P57 | Produzir modelos originais reutilizáveis no jogo, sem depender de modelagem manual do proprietário. |
| P59 | [Base de pesquisa e cidade inicial jogável](02-V2-GAMEPLAY-WORLD/PROMPT-P59-HUB-CIDADE-BASE-RESEARCH.md) | P58 | Converter ou ampliar hub existente como local seguro vivo, central ao fluxo e à preparação da campanha. |
| P60 | [Rotas interconectadas e transições entre regiões](02-V2-GAMEPLAY-WORLD/PROMPT-P60-ROTAS-PORTAIS-STREAMING.md) | P59 | Ligar a base a regiões vizinhas de forma segura, performática e persistente. |
| P61 | [Interiores funcionais, acesso a construções e serviços](02-V2-GAMEPLAY-WORLD/PROMPT-P61-INTERIORES-SERVICOS-POIS.md) | P60 | Tornar edifícios significativos para o jogador, preparando NPCs e serviços da campanha. |
| P62 | [Reestruturação de biomas, geração e ecossistemas](02-V2-GAMEPLAY-WORLD/PROMPT-P62-BIOMAS-PROCEDURAL-CLIMA-EXPLORACAO.md) | P60,P58 | Elevar qualidade de exploração e diversidade sem perder controle sobre layout, navegação e campanha. |
| P63 | [Mapa-múndi, descoberta, navegação e eventos ambientais](02-V2-GAMEPLAY-WORLD/PROMPT-P63-MAPA-MUNDO-EXPLORACAO-DESCOBERTA.md) | P62,P60 | Transformar a topologia de mundo em orientação útil e exploração recompensadora. |
| P64 | [Revisão visual e UX integral das novas telas](02-V2-GAMEPLAY-WORLD/PROMPT-P64-REDESIGN-GAME-UX-ACESSIBILIDADE.md) | P52,P59,P63 | Consolidar identidade de videogame original, moderna, animada e funcional, substituindo aparência genérica sem refazer o sistema inteiro. |
| P64A | [Redesign dedicado do HUD, viewport e preparação de expedição](02-V2-GAMEPLAY-WORLD/PROMPT-P64A-HUD-REDESIGN-PREPARACAO-EXPEDICAO.md) | P64,P54A | Corrigir interface de gameplay e preparação que parecem formulário/dashboard, transformar em HUD compacto e cenário imersivo, mantendo identidade Field Atlas. |
| P65 | [Onboarding integrado, treino e ajuda contextual](02-V2-GAMEPLAY-WORLD/PROMPT-P65-TUTORIAL-FRAMEWORK-DOZE-LICOES.md) | P64A,P56,P59 | Aprimorar tutorial do jogo num sistema de aprendizagem progressiva, com conteúdos alinhados às mecânicas reais. |
| P66 | [Mini wiki dentro do jogo e referência sincronizada](02-V2-GAMEPLAY-WORLD/PROMPT-P66-MANUAL-DE-CAMPO-MINI-WIKI.md) | P65 | Entregar Manual de Campo navegável e pesquisável, online/offline, integrado ao tutorial e regras. |
| P67 | [Gate V2: gameplay, mundo, tutoriais e wiki](02-V2-GAMEPLAY-WORLD/PROMPT-P67-V2-QA-WORLD-GAMEPLAY-PLAYER-EXPERIENCE.md) | P63,P64A,P54A,P65,P66 | Consolidar V2 em build jogável e impedir que conteúdo/campanha avance sobre base instável. |
| P68 | [Arquitetura do domínio de campanha e progressão narrativa](03-V3-CAMPANHA-RPG/PROMPT-P68-CAMPANHA-DOMINIO-MODELO-DADOS.md) | P67,P49 | Adicionar campanha ao jogo atual sem duplicar combate/expedições nem alterar autoridade indevidamente. |
| P69 | [NPCs, conversas, escolhas e narrativa original](03-V3-CAMPANHA-RPG/PROMPT-P69-NPCS-DIALOGOS-NARRATIVA.md) | P68,P61 | Dar vida às cidades e missões com sistema de diálogos e NPCs autorais. |
| P70 | [Motor de missões narrativas, secundárias e conclusão](03-V3-CAMPANHA-RPG/PROMPT-P70-JOURNAL-MISSOES-CONTRATOS-EXTRACAO.md) | P69,P68 | Conectar objetivos narrativos e contratos à extração, recompensas e mapa. |
| P71 | [Progressão RPG, economia, inventário e saves compatíveis](03-V3-CAMPANHA-RPG/PROMPT-P71-PROGRESSAO-ECONOMIA-SAVES-SERVICOS.md) | P70,P56,P61 | Dar significado a serviços, preparação e recompensas, com persistência correta. |
| P72 | [Capítulo 1 — Base Âmbar e primeira expedição](03-V3-CAMPANHA-RPG/PROMPT-P72-CAPITULO-01-BASE-AMBAR.md) | P71,P65,P66 | Entregar primeiro arco como vertical slice de campanha end-to-end, jogável desde perfil novo. |
| P73 | [Capítulo 2 — Bosque das Copas](03-V3-CAMPANHA-RPG/PROMPT-P73-CAPITULO-02-BOSQUE-DAS-COPAS.md) | P72 | Adicionar região florestal e evolução de desafio, com exploração vertical e companheiros. |
| P74 | [Capítulo 3 — Porto das Marés](03-V3-CAMPANHA-RPG/PROMPT-P74-CAPITULO-03-PORTO-DAS-MARES.md) | P73 | Introduzir cidade portuária, navegação costeira, comércio e viagens sem quebrar o fluxo de expedições. |
| P75 | [Capítulo 4 — Vila da Caldeira e cavernas](03-V3-CAMPANHA-RPG/PROMPT-P75-CAPITULO-04-VILA-DA-CALDEIRA.md) | P74 | Acrescentar exploração avançada por áreas vulcânicas/cavernas e perigos ambientais justos. |
| P76 | [Capítulo 5 — Observatório Esquecido e chefe final](03-V3-CAMPANHA-RPG/PROMPT-P76-CAPITULO-05-OBSERVATORIO-E-FINAL.md) | P75 | Fechar primeiro arco narrativo com desfecho e desafio significativo, desbloqueando pós-campanha. |
| P77 | [Integração da campanha com coop existente](03-V3-CAMPANHA-RPG/PROMPT-P77-CAMPANHA-COOP-AUTORIDADE-RECONEXAO.md) | P76,P71,P48 | Permitir participar da campanha em coop sem depender do multiplayer nem conceder avanço indevido. |
| P78 | [Apresentação de campanha, mapa e jornada do jogador](03-V3-CAMPANHA-RPG/PROMPT-P78-CAMPANHA-UX-JOURNAL-MUNDO-ESTADOS.md) | P77,P64A | Integrar todas as telas narrativas, navegação e feedback à identidade visual Field Atlas. |
| P79 | [Playthrough integral, saves, UX e qualidade V3](03-V3-CAMPANHA-RPG/PROMPT-P79-QA-CAMPANHA-INTEGRAL-REGRESSAO.md) | P78 | Certificar o arco de cinco capítulos com evidências e regressões de tudo que já existia. |
| P80 | [Consolidação V3 e release técnico local/staging](03-V3-CAMPANHA-RPG/PROMPT-P80-V3-RELEASE-TECNICO-CAMPANHA.md) | P79 | Entregar versão técnica de campanha e RPG com documentação de operação, testes e continuidade de expansões. |
| P81 | [Pós-campanha, desafios e expedições avançadas](04-V4-ENDGAME/PROMPT-P81-ENDGAME-DESAFIOS-REPLAY.md) | P80 | Opcional V4: oferecer rejogabilidade significativa após o arco principal. |
| P82 | [Eventos ambientais, desafios periódicos e variantes de contratos](04-V4-ENDGAME/PROMPT-P82-EVENTOS-DINAMICOS-CONTRATOS-REPETIVEIS.md) | P81 | Aumentar variedade de exploração com eventos verificáveis e repetíveis. |
| P83 | [Expansão de regiões, variantes, roster e balanceamento](04-V4-ENDGAME/PROMPT-P83-EXPANSAO-REGIOES-CATALOGO-BALANCE.md) | P82 | Criar processo sustentável para aumentar conteúdo em escala mantendo qualidade. |
| P84 | [Gate V4 — pós-campanha, expansão e balanceamento](04-V4-ENDGAME/PROMPT-P84-V4-ENDGAME-RELEASE-QA.md) | P83 | Validar V4 antes da expansão operacional online. |
| P85 | [Revisão e maturidade do backend, contas e sessões](05-V5-ONLINE/PROMPT-P85-ONLINE-PERFIS-SESSOES-SEGURANCA.md) | P84 | Opcional V5: fortalecer o coop já implementado, sem reimplementar contas/API ou migração indiscriminada. |
| P86 | [Coop avançado 2–4 jogadores e teste prolongado](05-V5-ONLINE/PROMPT-P86-COOP4-SOAK-NETCODE-PERFORMANCE.md) | P85,P77,P48 | Completar validação de coop com estresse real e corrigir falhas de sincronização, latência e reconexão. |
| P87 | [Rankings confiáveis, desafios online e eventos cooperativos](05-V5-ONLINE/PROMPT-P87-RANKINGS-DESAFIOS-ONLINE-EVENTOS.md) | P86,P82 | Fortalecer progressão competitiva sem fraude, jogo pago ou mistura de dados offline. |
| P88 | [Deploy técnico, observabilidade e recuperação](05-V5-ONLINE/PROMPT-P88-STAGING-OPERACAO-OBSERVABILIDADE.md) | P87,P85 | Preparar operação controlada e reproduzível do jogo web/online, sem publicar ou gastar sem autorização. |
| P89 | [QA final V1–V5, arquitetura, multiplayer e handoff](05-V5-ONLINE/PROMPT-P89-V5-RELEASE-FINAL-AUDITORIA-JOGAVEL.md) | P88,P84,P80 | Consolidar o estado completo do jogo, corrigir regressões e classificar release técnico honestamente. |

## Marcos
- P48: evidência das lacunas V1; GPU física, quatro clientes prolongado e revisão visual não são presumidos.
- P51: DDD/qualidade/CI/skills aplicáveis.
- P54A: restrição de encontros e espécies especiais antes de novos mapas.
- P64A: redesign de HUD e preparação antes de tutorial/wiki.
- P67: V2 jogável; P80: V3 campanha completa; P84: V4 endgame; P89: V5 online e auditoria final.

Se o proprietário quiser priorizar os dois defeitos recém-observados antes do restante, inicie P47, execute diagnóstico e correção incremental de P54A e P64A com os pré-requisitos relevantes já existentes auditados, e registre regressões. Não marque P54/P64 ou qualquer fase intermediária como aprovada sem evidências. Volte à sequência normal e revalide ambos na integração.
