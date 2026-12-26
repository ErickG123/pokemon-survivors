# P92 — Arquétipos, funções e diferenciação de Pokémon

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P91  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Diferenciar espécies e builds por gameplay, não apenas cor, sprite e HP.

## Implementação da fase
- Audite elenco ativo, stats, dimensões/locomoção, moves e padrões de ataque, papéis atuais e escolhas de equipe. Defina CombatProfile por configuração: físico próximo, especial/ranged, tanque/protetor, ágil, suporte/controle e híbridos, sem prender espécie irreversivelmente a classe. Perfil tem básico, reach, windup/recovery, move set, mobility/dodge, passive tags, collision/anchor e AI role; use IDs/override versionados.
- Balanceie trade-offs: tanques protegem/absorvem mas não têm DPS máximo, ágeis mobilidade com risco, suporte cura/buff com contribuição de XP definida, ranged/close têm posições e counterplay. Velocidade, tamanho e cooldown limitados; evitar que stats canônicos sozinhos dominem. Implementação data-driven, não classe/arquivo por cada espécie se só difere config.
- Defina pelo menos um exemplo jogável por papel com assets autorizados e moves reais. Verifique facing/movimento/básico/dodge e auto-target do P90A–C. Forma/evolução herda/ajusta perfil explicitamente. UI de equipe exibe papel recomendado e pontos fortes/limites sem informação inventada.
- Defina critérios de composição e AI companion para P101/102, métricas DPS/TTK/mobility/support, sets de referência de nível/tier. Preservar elenco e saves, só bloquear conteúdo inválido com diagnóstico, não apagar instâncias.

## Testes específicos e evidências
- Tests de schema/derivação e stats bounds, profile compatibilidade move/asset, papéis e locomoção, change form/save. Teste comportamento real de pelo menos um por papel.
- Browser screenshots/vídeos de autoataque, técnica, esquiva e deslocamento, medição básica de diferença de alcance/uso/TTK, review visual de escala e hitbox.

## Critério de aceite
Categorias jogáveis têm diferenças mensuráveis e legíveis, conteúdo data-driven e extensível, sem espécies quebradas.

## Entregas e continuidade
Atualize SPEC de P92 (docs/specifications/p92/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
