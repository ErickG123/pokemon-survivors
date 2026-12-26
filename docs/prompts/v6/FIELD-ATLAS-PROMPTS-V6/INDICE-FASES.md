# Índice — execução P90–P115 e 10 subfases

36 prompts obrigatórios (26 fases previstas + 10 subfases). Execute na ordem da tabela. P90A–C são primeiro marco obrigatório; P103A–D, P106A/B e P110A são partes essenciais. Fases anteriores devem ser verificadas, não repetidas sem motivo.

| Fase | Prompt | Dependências | Objetivo |
|---|---|---|---|
| P90 | [Auditoria pós-V5, reprodução real e baseline](01-DIAGNOSTICO-HOTFIXES/PROMPT-P90-AUDITORIA-POS-V5-BASELINE.md) | — | Verificar o estado real do jogo após a execução anterior e priorizar os problemas observados pelo proprietário. Definir o baseline de combate, progressão, economia, campanha e mundo. |
| P90A | [Hotfix obrigatório — combate básico automático e manual funcional](01-DIAGNOSTICO-HOTFIXES/PROMPT-P90A-HOTFIX-ATAQUE-AUTOMATICO-E-MANUAL.md) | P90 | Garantir uma ação de combate observável já na primeira expedição. Resolver ausência de autoataque sem transformar todas as técnicas em spam automático. |
| P90B | [Hotfix obrigatório — captura end-to-end](01-DIAGNOSTICO-HOTFIXES/PROMPT-P90B-HOTFIX-CAPTURA-FUNCIONAL.md) | P90A | Tornar a captura efetivamente utilizável e compreensível, do alvo à coleção persistente. |
| P90C | [Hotfix obrigatório — esquiva, movimento, animação e VFX](01-DIAGNOSTICO-HOTFIXES/PROMPT-P90C-HOTFIX-ESQUIVA-GAME-FEEL.md) | P90A,P90B | Substituir esquiva seca por movimento responsivo, visualmente distinto e com proteção/cooldown coerentes. |
| P91 | [Catálogo Pokémon, dados normalizados e atributos efetivos](02-POKEMON-PROGRESSAO/PROMPT-P91-CATALOGO-ATRIBUTOS-POKEMON-V6.md) | P90C | Aprimorar catálogo e dados para profundidade de espécie, moves, evolução e balanceamento, sem quebrar IDs/saves. |
| P92 | [Arquétipos, funções e diferenciação de Pokémon](02-POKEMON-PROGRESSAO/PROMPT-P92-ARQUETIPOS-ROLES-PERFIS-COMBATE.md) | P91 | Diferenciar espécies e builds por gameplay, não apenas cor, sprite e HP. |
| P93 | [Motor de dano, efetividade e ataques físicos/especiais](02-POKEMON-PROGRESSAO/PROMPT-P93-DAMAGE-ENGINE-TIPOS-CATEGORIAS.md) | P92 | Centralizar cálculo de dano e impacto com regras próprias de ARPG, previsíveis, seguras e compartilhadas local/online. |
| P94 | [Atributos, passivas, status e sinergias de efeitos](02-POKEMON-PROGRESSAO/PROMPT-P94-STATS-HABILIDADES-PASSIVAS-STATUS.md) | P93 | Adicionar profundidade às builds com efeitos controláveis, sem empilhar modificadores ilimitados. |
| P95 | [Experiência, níveis e curvas de crescimento](02-POKEMON-PROGRESSAO/PROMPT-P95-XP-GROWTH-PROGRESSAO-DUPLA.md) | P94 | Criar progressão permanente satisfatória e builds de run separadas, sem farming obrigatório ou duplicação de XP. |
| P96 | [Sistema de evolução V2: requisitos, formas e escolhas](02-POKEMON-PROGRESSAO/PROMPT-P96-EVOLUCOES-V2-CONDICOES.md) | P95,P91 | Transformar evolução em sistema completo, seguro e visualmente satisfatório. |
| P97 | [Learnsets e aprendizado de moves por progressão](02-POKEMON-PROGRESSAO/PROMPT-P97-APRENDIZADO-DESBLOQUEIO-MOVES.md) | P96,P91 | Permitir aprender técnicas reais por nível, evolução, treinamento e itens, com rastreabilidade e compatibilidade. |
| P98 | [Gerenciamento de técnicas equipadas e Move Relearner](02-POKEMON-PROGRESSAO/PROMPT-P98-GERENCIAMENTO-EQUIP-TROCA-MOVES.md) | P97 | Permitir ao jogador configurar builds diferentes e trocar técnicas de modo funcional e seguro. |
| P99 | [Biblioteca original de efeitos de ataques e execução visual](03-COMBATE-E-IA/PROMPT-P99-BIBLIOTECA-VFX-ATAQUES-ELEMENTAIS.md) | P98,P93 | Elevar qualidade de cada técnica e diferenciar tipos/arquetipos, com VFX sincronizados e escaláveis. |
| P100 | [Animações, timing e representação de golpes](03-COMBATE-E-IA/PROMPT-P100-ANIMACOES-EXECUCAO-ATAQUES-GAME-FEEL.md) | P99,P90C | Melhorar como os golpes são executados e percebidos; sincronizar movimento, direção, impactos e cooldown. |
| P101 | [IA, estratégias, companheiros, hordas e chefes](03-COMBATE-E-IA/PROMPT-P101-IA-ENCONTROS-COMPORTAMENTO-BOSS.md) | P100,P92 | Melhorar diversidade dos inimigos e aliados, comportamentos estratégicos e posicionamento adaptados ao mundo. |
| P102 | [Equipes, sinergias, vínculo e especialização](03-COMBATE-E-IA/PROMPT-P102-SINERGIAS-EQUIPES-TREINO-FUNCOES.md) | P101,P98,P94 | Tornar composição de equipe e treinamento escolhas significativas, com cooperação entre papéis. |
| P103 | [Modelo de itens, equipamentos e progressão RPG](04-ECONOMIA-RECOMPENSAS/PROMPT-P103-ITENS-EQUIPAMENTOS-MODELO-CONTEXTO.md) | P102,P96 | Estabelecer o domínio de itens para bolsa, drops e loja, com efeitos funcionais e regras seguras. |
| P103A | [Bolsa, inventário, hotbar e gerenciamento de itens](04-ECONOMIA-RECOMPENSAS/PROMPT-P103A-BOLSA-INVENTARIO-HOTBAR.md) | P103 | Entregar uma bolsa utilizável dentro do jogo, distinta do loot pendente na expedição. |
| P103B | [Drops, coleta no mundo, tabela loot e extração](04-ECONOMIA-RECOMPENSAS/PROMPT-P103B-DROPS-LOOT-COLETA-RECOMPENSAS.md) | P103A,P101 | Fazer inimigos e objetivos gerarem recompensas tangíveis, com coleta real e economia segura. |
| P103C | [Loja, compra/venda, serviços e economia](04-ECONOMIA-RECOMPENSAS/PROMPT-P103C-LOJA-ECONOMIA-MOEDA-TRANSACOES.md) | P103B,P103A | Entregar economia funcional e loja integrada às bases, usando moeda obtida jogando e sem monetização. |
| P103D | [Conquistas, marcos, registros e recompensas](04-ECONOMIA-RECOMPENSAS/PROMPT-P103D-CONQUISTAS-PROGRESSO-E-TITULOS.md) | P103C,P95 | Adicionar objetivos de longo prazo e reconhecimento por ações reais, sem recompensas duplicadas. |
| P104 | [Laboratório de combate e balanceamento integrado](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P104-COMBAT-BALANCE-LAB.md) | P103D,P100,P102 | Criar ferramenta de desenvolvimento para testar de forma reproduzível stats, moves, evolução, dano, IA, XP, economia e combate visual. |
| P105 | [Simulação automatizada e calibração de balanceamento](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P105-SIMULACAO-ESTATISTICA-COMBATES-ECONOMIA.md) | P104 | Quantificar e corrigir desequilíbrios de dano, XP, captura, drops e economia usando simulação e gameplay real. |
| P106 | [Revisão da campanha, ritmo, desafios e progressão](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P106-CAMPANHA-RITMO-DIFICULDADE-PROGRESSAO.md) | P105 | Ajustar a campanha existente para comportar os novos sistemas e tornar cada capítulo interessante e concluível. |
| P106A | [Auditoria obrigatória de todos cenários 3D, assets e mapas](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P106A-AUDITORIA-CENARIOS-3D-BLENDER-WORLD.md) | P106,P90 | Avaliar sistematicamente a qualidade dos locais existentes e definir backlog priorizado de correções e redesign original. |
| P106B | [Produção e melhoria dos cenários 3D via Blender Python](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P106B-MELHORIAS-BLENDER-MODELAGEM-AMBIENTES-3D.md) | P106A | Corrigir problemas priorizados e elevar a qualidade visual e funcional dos locais com pipeline automatizado, sem modelagem manual do proprietário. |
| P107 | [Expansão narrativa, missões secundárias e pesquisa](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P107-NARRATIVA-QUESTS-SECUNDARIAS-INVESTIGACAO.md) | P106B,P106 | Enriquecer a campanha com conteúdo autoral, objetivos variados e razões para voltar às regiões. |
| P108 | [Encontros especiais, lendários e míticos controlados](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P108-ENCONTROS-LENDARIOS-MITICOS-EXCLUSIVOS.md) | P107,P101 | Criar encontros raros e únicos que façam sentido na campanha e preservem a política P54A. |
| P109 | [Bases de pesquisa, serviços, NPCs e evolução do hub](05-BALANCEAMENTO-CAMPANHA-MUNDO/PROMPT-P109-BASES-SERVICOS-NPCS-REPUTACAO.md) | P108,P106B,P103C | Transformar bases/cidades em locais úteis e vivos, conectando a preparação à campanha e expedições. |
| P110 | [Redesign do gerenciamento de Pokémon e builds](06-EXPERIENCIA-ONLINE-QA/PROMPT-P110-UI-GERENCIAMENTO-POKEMON-ROSTER.md) | P109,P98 | Criar interface de coleção/equipe/moves/evolução digna de jogo, clara e baseada em regras reais. |
| P110A | [HUD e feedback V6: combate, captura, esquiva, drops e loja](06-EXPERIENCIA-ONLINE-QA/PROMPT-P110A-HUD-UX-COMBATE-CAPTURA-EVASAO-LOOT.md) | P110,P90C,P103D | Dar visibilidade clara às novas mecânicas durante gameplay e acabar com HUD confuso/ações escondidas. |
| P111 | [Pokédex, tutoriais e Manual de Campo sincronizados](06-EXPERIENCIA-ONLINE-QA/PROMPT-P111-POKEDEX-TUTORIAIS-MANUAL-V6.md) | P110A,P107 | Atualizar a aprendizagem e a documentação interna para as mecânicas realmente entregues na V6. |
| P112 | [Validação cooperativa, netcode e persistência V6](06-EXPERIENCIA-ONLINE-QA/PROMPT-P112-COOP-AUTORIDADE-REGRESSAO-NOVOS-SISTEMAS.md) | P111,P109,P103D | Garantir que as novas mecânicas funcionem em 2–4 jogadores sem duplicação, cheats, desync ou perda de progresso. |
| P113 | [Auditoria DDD, API Fastify, Clean Code e skills V6](06-EXPERIENCIA-ONLINE-QA/PROMPT-P113-AUDITORIA-ARQUITETURA-CODIGO-AGENTS.md) | P112 | Garantir que a V6 tenha código organizado e manutenção sustentável, sem criar dívida arquitetural pela expansão. |
| P114 | [Full Game QA, Playwright e playthrough integral V6](06-EXPERIENCIA-ONLINE-QA/PROMPT-P114-FULL-GAME-QA-PLAYWRIGHT-V6.md) | P113 | Executar todo o fluxo do jogador, automação real e regressão integral, corrigindo qualquer problema bloqueador da V6. |
| P115 | [Consolidação V6, release técnico e handoff](06-EXPERIENCIA-ONLINE-QA/PROMPT-P115-V6-RELEASE-TECNICO-HANDOFF.md) | P114 | Entregar versão V6 jogável, documentada, reproduzível e pronta para continuidade, com certificação honesta. |

## Gates de retomada
- P90C: ataque auto/manual, captura e esquiva comprovados numa expedição real, após correções.
- P103D: bolsa, drops, loja e conquistas integradas, sem duplicações.
- P106B: cenários auditados e melhorados via Blender e testados no navegador.
- P111: campanha e sistemas novos com UX/manual/tutoriais.
- P115: QA real e classificação final, não certificar testes pendentes.

As dependências técnicas devem ser validadas. Para gates externos indisponíveis, registre limitação e faça trabalho independente sem promover release. Quando uma feature já existe, valide/aprimore sem reimplementação gratuita.
