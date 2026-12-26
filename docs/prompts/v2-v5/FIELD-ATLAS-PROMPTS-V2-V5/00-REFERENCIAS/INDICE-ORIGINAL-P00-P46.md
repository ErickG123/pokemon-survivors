# Índice e ordem de execução — Expeditions

Execute P00–P46 em sequência, com os pré-requisitos explícitos. O prompt mestre e o contrato comum aplicam-se a todas as fases. Em uma execução seletiva, verifique se os pré-requisitos já possuem evidência de implementação. As expansões E01–E05 são opcionais após os marcos indicados.

## P00–P04 — Fundação e validação visual

| Fase | Prompt | Pré-requisitos |
|---|---|---|
| P00 | [Consolidação do GDD, SDD e escopo](../../../v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P00-CONSOLIDACAO-GDD-SDD.md) | Nenhuma |
| P01 | [Arquitetura, bootstrap e ferramentas de desenvolvimento](../../../v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P01-ARQUITETURA-SETUP-MONOREPO.md) | P00 |
| P02 | [Importação PokéAPI e pipeline de sprites permitidos](../../../v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P02-POKEAPI-SPRITES-CATALOGO.md) | P01 |
| P03 | [Pipeline Blender headless e cenários procedurais](../../../v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P03-BLENDER-HEADLESS-ASSETS-3D.md) | P01 (P02 quando disponível) |
| P04 | [Laboratório visual e spike de engine](../../../v1/EXPEDITIONS-PROMPTS-SDD/01-FUNDACAO/PROMPT-P04-LABORATORIO-VISUAL-ENGINE-SPIKE.md) | P01,P02,P03 |

## P05–P14 — Gameplay e Pokémon

| Fase | Prompt | Pré-requisitos |
|---|---|---|
| P05 | [Motor de simulação, entidades e comandos](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P05-MOTOR-SIMULACAO-ENTIDADES-INPUT.md) | P04 |
| P06 | [Câmera, movimento, colisões e navegação](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P06-CAMERA-COLISOES-NAVEGACAO.md) | P05,P03 |
| P07 | [Combate, habilidades e resolução de dano](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P07-COMBATE-HABILIDADES-ARQUETIPOS.md) | P05,P06 |
| P08 | [VFX, partículas, animações e feedback de combate](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P08-COMBAT-VFX-PARTICULAS-ANIMACOES.md) | P07,P04 |
| P09 | [IA de selvagens, hordas e primeiro combate completo](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P09-IA-SELVAGENS-HORDAS-DIRETOR.md) | P06,P07,P08 |
| P10 | [Equipe e companheiros com troca de controle](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P10-EQUIPE-COMPANHEIROS-TROCA.md) | P09 |
| P11 | [Atributos, tipos, status e sinergias elementais](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P11-ATRIBUTOS-TIPOS-STATUS-SINERGIAS.md) | P07,P10,P02 |
| P12 | [Captura, coleção e base da Pokédex](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P12-CAPTURA-COLECAO-POKEDEX.md) | P10,P11 |
| P13 | [Evolução e progressão de espécies](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P13-EVOLUCOES-PROGRESSAO-PERMANENTE.md) | P12,P02 |
| P14 | [Builds temporárias, level-up e melhorias](../../../v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P14-BUILDS-UPGRADES-LEVELUP.md) | P11,P13 |

## P15–P22 — Mundo e expedições

| Fase | Prompt | Pré-requisitos |
|---|---|---|
| P15 | [Sistema de mapas e geração procedural](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P15-MUNDO-GERACAO-PROCEDURAL-MAPAS.md) | P06,P03,P09 |
| P16 | [Biomas, habitats e expansão de assets](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P16-BIOMAS-ECOSSISTEMAS-E-ASSETS.md) | P15,P03,P02 |
| P17 | [Clima, iluminação e ciclo de dia/noite](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P17-CLIMA-CICLO-DIA-NOITE.md) | P16 |
| P18 | [Spawn orientado por habitats e raridade](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P18-SPAWN-HABITATS-RARIDADE.md) | P16,P17,P09,P02 |
| P19 | [Exploração e pontos de interesse](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P19-EXPLORACAO-POIS-MINIMAPA-RECURSOS.md) | P15,P18 |
| P20 | [Missões, contratos e sistema de objetivos](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P20-MISSOES-CONTRATOS-OBJETIVOS.md) | P19,P12 |
| P21 | [Elites, chefes e guardiões](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P21-CHEFES-ELITES-GUARDIOES.md) | P09,P11,P20 |
| P22 | [Ciclo completo da expedição e extração](../../../v1/EXPEDITIONS-PROMPTS-SDD/03-MUNDO/PROMPT-P22-EXPEDICOES-EXTRACAO-RESULTADO.md) | P14,P20,P21 |

## P23–P31 — Interface e experiência

| Fase | Prompt | Pré-requisitos |
|---|---|---|
| P23 | [Identidade visual e design system de jogo](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P23-DIRECAO-ARTISTICA-DESIGN-SYSTEM-UX.md) | P00,P04,P22 |
| P24 | [Menus, navegação e fluxo de cenas](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P24-MENU-PRINCIPAL-NAVEGACAO-LOADING.md) | P23 |
| P25 | [Seleção de Pokémon e equipes](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P25-SELECAO-POKEMON-EQUIPES.md) | P24,P10,P13 |
| P26 | [HUD, interação, level-up e pausa](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P26-HUD-GAMEPLAY-INTERACOES-PAUSA.md) | P23,P22,P25 |
| P27 | [Inventário, Pokédex e gerenciamento de coleção](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P27-INVENTARIO-POKEDEX-COLECAO.md) | P25,P12,P13 |
| P28 | [Centro de pesquisa, treinamento e preparação](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P28-HUB-BASE-CENTRO-DE-PESQUISA.md) | P27,P24,P20 |
| P29 | [Tutorial, onboarding e aprendizado](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P29-TUTORIAL-ONBOARDING-AJUDA.md) | P28,P26 |
| P30 | [Configurações, controles e acessibilidade](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P30-CONFIGURACOES-CONTROLES-ACESSIBILIDADE.md) | P26,P29 |
| P31 | [Resultados, histórico e análise de partidas](../../../v1/EXPEDITIONS-PROMPTS-SDD/04-INTERFACE/PROMPT-P31-RESULTADOS-HISTORICO-ESTATISTICAS.md) | P22,P26,P28 |

## P32–P37 — V1 local

| Fase | Prompt | Pré-requisitos |
|---|---|---|
| P32 | [Persistência local, saves e migrações](../../../v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P32-PERSISTENCIA-LOCAL-SAVES-MIGRACOES.md) | P31,P30 |
| P33 | [Modo Expedição completo e conteúdo da V1](../../../v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P33-MODO-EXPEDICAO-CONTEUDO-BALANCEAMENTO.md) | P32,P22,P28 |
| P34 | [Modos Survivors, Treino, Endless e Boss Rush](../../../v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P34-MODOS-SURVIVORS-TREINO-ENDLESS-BOSSRUSH.md) | P33,P21 |
| P35 | [Auditoria de usabilidade e revisão visual](../../../v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P35-USABILIDADE-UX-REVISAO-VISUAL.md) | P33,P34,P30 |
| P36 | [Otimização, stress e estabilidade web](../../../v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P36-PERFORMANCE-OTIMIZACAO-STRESS.md) | P35 |
| P37 | [QA consolidado e release V1 local](../../../v1/EXPEDITIONS-PROMPTS-SDD/05-V1-LOCAL/PROMPT-P37-QA-RELEASE-V1-LOCAL.md) | P32,P33,P34,P35,P36 |

## P38–P46 — Online e release

| Fase | Prompt | Pré-requisitos |
|---|---|---|
| P38 | [API Node.js TypeScript com Fastify](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P38-API-NODE-FASTIFY-CONTRATOS.md) | P37 |
| P39 | [PostgreSQL, persistência e transações online](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P39-POSTGRESQL-PERSISTENCIA-ONLINE-TRANSACOES.md) | P38,P32 |
| P40 | [Autenticação, perfis e progresso online](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P40-AUTENTICACAO-PERFIS-CLOUD.md) | P39 |
| P41 | [Servidor autoritativo e protocolo realtime](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P41-SERVIDOR-AUTORITATIVO-REALTIME.md) | P40,P05,P22 |
| P42 | [Salas públicas, privadas e lobby online](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P42-SALAS-LOBBY-CONVITES-MATCHMAKING.md) | P41 |
| P43 | [Cooperativo de expedições para 2–4 jogadores](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P43-COOP-ONLINE-2-4-JOGADORES.md) | P42,P41 |
| P44 | [Reconexão, sincronização e robustez de rede](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P44-RECONEXAO-SINCRONIZACAO-LATENCIA.md) | P43 |
| P45 | [Rankings, desafios diários e eventos](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P45-RANKINGS-DESAFIOS-DIARIOS-EVENTOS.md) | P43,P44,P31 |
| P46 | [Segurança, QA online, deploy técnico e release final](../../../v1/EXPEDITIONS-PROMPTS-SDD/06-ONLINE-RELEASE/PROMPT-P46-SEGURANCA-QA-ONLINE-DEPLOY-RELEASE.md) | P37,P38,P39,P40,P41,P42,P43,P44,P45 |

## Expansões pós-marco

| Fase | Prompt | Pré-requisitos |
|---|---|---|
| E01 | [Expansão dos mundos e todos os biomas planejados](../../../v1/EXPEDITIONS-PROMPTS-SDD/07-EXPANSOES-OPCIONAIS/PROMPT-E01-EXPANSAO-MUNDOS-BIOMAS.md) | P37,P16 |
| E02 | [Expansão do elenco, evoluções, ataques e formas](../../../v1/EXPEDITIONS-PROMPTS-SDD/07-EXPANSOES-OPCIONAIS/PROMPT-E02-EXPANSAO-CATALOGO-POKEMON-FORMAS.md) | P37,P02,P13 |
| E03 | [Mobile, toque, controle e PWA](../../../v1/EXPEDITIONS-PROMPTS-SDD/07-EXPANSOES-OPCIONAIS/PROMPT-E03-MOBILE-PWA-CONTROLE.md) | P37,P30 |
| E04 | [Arena, novos desafios e funcionalidades sociais opcionais](../../../v1/EXPEDITIONS-PROMPTS-SDD/07-EXPANSOES-OPCIONAIS/PROMPT-E04-EXPANSAO-ARENA-EVENTOS-COMUNIDADE.md) | P46 |
| E05 | [Consolidação e QA pós-expansões](../../../v1/EXPEDITIONS-PROMPTS-SDD/07-EXPANSOES-OPCIONAIS/PROMPT-E05-CONSOLIDACAO-EXPANSOES-QA.md) | E01/E02/E03/E04 que estiverem aprovados e executados |

## Gates de continuidade

| Marco | Resultado esperado |
|---|---|
| P04 | Laboratório visual, pipeline de assets e benchmark real |
| P09 | Primeira partida de combate completa e reiniciável |
| P22 | Primeira expedição completa com captura e extração |
| P33 | Expedição persistente com variedade de contratos |
| P37 | V1 single-player e QA de lançamento técnico local |
| P46 | Versão online, cooperação e QA de lançamento técnico |
| E05 | Expansões opcionais consolidadas com regressões verificadas |

Cada gate exige evidência real. Uma fase parcialmente concluída deve ser corrigida antes de passar a depender do que falta. A preparação de um build e staging local não autoriza distribuição pública.
