# FIELD ATLAS / EXPEDITIONS — V6 · Pokémon, Combat, Economy & World Overhaul

**Data:** 26/12/2026  
**Continuidade:** P00–P89 + subfases e auxiliares, sem reiniciar o jogo.  
**Conteúdo:** 36 prompts de implementação (P90–P115 e 10 subfases obrigatórias), contratos, roadmap, índice, documentos de referência e modelos. 

O proprietário relata ter executado os prompts anteriores e identificado que ataques automáticos não aconteciam, a captura não funcionava e a esquiva era seca/sem efeito. Também solicita aprofundar Pokémon, movimentos, XP, evolução, efeitos, combate, campanha, locais 3D, loja, bolsa, drops e conquistas. Este pacote descreve o trabalho e os aceites, não certifica o repositório real. Os três defeitos devem ser reproduzidos/corrigidos primeiro, antes da expansão.

## Início rápido
Extraia a pasta FIELD-ATLAS-PROMPTS-V6 em docs/prompts/ (ou no caminho de prompts já existente no repositório). Não substitua docs/código do projeto. Abra o repositório real no Codex e envie:

> Leia PROMPT-MESTRE.md, ROADMAP-V6.md, CONTRATO-GAMEPLAY-DADOS.md, CONTRATO-ENGENHARIA-QA-V6.md e INDICE-FASES.md do pacote V6, além dos AGENTS.md e documentos vigentes. Execute P90 e P90A–C imediatamente, reproduzindo e corrigindo ataque automático/manual, captura e esquiva no jogo real via Playwright. Em seguida execute as fases P91–P115 na ordem do índice, incluindo todas as subfases obrigatórias. Aproveite o código existente, implemente, teste, corrija, atualize specs/ADRs/.agents/skills e relatório por fase. Não declarar PASS sem evidências. Não publique ou faça push sem autorização, não resetar saves ou banco do usuário.

Para retomada em outra sessão, use docs/production/phase-status.md + handoff e a próxima fase; não reexecutar todas sem necessidade. Se houver bloqueio de ambiente, execute trabalho independente, registre explicitamente, não falsifique resultado.

## Blocos
| Pasta | Fases | Conteúdo |
|---|---|---|
| 01-DIAGNOSTICO-HOTFIXES | P90, P90A–C (4) | Auditoria real, auto/manual, captura, esquiva e playthrough mínimo |
| 02-POKEMON-PROGRESSAO | P91–P98 (8) | Catálogo, papéis, dano, passivas/status, XP, evolução, aprendizado e troca de técnicas |
| 03-COMBATE-E-IA | P99–P102 (4) | Efeitos elementais originais, golpes, animação, IA, chefes e sinergias |
| 04-ECONOMIA-RECOMPENSAS | P103, P103A–D (5) | Itens, bolsa, drops, loja, conquistas |
| 05-BALANCEAMENTO-CAMPANHA-MUNDO | P104–P109 + P106A/B (8) | Laboratório, simulações, campanha, auditoria e produção Blender, encontros exclusivos e base |
| 06-EXPERIENCIA-ONLINE-QA | P110–P115 + P110A (7) | Interface Pokémon, HUD, wiki/tutoriais, coop, arquitetura, Playwright e release |

**Marcos:** P90C = três problemas corrigidos e fatia jogável; P103D = economia/recompensas completas; P106B = revisão e melhorias de mapas; P111 = jogador entende e usa os sistemas; P114–P115 = QA e release técnico.

## Arquivos
- PROMPT-MESTRE.md: missão, limites e continuidade.
- ROADMAP-V6.md: jornada e escopo de produto.
- CONTRATO-GAMEPLAY-DADOS.md: estado/combat/capture/dodge/learn/evolution, XP, economia, autoridade e conteúdo.
- CONTRATO-ENGENHARIA-QA-V6.md: arquitetura, Fastify, DDD, Clean Code, .agents/skills, Playwright, 4 clientes/soak e GPU/visual, gates objetivos.
- INDICE-FASES.md: prompts, dependências, objetivos.
- MATRIZ-ACEITE-V6.md: critérios prioritários a validar.
- 00-REFERENCIAS/: GDD, auxiliares Blender/grounding e contratos/roadmap anteriores preservados, consultar docs atuais do repo.
- 07-MODELOS/: templates SPEC/ADR/QA/skill/rule, balanceamento e conteúdo.
- CHECKSUMS-SHA256.txt: integridade.

## Decisões e limites
Ataque básico automático por padrão proposto nos modos de ação, toggle manual; técnicas ativas e auto-cast opcional configurável. Captura com tentativa validada, consumo e resultado únicos, extração conforme modo. Esquiva com deslocamento, timing, efeito e colisor. Quatro slots de moves como proposta (adapte ao jogo real), XP permanente distinto do temporário, lojas por moeda de jogo, loot e conquistas idempotentes. Todos parâmetros são hipóteses e precisam de baseline e calibração. Não clonar jogo, mapas, efeitos, edifícios, roteiros, UI, música ou assets de terceiros; use somente recursos originais/autorizados. Preserve Pokémon/coleção existentes e restrição de lendário/mítico em pool comum. Não certificar hardware ou QA humano não executado. Cenários devem ser gerados/revisados por scripts Blender e realmente carregados no browser. São prompts, não código executado ou certificação do jogo.
