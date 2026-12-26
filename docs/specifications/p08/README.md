# P08 — VFX, partículas, animações e feedback de combate

Fonte [prompt de fase](../../prompts/v1/EXPEDITIONS-PROMPTS-SDD/02-GAMEPLAY/PROMPT-P08-COMBAT-VFX-PARTICULAS-ANIMACOES.md)

## Objetivo

Dar peso e leitura aos ataques e microinterações do jogo, sincronizando animação, telegráfico, projétil e efeito de impacto com o core.

## Resultado local

Estado **PARCIAL**. Projéteis, avisos, efeitos e feedback visual.

## Continuidade

Animações específicas de dano e esquiva pendentes.

## Escopo solicitado

- Criar máquina de estados de apresentação: idle, walk/run, windup, cast, recovery, hit, dodge, faint, evolve, com animações disponíveis verificadas. Converter direção de mira/movimento para orientação relativa à câmera, sem deformar sprite nem impor clips incompatíveis.
- Criar biblioteca original de VFX por arquétipo: muzzle/cast, feixe, trilha, projétil, área, arco elétrico, fogo, água, gelo, planta, sombra, terra e golpes físicos. Reutilizar texturas autorizadas, shaders/materiais e partículas com pooling e limite de orçamento.
- Vincular VFX a eventos e timestamps da simulação. Telegraph inimigo com geometria correspondente à hitbox, confirmação antes de acerto, impacto, feedback de status, hit flash, números opcionais, micro hit-stop e câmera configuráveis.
- Implementar prioridades de render, partículas GPU quando compatíveis, presets e degradação cosmética. Telegráficos permanecem legíveis em hordas. Trate redução de flash/tremor, números e acessibilidade cromática.
- Preparar interface de áudio de eventos com sons originais ou autorizados, controle de volume e mute, sem incorporar música/efeitos protegidos sem autorização. Música futura deve ser original ou fornecida/licenciada pelo usuário.

## Critérios originais

- Verificar frame a frame preparação, dano, recuperação e duração com timestamps. Testar que reduzir qualidade cosmética não altera dano, hitbox ou movimentos. Inspecionar 3 ataques completos e combinação visual simultânea.
- Rodar E2E em navegador e stress de projéteis/partículas, comparar presets, capturar vídeo/frames quando disponível. Corrigir VFX invisível, clipping e efeitos excessivamente ofuscantes.
- **Critério de aceite.** feedback visual claro para técnicas ativas do piloto, dano sincronizado, performance medida e opções de acessibilidade funcionais.
