# P106A — Auditoria obrigatória de todos cenários 3D, assets e mapas

**Versão:** V6 · Field Atlas / Expeditions  
**Dependências:** P106,P90  
**Natureza:** implementação, revisão e validação real; não apenas planejamento.

## Instruções ao agente
Leia o [prompt mestre](../PROMPT-MESTRE.md), o [roadmap](../ROADMAP-V6.md), o [contrato de gameplay/dados](../CONTRATO-GAMEPLAY-DADOS.md), o [contrato de engenharia/QA](../CONTRATO-ENGENHARIA-QA-V6.md), a [matriz de aceite](../MATRIZ-ACEITE-V6.md) e AGENTS.md/regras/skills aplicáveis no repositório real. Leia a fase anterior e relatórios vigentes. Use os docs históricos de 00-REFERENCIAS quando pertinente. Confirme dependências por evidência; preserve comportamento que já funciona, saves, stack e mudanças locais. Registre baseline, especificação, invariantes e critérios aplicáveis. Desenvolva em fatias incrementais, use testes de caracterização e casos negativos, implemente e execute a aplicação real no navegador com Playwright. Nenhuma fase concluída só por escrever uma SPEC.

## Objetivo
Avaliar sistematicamente a qualidade dos locais existentes e definir backlog priorizado de correções e redesign original.

## Implementação da fase
- Inventarie regiões e mapas reais (cidades/bases, florestas, rotas, cavernas/ruínas, porto, arenas, interiores/procedural ou outros existentes), scripts Blender/gerador/GLBs/materials, terrain/height/collision/nav, portals/spawn/POI, lights/camera/LOD, textures e proveniência. Mapeie cada entidade à fonte e versione; validar .blend/GLB/manifests/export/import. Não assumir que asset exportado é bom.
- Abra no navegador cada mapa e percorra caminhos de entrada→serviço/POI→objetivo→saída, várias alturas e vistas, câmera/frustum, viewport resize, zoom, occlusion jogador atrás de árvore/edifício, paredes, portas, ponte/degrau/rampa/rocha, margem/água, cliff e terreno. Teste movimentação/dodge/companion/inimigo/ataque/captura/drop no terreno. Registre trajetória/supportY e colisores debug para diagnosticar floating, overlap, tunneling e nav inconsistentes. Água lógica estável, animação por shader/UV sem escala física instável.
- Revisão artística com screenshots before: composição e landmarks, originalidade, escala e silhueta de construções, repetição de props, riqueza/densidade de ambiente, paleta/material/lighting/shadows, readability pixel sprites, contraste de perigo e UI, céu/areas vazias visíveis (investigue canvas/câmera, nunca esconder com painel), caminhos/lógica de cidade. Use referência de RPG clássico apenas tipologia arquitetônica/organização, crie layouts próprios; sem retocar mapas reconhecíveis ou importar assets sem autorização.
- Medir por mapa: tri count/meshes/instances/materials/textures/drawcalls/carregamento/cold-warm, FPS/frame/tick p50/p95 conforme ambiente, memória disponível e leaks em trocas. Separe GPU física/software. Validar content world/graph e procedurais: seeds com caminho válido, spawn/POI/exit alcançável, portals pareados, arenas e encontros exclusivos gate correto. Perigos não bloqueiam saída sem alternativa.
- Criar planilha/tabela Markdown scene scorecard: regionId, propósito/chapters, problemas visual/funcional/perf, severidade, causa, arquivo/script source, proposta de correção, screenshot/test/accept, prioridade. Defina "must fix" (grounding/nav/colisão/água, loading, scene coverage, rota/serviço), melhorias artísticas e budget. Não refazer todos mapas sem necessidade; preservar original que funciona.
- Verifique documentação pipeline Blender headless oficial compatível com versão instalada, scripts Python/exporter/paths Windows e geração de preview, metadata sockets/scale. Se ferramentas indisponíveis, faça auditoria possível e liste bloqueio; não prometer render executado.

## Testes específicos e evidências
- Relatório mapa por mapa com imagens inspecionadas, trajetórias/seed/capturas, erros reproduzíveis, validator resultados e performance baseline. G-WORLD, ENCOUNTER e G-VIS com status por mapa e causa.
- Testes automatizáveis de manifest/nav/spawn/terrain/portal/anchors, batch seeds quando procedural, E2E amostra de cada ambiente e perf. Backlog acionável para P106B: impacto, script e evidência.

## Critério de aceite
Inventário completo e revisão real dos locais existentes, defeitos e prioridades claros; nenhum mapa aprovado apenas pelo visual estático ou export.

## Entregas e continuidade
Atualize SPEC de P106A (docs/specifications/p106a/ ou estrutura real), ADR quando necessário, conteúdos/versões, GDD, docs de arquitetura, UI/Manual e .agents/rules/workflows/checklists/skills afetados. Em docs/qa/v6/ ou padrão vigente, registre commit/diff, versão, seed, ambiente, comandos executados, testes/runs/duração, screenshots/traces realmente revisados, métricas e bugs corrigidos, regressões e limitações. Atualize docs/production/phase-status.md preservando estado P00–P89 e demais fases, e handoff com próximo passo. Classifique PASS/PARCIAL/FALHA/BLOQUEADA por critério; só PASS com evidência. Não invadir dados reais, mascarar falhas, publicar, fazer push ou afirmar testes que não executou. Logs temporários fora do Git.
